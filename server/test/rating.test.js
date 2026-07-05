const assert = require("assert");
const { ObjectId } = require("mongodb");

const {
    toObjectId,
    isValidAverageRating,
    getUserRatingFields,
    calculateNewAverage,
    calculateFinalRating
} = require("../services/rating");


describe("Rating Helper Tests", function() {
    describe("toObjectId", function() {
        it("should convert a valid string id to ObjectId", function() {
            const id = "6a338d5e42ff6cbc9c8afcdf";
            const result = toObjectId(id);

            assert.equal(result instanceof ObjectId, true);
            assert.equal(result.toString(), id);
        });

        it("should return the same ObjectId when given an ObjectId", function() {
            const id = new ObjectId("6a338d5e42ff6cbc9c8afcdf");
            const result = toObjectId(id);

            assert.equal(result, id);
        });

        it("should return null for invalid ids", function() {
            assert.equal(toObjectId("not-an-object-id"), null);
            assert.equal(toObjectId(""), null);
            assert.equal(toObjectId(null), null);
        });
    });


    describe("isValidAverageRating", function() {
        it("should accept ratings from 1 to 5, including decimals", function() {
            assert.equal(isValidAverageRating(1), true);
            assert.equal(isValidAverageRating(3.5), true);
            assert.equal(isValidAverageRating(5), true);
        });

        it("should reject invalid ratings", function() {
            assert.equal(isValidAverageRating(0), false);
            assert.equal(isValidAverageRating(5.1), false);
            assert.equal(isValidAverageRating(-1), false);
            assert.equal(isValidAverageRating("4"), false);
            assert.equal(isValidAverageRating(NaN), false);
        });
    });


    describe("getUserRatingFields", function() {
        it("should return host rating fields for guest-to-host reviews", function() {
            const result = getUserRatingFields("guest-to-host");

            assert.equal(result.ratingField, "baseHostRating");
            assert.equal(result.countField, "hostRatingCount");
            assert.equal(result.fallbackRatingField, "hostRating");
        });

        it("should return guest rating fields for host-to-guest reviews", function() {
            const result = getUserRatingFields("host-to-guest");

            assert.equal(result.ratingField, "baseGuestRating");
            assert.equal(result.countField, "guestRatingCount");
            assert.equal(result.fallbackRatingField, "guestRating");
        });

        it("should return null for an invalid review type", function() {
            assert.equal(
                getUserRatingFields("invalid-type"),
                null
            );
        });
    });


    describe("calculateNewAverage", function() {
        it("should calculate a new average and count", function() {
            const result = calculateNewAverage(4, 2, 5);

            assert.equal(result.rating, 4.3);
            assert.equal(result.count, 3);
        });

        it("should calculate the first rating correctly", function() {
            const result = calculateNewAverage(0, 0, 4);

            assert.equal(result.rating, 4);
            assert.equal(result.count, 1);
        });

        it("should safely handle missing previous rating and count", function() {
            const result = calculateNewAverage(undefined, undefined, 5);

            assert.equal(result.rating, 5);
            assert.equal(result.count, 1);
        });

        it("should safely handle invalid previous values", function() {
            const result = calculateNewAverage("bad", -1, 3);

            assert.equal(result.rating, 3);
            assert.equal(result.count, 1);
        });
    });


    describe("calculateFinalRating", function() {
        it("should return the base rating when there are no referral ratings", function() {
            const result = calculateFinalRating(4.5, 2, []);

            assert.equal(result, 4.5);
        });

        it("should include referral ratings using the referral weight", function() {
            const result = calculateFinalRating(4, 2, [2]);

            assert.equal(result, 3.6);
        });

        it("should ignore invalid referral ratings", function() {
            const result = calculateFinalRating(
                4,
                2,
                [2, "bad", null, NaN]
            );

            assert.equal(result, 3.6);
        });

        it("should return zero when there are no base or referral ratings", function() {
            const result = calculateFinalRating(0, 0, []);

            assert.equal(result, 0);
        });
    });
});