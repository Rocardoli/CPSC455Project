const { ObjectId } = require("mongodb");
const { db } = require("../config/db");


const REFERRAL_WEIGHT = 0.5;


function toObjectId(id) {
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


function isValidAverageRating(rating) {
    return typeof rating === "number" &&
        Number.isFinite(rating) &&
        rating >= 1 &&
        rating <= 5;
}


function getUserRatingFields(reviewType) {
    if (reviewType === "guest-to-host") {
        return {
            ratingField: "baseHostRating",
            countField: "hostRatingCount",
            fallbackRatingField: "hostRating"
        };
    }

    if (reviewType === "host-to-guest") {
        return {
            ratingField: "baseGuestRating",
            countField: "guestRatingCount",
            fallbackRatingField: "guestRating"
        };
    }

    return null;
}


function calculateNewAverage(currentRating, currentCount, newRating) {
    const safeCurrentRating = typeof currentRating === "number" &&
    Number.isFinite(currentRating)
        ? currentRating
        : 0;

    const safeCurrentCount = Number.isInteger(currentCount) &&
    currentCount >= 0
        ? currentCount
        : 0;

    const oldTotal = safeCurrentRating * safeCurrentCount;
    const newCount = safeCurrentCount + 1;
    const newAverage = (oldTotal + newRating) / newCount;

    return {
        rating: Number(newAverage.toFixed(1)),
        count: newCount
    };
}

function calculateReplacedAverage(currentRating, currentCount, oldRating, newRating) {
    const safeCurrentRating = typeof currentRating === "number" &&
    Number.isFinite(currentRating)
        ? currentRating
        : 0;

    const safeCurrentCount = Number.isInteger(currentCount) &&
    currentCount > 0
        ? currentCount
        : 1;

    const oldTotal = safeCurrentRating * safeCurrentCount;
    const newAverage = (oldTotal - oldRating + newRating) / safeCurrentCount;

    return {
        rating: Number(newAverage.toFixed(1)),
        count: safeCurrentCount
    };
}

async function updateUserRating(userId, reviewType, newRating) {
    const userObjectId = toObjectId(userId);
    const fields = getUserRatingFields(reviewType);

    if (userObjectId === null || fields === null) {
        return null;
    }

    const user = await db.collection("users").findOne({
        _id: userObjectId
    });

    if (!user) {
        return null;
    }

    const currentRating = typeof user[fields.ratingField] === "number"
        ? user[fields.ratingField]
        : user[fields.fallbackRatingField] || 0;

    const currentCount = typeof user[fields.countField] === "number"
        ? user[fields.countField]
        : 0;

    const updatedRating = calculateNewAverage(
        currentRating,
        currentCount,
        newRating
    );

    await db.collection("users").updateOne(
        {
            _id: userObjectId
        },
        {
            $set: {
                [fields.ratingField]: updatedRating.rating,
                [fields.countField]: updatedRating.count
            }
        }
    );

    return updatedRating;
}


async function replaceUserRating(userId, reviewType, oldRating, newRating) {
    const userObjectId = toObjectId(userId);
    const fields = getUserRatingFields(reviewType);

    if (userObjectId === null || fields === null) {
        return null;
    }

    const user = await db.collection("users").findOne({
        _id: userObjectId
    });

    if (!user) {
        return null;
    }

    const currentRating = typeof user[fields.ratingField] === "number"
        ? user[fields.ratingField]
        : user[fields.fallbackRatingField] || 0;

    const currentCount = typeof user[fields.countField] === "number"
        ? user[fields.countField]
        : 1;

    const updatedRating = calculateReplacedAverage(
        currentRating,
        currentCount,
        oldRating,
        newRating
    );

    await db.collection("users").updateOne(
        {
            _id: userObjectId
        },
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

    const listing = await db.collection("listings").findOne({
        _id: listingObjectId
    });

    if (!listing) {
        return null;
    }

    const currentRating = typeof listing.rating === "number"
        ? listing.rating
        : 0;

    const currentCount = typeof listing.numRatings === "number"
        ? listing.numRatings
        : 0;

    const updatedRating = calculateNewAverage(
        currentRating,
        currentCount,
        newRating
    );

    await db.collection("listings").updateOne(
        {
            _id: listingObjectId
        },
        {
            $set: {
                rating: updatedRating.rating,
                numRatings: updatedRating.count
            }
        }
    );

    return updatedRating;
}


async function replaceListingRating(listingId, oldRating, newRating) {
    const listingObjectId = toObjectId(listingId);

    if (listingObjectId === null) {
        return null;
    }

    const listing = await db.collection("listings").findOne({
        _id: listingObjectId
    });

    if (!listing) {
        return null;
    }

    const currentRating = typeof listing.rating === "number"
        ? listing.rating
        : 0;

    const currentCount = typeof listing.numRatings === "number"
        ? listing.numRatings
        : 1;

    const updatedRating = calculateReplacedAverage(
        currentRating,
        currentCount,
        oldRating,
        newRating
    );

    await db.collection("listings").updateOne(
        {
            _id: listingObjectId
        },
        {
            $set: {
                rating: updatedRating.rating,
                numRatings: updatedRating.count
            }
        }
    );

    return updatedRating;
}


function calculateFinalRating(baseRating, reviewCount, referralRatings) {
    const safeBaseRating = typeof baseRating === "number" &&
    Number.isFinite(baseRating)
        ? baseRating
        : 0;

    const safeReviewCount = Number.isInteger(reviewCount) &&
    reviewCount >= 0
        ? reviewCount
        : 0;

    let totalScore = safeBaseRating * safeReviewCount;
    let totalWeight = safeReviewCount;

    for (const referralRating of referralRatings) {
        if (typeof referralRating !== "number" ||
            !Number.isFinite(referralRating)) {
            continue;
        }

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
        : user.guestRating || 0;

    const baseHostRating = typeof user.baseHostRating === "number"
        ? user.baseHostRating
        : user.hostRating || 0;

    const guestReferralRatings = referredUsers
        .map(function(referredUser) {
            return referredUser.guestRating;
        })
        .filter(function(rating) {
            return typeof rating === "number" &&
                Number.isFinite(rating);
        });

    const hostReferralRatings = referredUsers
        .map(function(referredUser) {
            return referredUser.hostRating;
        })
        .filter(function(rating) {
            return typeof rating === "number" &&
                Number.isFinite(rating);
        });

    const guestRating = calculateFinalRating(
        baseGuestRating,
        user.guestRatingCount || 0,
        guestReferralRatings
    );

    const hostRating = calculateFinalRating(
        baseHostRating,
        user.hostRatingCount || 0,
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

        if (updatedRating) {
            updatedUsers.push(updatedRating);
        }

        currentUserId = toObjectId(currentUser.referredBy);
    }

    return updatedUsers;
}


async function getUserRatings(userId) {
    const userObjectId = toObjectId(userId);

    if (userObjectId === null) {
        return null;
    }

    return db.collection("users").findOne(
        {
            _id: userObjectId
        },
        {
            projection: {
                guestRating: 1,
                guestRatingCount: 1,

                hostRating: 1,
                hostRatingCount: 1
            }
        }
    );
}


async function getListingRating(listingId) {
    const listingObjectId = toObjectId(listingId);

    if (listingObjectId === null) {
        return null;
    }

    return db.collection("listings").findOne(
        {
            _id: listingObjectId
        },
        {
            projection: {
                rating: 1,
                numRatings: 1
            }
        }
    );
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
    REFERRAL_WEIGHT,

    toObjectId,
    isValidAverageRating,
    getUserRatingFields,
    calculateNewAverage,

    updateUserRating,
    updateListingRating,

    calculateFinalRating,
    recalculateUserFinalRatings,
    recalculateReferralChain,

    getUserRatings,
    getListingRating,

    getAdminUsers,
    updateAdminBaseRating,

    calculateReplacedAverage,
    replaceUserRating,
    replaceListingRating,
};