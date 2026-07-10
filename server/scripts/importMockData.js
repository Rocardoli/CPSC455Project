const fs = require("fs");
const path = require("path");
const vm = require("vm");
const crypto = require("crypto");
const {ObjectId} = require("mongodb");
const {client, db} = require("../config/db");


function makeObjectId(type, frontendId) {
    const hash = crypto
        .createHash("md5")
        .update(`${type}:${frontendId}`)
        .digest("hex")
        .slice(0, 24);

    return new ObjectId(hash);
}


function loadMockData() {
    const mockDataPath = path.join(
        __dirname,
        "../../frontend/src/data/mockData.js"
    );

    const originalCode = fs.readFileSync(mockDataPath, "utf8");
    const commonJsCode = originalCode.replace(/export\s+/g, "");

    const sandbox = {
        module: {
            exports: {}
        },
        console: console
    };

    const finalCode = `
    ${commonJsCode}

    module.exports = {
      users,
      listings,
      reviews,
      bookings
    };
  `;

    vm.runInNewContext(finalCode, sandbox);

    return sandbox.module.exports;
}


function buildIdMaps(mockData) {
    const userIdMap = {};
    const listingIdMap = {};
    const bookingIdMap = {};
    const reviewIdMap = {};

    mockData.users.forEach(function(user) {
        userIdMap[user.id] = makeObjectId("user", user.id);
    });

    mockData.listings.forEach(function(listing) {
        listingIdMap[listing.id] = makeObjectId("listing", listing.id);
    });

    mockData.bookings.forEach(function(booking) {
        bookingIdMap[booking.id] = makeObjectId("booking", booking.id);
    });

    mockData.reviews.forEach(function(review) {
        reviewIdMap[review.id] = makeObjectId("review", review.id);
    });

    return {
        userIdMap,
        listingIdMap,
        bookingIdMap,
        reviewIdMap
    };
}


function findBookingForReview(review, bookings) {
    for (let i = 0; i < bookings.length; i++) {
        const booking = bookings[i];

        if (review.type === "guest-to-host") {
            if (
                booking.guestId === review.reviewerId &&
                booking.hostId === review.revieweeId &&
                (!review.listingId || booking.listingId === review.listingId)
            ) {
                return booking;
            }
        }

        if (review.type === "host-to-guest") {
            if (
                booking.hostId === review.reviewerId &&
                booking.guestId === review.revieweeId
            ) {
                return booking;
            }
        }
    }

    return null;
}


function convertUsers(users, userIdMap) {
    return users.map(function(user) {
        return {
            _id: userIdMap[user.id],
            frontendId: user.id,
            source: "mockData",

            firstName: user.firstName,
            lastName: user.lastName,
            firstname: user.firstName,
            lastname: user.lastName,

            email: user.email,
            university: user.university,
            profilePicture: user.profilePicture,
            bio: user.bio,
            gender: user.gender,
            dateOfBirth: user.dateOfBirth,
            languages: user.languages,
            phoneNumber: user.phoneNumber,

            guestRating: user.guestRating,
            guestReviewCount: user.guestReviewCount,
            guestRatingCount: user.guestReviewCount,

            hostRating: user.hostRating,
            hostReviewCount: user.hostReviewCount,
            hostRatingCount: user.hostReviewCount,

            verified: user.verified,
            referralCode: user.referralCode,
            referredBy: user.referredBy ? userIdMap[user.referredBy] : null,
            referredUsers: user.referredUsers.map(function(userId) {
                return userIdMap[userId];
            }),

            joinedDate: new Date(user.joinedDate),
            joinDate: new Date(user.joinedDate),
            lastActive: new Date(user.lastActive),

            preferences: user.preferences,
            instagram: user.instagram,
            facebook: user.facebook,
            linkedin: user.linkedin,
            whatsapp: user.whatsapp,
            privacy: user.privacy,

            accountType: "both"
        };
    });
}


function convertListings(listings, userIdMap, listingIdMap) {
    return listings.map(function(listing) {
        return {
            _id: listingIdMap[listing.id],
            frontendId: listing.id,
            source: "mockData",

            hostId: userIdMap[listing.hostId],
            title: listing.title,
            description: listing.description,
            rules: listing.rules,
            amenities: listing.amenities,
            tags: listing.tags,
            images: listing.images,
            videos: [],

            location: listing.location,
            availability: listing.availability,
            maxGuests: listing.maxGuests,

            rating: listing.rating,
            reviewCount: listing.reviewCount,
            numRatings: listing.reviewCount,

            createdAt: new Date(listing.createdAt)
        };
    });
}


function convertBookings(bookings, userIdMap, listingIdMap, bookingIdMap) {
    return bookings.map(function(booking) {
        return {
            _id: bookingIdMap[booking.id],
            frontendId: booking.id,
            source: "mockData",

            listingId: listingIdMap[booking.listingId],
            guestId: userIdMap[booking.guestId],
            hostId: userIdMap[booking.hostId],

            status: booking.status,
            checkIn: booking.checkIn,
            checkOut: booking.checkOut,
            startDate: booking.checkIn,
            endDate: booking.checkOut,

            message: booking.message,
            note: booking.message,
            preferenceMatch: booking.preferenceMatch,

            createdAt: new Date(booking.createdAt),
            updatedAt: new Date(booking.createdAt)
        };
    });
}


function convertReviews(reviews, bookings, userIdMap, listingIdMap, bookingIdMap, reviewIdMap) {
    return reviews.map(function(review) {
        const relatedBooking = findBookingForReview(review, bookings);
        const listingFrontendId = review.listingId || relatedBooking?.listingId || null;

        return {
            _id: reviewIdMap[review.id],
            frontendId: review.id,
            source: "mockData",

            bookingId: relatedBooking ? bookingIdMap[relatedBooking.id] : null,
            listingId: listingFrontendId ? listingIdMap[listingFrontendId] : null,

            reviewerId: userIdMap[review.reviewerId],
            revieweeId: userIdMap[review.revieweeId],

            reviewType: review.type,
            type: review.type,

            rating: review.rating,
            text: review.text,
            createdAt: new Date(review.createdAt)
        };
    });
}


async function upsertDocuments(collectionName, documents) {
    if (documents.length === 0) {
        return;
    }

    const operations = documents.map(function(document) {
        return {
            replaceOne: {
                filter: {
                    _id: document._id
                },
                replacement: document,
                upsert: true
            }
        };
    });

    await db.collection(collectionName).bulkWrite(operations);
}


function writeRatingIdMap(userIdMap, listingIdMap) {
    const ratingIdMapPath = path.join(
        __dirname,
        "../../frontend/src/api/ratingIdMap.js"
    );

    const userLines = Object.keys(userIdMap).map(function(frontendId) {
        return `  "${frontendId}": "${userIdMap[frontendId].toString()}"`;
    });

    const listingLines = Object.keys(listingIdMap).map(function(frontendId) {
        return `  "${frontendId}": "${listingIdMap[frontendId].toString()}"`;
    });

    const fileText = `const userIdMap = {
${userLines.join(",\n")}
};


const listingIdMap = {
${listingLines.join(",\n")}
};


function getDatabaseUserId(frontendUserId) {
  return userIdMap[frontendUserId] || null;
}


function getDatabaseListingId(frontendListingId) {
  return listingIdMap[frontendListingId] || null;
}


function getFrontendUserId(databaseUserId) {
  for (const [frontendId, dbId] of Object.entries(userIdMap)) {
    if (dbId === databaseUserId) return frontendId;
  }
  return databaseUserId;
}


function getFrontendListingId(databaseListingId) {
  for (const [frontendId, dbId] of Object.entries(listingIdMap)) {
    if (dbId === databaseListingId) return frontendId;
  }
  return databaseListingId;
}


export {
  getDatabaseUserId,
  getDatabaseListingId,
  getFrontendUserId,
  getFrontendListingId
};
`;

    fs.writeFileSync(ratingIdMapPath, fileText);
}


async function importMockData() {
    try {
        await client.connect();

        const mockData = loadMockData();
        const idMaps = buildIdMaps(mockData);

        const userDocuments = convertUsers(mockData.users, idMaps.userIdMap);
        const listingDocuments = convertListings(
            mockData.listings,
            idMaps.userIdMap,
            idMaps.listingIdMap
        );
        const bookingDocuments = convertBookings(
            mockData.bookings,
            idMaps.userIdMap,
            idMaps.listingIdMap,
            idMaps.bookingIdMap
        );
        const reviewDocuments = convertReviews(
            mockData.reviews,
            mockData.bookings,
            idMaps.userIdMap,
            idMaps.listingIdMap,
            idMaps.bookingIdMap,
            idMaps.reviewIdMap
        );

        await upsertDocuments("users", userDocuments);
        await upsertDocuments("listings", listingDocuments);
        await upsertDocuments("bookings", bookingDocuments);
        await upsertDocuments("reviews", reviewDocuments);

        writeRatingIdMap(idMaps.userIdMap, idMaps.listingIdMap);

        console.log("Mock users imported:", userDocuments.length);
        console.log("Mock listings imported:", listingDocuments.length);
        console.log("Mock bookings imported:", bookingDocuments.length);
        console.log("Mock reviews imported:", reviewDocuments.length);
        console.log("ratingIdMap.js updated.");
    } catch (error) {
        console.error("Could not import mock data:", error);
    } finally {
        await client.close();
    }
}


importMockData();