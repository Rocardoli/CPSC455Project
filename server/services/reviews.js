const { ObjectId } = require("mongodb");
const { db } = require("../config/db");
const rating = require("./rating");


class ReviewService {
    toObjectId(id) {
        if (id instanceof ObjectId) {
            return id;
        }

        if (!id) {
            return null;
        }

        if (ObjectId.isValid(id)) {
            return new ObjectId(id);
        }

        if (typeof id === "string" && id.length >= 20) {
            return id;
        }

        return null;
    }


    idsMatch(firstId, secondId) {
        if (!firstId || !secondId) {
            return false;
        }

        return firstId.toString() === secondId.toString();
    }

    getIdQueryValues(id) {
        const objectId = this.toObjectId(id);
        const values = [];

        if (objectId) {
            values.push(objectId);
        }

        if (typeof id === "string") {
            values.push(id);
        }

        return values;
    }


    isValidRating(ratingValue) {
        return Number.isInteger(ratingValue) &&
            ratingValue >= 1 &&
            ratingValue <= 5;
    }


    isValidReviewType(reviewType) {
        return reviewType === "guest-to-host" ||
            reviewType === "host-to-guest";
    }


    isReviewerInBooking(booking, reviewerId) {
        return this.idsMatch(booking.guestId, reviewerId) ||
            this.idsMatch(booking.hostId, reviewerId);
    }


    isCorrectReviewRelation(booking, reviewerId, revieweeId, reviewType) {
        if (reviewType === "guest-to-host") {
            return this.idsMatch(booking.guestId, reviewerId) &&
                this.idsMatch(booking.hostId, revieweeId);
        }

        if (reviewType === "host-to-guest") {
            return this.idsMatch(booking.hostId, reviewerId) &&
                this.idsMatch(booking.guestId, revieweeId);
        }

        return false;
    }


    async createReview(reviewData) {
        const bookingObjectId = this.toObjectId(reviewData.bookingId);
        const reviewerObjectId = this.toObjectId(reviewData.reviewerId);
        const revieweeObjectId = this.toObjectId(reviewData.revieweeId);
        const listingObjectId = this.toObjectId(reviewData.listingId);

        if (
            bookingObjectId === null ||
            reviewerObjectId === null ||
            revieweeObjectId === null ||
            listingObjectId === null
        ) {
            return {
                success: false,
                status: 400,
                message: "Invalid id format"
            };
        }

        if (!this.isValidReviewType(reviewData.reviewType)) {
            return {
                success: false,
                status: 400,
                message: "Invalid review type"
            };
        }

        if (!this.isValidRating(reviewData.rating)) {
            return {
                success: false,
                status: 400,
                message: "Rating must be an integer from 1 to 5"
            };
        }

        const booking = await db.collection("bookings").findOne({
            _id: bookingObjectId
        });

        if (!booking) {
            return {
                success: false,
                status: 404,
                message: "Booking not found"
            };
        }

        if (booking.status !== "completed") {
            return {
                success: false,
                status: 400,
                message: "Review can only be created after a completed stay"
            };
        }

        if (!this.isReviewerInBooking(booking, reviewerObjectId)) {
            return {
                success: false,
                status: 403,
                message: "Reviewer is not connected to this booking"
            };
        }

        if (!this.idsMatch(booking.listingId, listingObjectId)) {
            return {
                success: false,
                status: 400,
                message: "Listing does not match this booking"
            };
        }

        if (!this.isCorrectReviewRelation(
            booking,
            reviewerObjectId,
            revieweeObjectId,
            reviewData.reviewType
        )) {
            return {
                success: false,
                status: 400,
                message: "Review type does not match the booking users"
            };
        }

        const existingReview = await db.collection("reviews").findOne({
            bookingId: bookingObjectId,
            reviewerId: reviewerObjectId,
            reviewType: reviewData.reviewType
        });

        if (existingReview) {
            return {
                success: false,
                status: 409,
                message: "This review already exists"
            };
        }

        const review = {
            bookingId: bookingObjectId,
            reviewerId: reviewerObjectId,
            revieweeId: revieweeObjectId,
            listingId: listingObjectId,
            reviewType: reviewData.reviewType,
            rating: reviewData.rating,
            text: reviewData.text || "",
            status: "visible",
            createdAt: new Date()
        };

        const result = await db.collection("reviews").insertOne(review);

        await rating.updateUserRating(
            revieweeObjectId,
            reviewData.reviewType,
            reviewData.rating
        );

        const affectedUsers = await rating.recalculateReferralChain(revieweeObjectId);

        if (reviewData.reviewType === "guest-to-host") {
            await rating.updateListingRating(
                listingObjectId,
                reviewData.rating
            );
        }

        return {
            success: true,
            status: 201,
            review: {
                _id: result.insertedId,
                ...review
            },
            affectedUsers
        };
    }


    async updateReview(reviewId, reviewData) {
        const reviewObjectId = this.toObjectId(reviewId);
        const reviewerObjectId = this.toObjectId(reviewData.reviewerId);

        if (reviewObjectId === null || reviewerObjectId === null) {
            return {
                success: false,
                status: 400,
                message: "Invalid id format"
            };
        }

        const existingReview = await db.collection("reviews").findOne({
            _id: reviewObjectId
        });

        if (!existingReview) {
            return {
                success: false,
                status: 404,
                message: "Review not found"
            };
        }

        if (!this.idsMatch(existingReview.reviewerId, reviewerObjectId)) {
            return {
                success: false,
                status: 403,
                message: "You can only edit your own review"
            };
        }

        const updatedRating = Number(reviewData.rating);

        if (!this.isValidRating(updatedRating)) {
            return {
                success: false,
                status: 400,
                message: "Rating must be an integer from 1 to 5"
            };
        }

        const updatedText = reviewData.text || "";
        const updatedAt = new Date();

        await db.collection("reviews").updateOne(
            {
                _id: reviewObjectId
            },
            {
                $set: {
                    rating: updatedRating,
                    text: updatedText,
                    updatedAt
                }
            }
        );

        const updatedUserRating = await rating.replaceUserRating(
            existingReview.revieweeId,
            existingReview.reviewType,
            existingReview.rating,
            updatedRating
        );

        const affectedUsers = await rating.recalculateReferralChain(
            existingReview.revieweeId
        );

        let updatedListingRating = null;

        if (existingReview.reviewType === "guest-to-host") {
            updatedListingRating = await rating.replaceListingRating(
                existingReview.listingId,
                existingReview.rating,
                updatedRating
            );
        }

        return {
            success: true,
            status: 200,
            message: "Review updated successfully",
            review: {
                ...existingReview,
                rating: updatedRating,
                text: updatedText,
                updatedAt
            },
            updatedUserRating,
            updatedListingRating,
            affectedUsers
        };
    }


    async getReviewsForUser(userId) {
        const userIds = this.getIdQueryValues(userId);

        if (userIds.length === 0) {
            return [];
        }

        const reviews = await db.collection("reviews")
            .find({
                revieweeId: { $in: userIds },
                status: { $ne: "hidden" }
            })
            .sort({ createdAt: -1 })
            .toArray();

        return this.enrichReviewsWithUsers(reviews);
    }


    async getReviewsForListing(listingId) {
        const listingIds = this.getIdQueryValues(listingId);

        if (listingIds.length === 0) {
            return [];
        }

        const reviews = await db.collection("reviews")
            .find({
                listingId: { $in: listingIds },
                reviewType: "guest-to-host",
                status: { $ne: "hidden" }
            })
            .sort({ createdAt: -1 })
            .toArray();

        return this.enrichReviewsWithUsers(reviews);
    }


    async enrichReviewsWithUsers(reviews) {
        if (!reviews.length) {
            return [];
        }

        const userIds = [...new Set(
            reviews
                .flatMap(function(review) {
                    return [review.reviewerId, review.revieweeId];
                })
                .filter(Boolean)
                .map(function(id) {
                    return id.toString();
                })
        )].flatMap(function(id) {
            return ObjectId.isValid(id)
                ? [new ObjectId(id), id]
                : [id];
        });

        const users = await db.collection("users")
            .find({ _id: { $in: userIds } })
            .project({
                firstName: 1,
                lastName: 1,
                firstname: 1,
                lastname: 1,
                profilePicture: 1
            })
            .toArray();

        const usersById = new Map(users.map(function(user) {
            return [user._id.toString(), user];
        }));

        return reviews.map(function(review) {
            const reviewer = usersById.get(review.reviewerId?.toString());
            const reviewee = usersById.get(review.revieweeId?.toString());

            const reviewerName = reviewer
                ? `${reviewer.firstName || reviewer.firstname || ""} ${reviewer.lastName || reviewer.lastname || ""}`.trim()
                : "";

            const revieweeName = reviewee
                ? `${reviewee.firstName || reviewee.firstname || ""} ${reviewee.lastName || reviewee.lastname || ""}`.trim()
                : "";

            return {
                ...review,
                reviewerName,
                revieweeName,
                reviewer: reviewer ? {
                    _id: reviewer._id,
                    name: reviewerName,
                    profilePicture: reviewer.profilePicture || ""
                } : null,
                reviewee: reviewee ? {
                    _id: reviewee._id,
                    name: revieweeName,
                    profilePicture: reviewee.profilePicture || ""
                } : null
            };
        });
    }
}


const reviewService = new ReviewService();

module.exports = reviewService;
module.exports.ReviewService = ReviewService;
