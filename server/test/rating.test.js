const assert = require("assert");
const {ObjectId} = require("mongodb");

const {
    isValidRating,
    toObjectId,
    calculateNewAverage,
    getUserRatingFields,
    isReviewerInBooking,
    isCorrectReviewRelation
} = require("../services/rating");

describe("Rating Helper Tests", function() {
    describe("isValidRating", function() {
        it("should accept whole number ratings from 1 to 5", function() {
            assert.equal(isValidRating(1), true);
            assert.equal(isValidRating(3), true);
            assert.equal(isValidRating(5), true);
        });

        it("should reject ratings below 1 or above 5", function() {
            assert.equal(isValidRating(0), false);
            assert.equal(isValidRating(6), false);
            assert.equal(isValidRating(-1), false);
        });

        it("should reject decimal or non-number ratings", function() {
            assert.equal(isValidRating(4.5), false);
            assert.equal(isValidRating("5"), false);
            assert.equal(isValidRating(null), false);
        });
    });

    describe("toObjectId", function() {
        it("should convert a valid string id to ObjectId", function() {
            const id = "6a338d5e42ff6cbc9c8afcdf";
            const result = toObjectId(id);

            assert.equal(result instanceof ObjectId, true);
            assert.equal(result.toString(), id);
        });

        it("should return null for an invalid id", function() {
            const result = toObjectId("not-an-object-id");

            assert.equal(result, null);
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
    });

    describe("getUserRatingFields", function() {
        it("should return host rating fields for guest-to-host reviews", function() {
            const result = getUserRatingFields("guest-to-host");

            assert.equal(result.ratingField, "baseHostRating");
            assert.equal(result.countField, "hostRatingCount");
        });

        it("should return guest rating fields for host-to-guest reviews", function() {
            const result = getUserRatingFields("host-to-guest");

            assert.equal(result.ratingField, "baseGuestRating");
            assert.equal(result.countField, "guestRatingCount");
        });

        it("should return null for an invalid review type", function() {
            const result = getUserRatingFields("invalid-type");

            assert.equal(result, null);
        });


    });

    describe("booking review checks", function() {
        const guestId = new ObjectId("6a3494109330861858e00f09");
        const hostId = new ObjectId("6a338d5e42ff6cbc9c8afcdf");

        const booking = {
            guestId: guestId,
            hostId: hostId
        };

        it("should allow a booking guest or host as reviewer", function() {
            assert.equal(isReviewerInBooking(booking, guestId), true);
            assert.equal(isReviewerInBooking(booking, hostId), true);
        });

        it("should reject an unrelated reviewer", function() {
            const otherUserId = new ObjectId("6a3498b79330861858e00f0f");

            assert.equal(isReviewerInBooking(booking, otherUserId), false);
        });

        it("should accept a valid guest-to-host review relation", function() {
            const result = isCorrectReviewRelation(
                booking,
                guestId,
                hostId,
                "guest-to-host"
            );

            assert.equal(result, true);
        });

        it("should reject an invalid guest-to-host review relation", function() {
            const result = isCorrectReviewRelation(
                booking,
                hostId,
                guestId,
                "guest-to-host"
            );

            assert.equal(result, false);
        });

        it("should accept a valid host-to-guest review relation", function() {
            const result = isCorrectReviewRelation(
                booking,
                hostId,
                guestId,
                "host-to-guest"
            );

            assert.equal(result, true);
        });
    });
});


const {
    isValidAverageRating,
    calculateFinalRating
} = require("../services/rating");

describe("referral rating helpers", function() {
    it("should accept decimal admin ratings from 1 to 5", function() {
        assert.equal(isValidAverageRating(3.5), true);
        assert.equal(isValidAverageRating(1), true);
        assert.equal(isValidAverageRating(5), true);
    });

    it("should reject invalid admin ratings", function() {
        assert.equal(isValidAverageRating(0), false);
        assert.equal(isValidAverageRating(5.1), false);
    });

    it("should include referral ratings with the referral weight", function() {
        const result = calculateFinalRating(4, 2, [2]);

        assert.equal(result, 3.6);
    });
});