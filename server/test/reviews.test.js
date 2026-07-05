const assert = require("assert");
const { ObjectId } = require("mongodb");

const reviews = require("../services/reviews");


describe("Review Helper Tests", function() {
    describe("isValidRating", function() {
        it("should accept whole number ratings from 1 to 5", function() {
            assert.equal(reviews.isValidRating(1), true);
            assert.equal(reviews.isValidRating(3), true);
            assert.equal(reviews.isValidRating(5), true);
        });

        it("should reject invalid ratings", function() {
            assert.equal(reviews.isValidRating(0), false);
            assert.equal(reviews.isValidRating(6), false);
            assert.equal(reviews.isValidRating(4.5), false);
            assert.equal(reviews.isValidRating("5"), false);
        });
    });


    describe("review type checks", function() {
        it("should accept supported review types", function() {
            assert.equal(reviews.isValidReviewType("guest-to-host"), true);
            assert.equal(reviews.isValidReviewType("host-to-guest"), true);
        });

        it("should reject unsupported review types", function() {
            assert.equal(reviews.isValidReviewType("guest-to-listing"), false);
            assert.equal(reviews.isValidReviewType("invalid-type"), false);
        });
    });


    describe("booking review relation checks", function() {
        const guestId = new ObjectId("6a3494109330861858e00f09");
        const hostId = new ObjectId("6a338d5e42ff6cbc9c8afcdf");

        const booking = {
            guestId,
            hostId
        };

        it("should allow a booking guest or host as reviewer", function() {
            assert.equal(reviews.isReviewerInBooking(booking, guestId), true);
            assert.equal(reviews.isReviewerInBooking(booking, hostId), true);
        });

        it("should reject an unrelated reviewer", function() {
            const otherUserId = new ObjectId("6a3498b79330861858e00f0f");

            assert.equal(reviews.isReviewerInBooking(booking, otherUserId), false);
        });

        it("should accept a valid guest-to-host relation", function() {
            assert.equal(
                reviews.isCorrectReviewRelation(
                    booking,
                    guestId,
                    hostId,
                    "guest-to-host"
                ),
                true
            );
        });

        it("should accept a valid host-to-guest relation", function() {
            assert.equal(
                reviews.isCorrectReviewRelation(
                    booking,
                    hostId,
                    guestId,
                    "host-to-guest"
                ),
                true
            );
        });

        it("should reject a reversed relation", function() {
            assert.equal(
                reviews.isCorrectReviewRelation(
                    booking,
                    hostId,
                    guestId,
                    "guest-to-host"
                ),
                false
            );
        });
    });
});