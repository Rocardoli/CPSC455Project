const {ObjectId} = require("mongodb");
const {db} = require("../config/db");

const REFERRAL_WEIGHT = 0.5;

function isValidRating(rating) {
    return Number.isInteger(rating) && rating >= 1 && rating <= 5;
}


function isValidAverageRating(rating) {
    return typeof rating === "number" &&
        Number.isFinite(rating) &&
        rating >= 1 &&
        rating <= 5;
}



function toObjectId(id) {
    if (id instanceof ObjectId) {
        return id;
    }

    if (!ObjectId.isValid(id)) {
        return null;
    }

    return new ObjectId(id);
}

function calculateNewAverage(currentRating, currentCount, newRating) {
    const oldTotal = currentRating * currentCount;
    const newCount = currentCount + 1;
    const newAverage = (oldTotal + newRating) / newCount;

    return {
        rating: Number(newAverage.toFixed(1)),
        count: newCount
    };
}

function getUserRatingFields(reviewType) {
    if (reviewType === "guest-to-host") {
        return {
            ratingField: "baseHostRating",
            countField: "hostRatingCount"
        };
    }

    if (reviewType === "host-to-guest") {
        return {
            ratingField: "baseGuestRating",
            countField: "guestRatingCount"
        };
    }

    return null;
}


function isReviewerInBooking(booking, reviewerId) {
    const reviewerObjectId = toObjectId(reviewerId);

    if (reviewerObjectId === null) {
        return false;
    }

    return booking.guestId.equals(reviewerObjectId) || booking.hostId.equals(reviewerObjectId);
}

function isCorrectReviewRelation(booking, reviewerId, revieweeId, reviewType) {
    const reviewerObjectId = toObjectId(reviewerId);
    const revieweeObjectId = toObjectId(revieweeId);

    if (reviewerObjectId === null || revieweeObjectId === null) {
        return false;
    }

    if (reviewType === "guest-to-host") {
        return booking.guestId.equals(reviewerObjectId) && booking.hostId.equals(revieweeObjectId);
    }

    if (reviewType === "host-to-guest") {
        return booking.hostId.equals(reviewerObjectId) && booking.guestId.equals(revieweeObjectId);
    }

    return false;
}

async function updateUserRating(userId, reviewType, newRating) {
    const userObjectId = toObjectId(userId);
    const fields = getUserRatingFields(reviewType);

    if (userObjectId === null || fields === null) {
        return null;
    }

    const user = await db.collection("users").findOne({_id: userObjectId});

    if (!user) {
        return null;
    }

    const updatedRating = calculateNewAverage(
        user[fields.ratingField],
        user[fields.countField],
        newRating
    );

    await db.collection("users").updateOne(
        {_id: userObjectId},
        {
            $set: {
                [fields.ratingField]: updatedRating.rating,
                [fields.countField]: updatedRating.count
            }
        }
    );

    return updatedRating;
}

async function updateListingRating(listingId, newRating) {
    const listingObjectId = toObjectId(listingId);

    if (listingObjectId === null) {
        return null;
    }

    const listing = await db.collection("listings").findOne({_id: listingObjectId});

    if (!listing) {
        return null;
    }

    const updatedRating = calculateNewAverage(
        listing.rating,
        listing.numRatings,
        newRating
    );

    await db.collection("listings").updateOne(
        {_id: listingObjectId},
        {
            $set: {
                rating: updatedRating.rating,
                numRatings: updatedRating.count
            }
        }
    );

    return updatedRating;
}

async function createReview(reviewData) {
    const bookingObjectId = toObjectId(reviewData.bookingId);
    const reviewerObjectId = toObjectId(reviewData.reviewerId);
    const revieweeObjectId = toObjectId(reviewData.revieweeId);
    const listingObjectId = toObjectId(reviewData.listingId);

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

    if (!isValidRating(reviewData.rating)) {
        return {
            success: false,
            status: 400,
            message: "Rating must be an integer from 1 to 5"
        };
    }

    const booking = await db.collection("bookings").findOne({_id: bookingObjectId});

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

    if (!isReviewerInBooking(booking, reviewerObjectId)) {
        return {
            success: false,
            status: 403,
            message: "Reviewer is not connected to this booking"
        };
    }

    if (!booking.listingId.equals(listingObjectId)) {
        return {
            success: false,
            status: 400,
            message: "Listing does not match this booking"
        };
    }

    if (!isCorrectReviewRelation(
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
        createdAt: new Date()
    };

    const result = await db.collection("reviews").insertOne(review);

    await updateUserRating(revieweeObjectId, reviewData.reviewType, reviewData.rating);

    const affectedUsers = await recalculateReferralChain(revieweeObjectId);

    if (reviewData.reviewType === "guest-to-host") {
        await updateListingRating(listingObjectId, reviewData.rating);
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

async function getReviewsForUser(userId) {
    const userObjectId = toObjectId(userId);

    if (userObjectId === null) {
        return [];
    }

    const reviews = await db.collection("reviews")
        .find({revieweeId: userObjectId})
        .toArray();

    return enrichReviewsWithUsers(reviews);
}

async function getReviewsForListing(listingId) {
    const listingObjectId = toObjectId(listingId);

    if (listingObjectId === null) {
        return [];
    }

    const reviews = await db.collection("reviews")
        .find({listingId: listingObjectId})
        .toArray();

    return enrichReviewsWithUsers(reviews);
}

async function enrichReviewsWithUsers(reviews) {
    if (!reviews.length) {
        return [];
    }

    const userIds = [...new Set(
        reviews
            .flatMap((review) => [review.reviewerId, review.revieweeId])
            .filter(Boolean)
            .map((id) => id.toString())
    )].map((id) => new ObjectId(id));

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

    const usersById = new Map(users.map((user) => [user._id.toString(), user]));

    return reviews.map((review) => {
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
            } : null,
        };
    });
}


async function getUserRatings(userId) {
    const userObjectId = toObjectId(userId);

    if (userObjectId === null) {
        return null;
    }

    const user = await db.collection("users").findOne(
        { _id: userObjectId },
        {
            projection: {
                guestRating: 1,
                guestRatingCount: 1,
                hostRating: 1,
                hostRatingCount: 1
            }
        }
    );

    return user;
}

async function getListingRating(listingId) {
    const listingObjectId = toObjectId(listingId);

    if (listingObjectId === null) {
        return null;
    }

    const listing = await db.collection("listings").findOne(
        { _id: listingObjectId },
        {
            projection: {
                rating: 1,
                numRatings: 1
            }
        }
    );

    return listing;
}


function calculateFinalRating(baseRating, reviewCount, referralRatings) {
    let totalScore = baseRating * reviewCount;
    let totalWeight = reviewCount;

    for (const referralRating of referralRatings) {
        totalScore += referralRating * REFERRAL_WEIGHT;
        totalWeight += REFERRAL_WEIGHT;
    }

    if (totalWeight === 0) {
        return 0;
    }

    return Number((totalScore / totalWeight).toFixed(2));
}

async function recalculateUserFinalRatings(userId) {
    const userObjectId = toObjectId(userId);

    if (userObjectId === null) {
        return null;
    }

    const user = await db.collection("users").findOne({
        _id: userObjectId
    });

    if (!user) {
        return null;
    }


    const referredUsers = await db.collection("users")
        .find({
            referredBy: userObjectId,
            _id: { $ne: userObjectId }
        })
        .toArray();


    const baseGuestRating = typeof user.baseGuestRating === "number"
        ? user.baseGuestRating
        : user.guestRating;

    const baseHostRating = typeof user.baseHostRating === "number"
        ? user.baseHostRating
        : user.hostRating;


    const guestReferralRatings = referredUsers
        .map(function(referredUser) {
            return referredUser.guestRating;
        })
        .filter(function(rating) {
            return typeof rating === "number";
        });

    const hostReferralRatings = referredUsers
        .map(function(referredUser) {
            return referredUser.hostRating;
        })
        .filter(function(rating) {
            return typeof rating === "number";
        });

    const guestRating = calculateFinalRating(
        baseGuestRating,
        user.guestRatingCount,
        guestReferralRatings
    );

    const hostRating = calculateFinalRating(
        baseHostRating,
        user.hostRatingCount,
        hostReferralRatings
    );

    await db.collection("users").updateOne(
        {
            _id: userObjectId
        },
        {
            $set: {
                guestRating,
                hostRating
            }
        }
    );

    return {
        userId: userObjectId.toString(),
        name: `${user.firstName || user.firstname || ""} ${user.lastName || user.lastname || ""}`.trim(),
        beforeGuestRating: user.guestRating,
        guestRating,
        beforeHostRating: user.hostRating,
        hostRating
    };
}

async function recalculateReferralChain(userId) {
    const updatedUsers = [];
    const visitedUsers = new Set();

    let currentUserId = toObjectId(userId);

    while (currentUserId !== null) {
        const userKey = currentUserId.toString();

        if (visitedUsers.has(userKey)) {
            break;
        }

        visitedUsers.add(userKey);

        const currentUser = await db.collection("users").findOne({
            _id: currentUserId
        });

        if (!currentUser) {
            break;
        }

        const updatedRating = await recalculateUserFinalRatings(currentUserId);

        updatedUsers.push(updatedRating);

        currentUserId = toObjectId(currentUser.referredBy);
    }

    return updatedUsers;
}



async function getAdminUsers() {
    const users = await db.collection("users")
        .find(
            {},
            {
                projection: {
                    firstName: 1,
                    lastName: 1,
                    firstname: 1,
                    lastname: 1,

                    baseGuestRating: 1,
                    guestRating: 1,
                    guestRatingCount: 1,

                    baseHostRating: 1,
                    hostRating: 1,
                    hostRatingCount: 1,

                    referredBy: 1
                }
            }
        )
        .toArray();

    return users.map(function(user) {
        return {
            _id: user._id.toString(),
            name: `${user.firstName || user.firstname || ""} ${user.lastName || user.lastname || ""}`.trim(),

            baseGuestRating: user.baseGuestRating ?? user.guestRating,
            guestRating: user.guestRating,
            guestRatingCount: user.guestRatingCount ?? 0,

            baseHostRating: user.baseHostRating ?? user.hostRating,
            hostRating: user.hostRating,
            hostRatingCount: user.hostRatingCount ?? 0,

            referredBy: user.referredBy
                ? user.referredBy.toString()
                : null
        };
    });
}



async function updateAdminBaseRating(userId, role, newRating) {
    const userObjectId = toObjectId(userId);
    const parsedRating = Number(newRating);

    if (userObjectId === null) {
        return {
            success: false,
            status: 400,
            message: "Invalid user id"
        };
    }

    if (role !== "guest" && role !== "host") {
        return {
            success: false,
            status: 400,
            message: "Role must be guest or host"
        };
    }

    if (!isValidAverageRating(parsedRating)) {
        return {
            success: false,
            status: 400,
            message: "Rating must be between 1 and 5"
        };
    }

    const user = await db.collection("users").findOne({
        _id: userObjectId
    });

    if (!user) {
        return {
            success: false,
            status: 404,
            message: "User not found"
        };
    }

    const baseRatingField = role === "guest"
        ? "baseGuestRating"
        : "baseHostRating";

    const savedRating = Number(parsedRating.toFixed(1));

    await db.collection("users").updateOne(
        {
            _id: userObjectId
        },
        {
            $set: {
                [baseRatingField]: savedRating
            }
        }
    );

    const affectedUsers = await recalculateReferralChain(userObjectId);

    return {
        success: true,
        status: 200,
        message: "Rating updated successfully",
        updatedUserId: userObjectId.toString(),
        role,
        baseRatingField,
        baseRating: savedRating,
        affectedUsers
    };
}



module.exports = {
    createReview,
    getReviewsForUser,
    getReviewsForListing,

    isValidRating,
    toObjectId,
    calculateNewAverage,
    getUserRatingFields,
    isReviewerInBooking,
    isCorrectReviewRelation,

    getUserRatings,
    getListingRating,


    isValidAverageRating,
    calculateFinalRating,
    recalculateUserFinalRatings,
    recalculateReferralChain,
    updateAdminBaseRating,
    getAdminUsers,
};
