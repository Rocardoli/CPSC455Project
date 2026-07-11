const { ObjectId } = require("mongodb");
const { db } = require("../config/db");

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

function normaliseString(value) {
    return typeof value === "string" ? value.trim() : "";
}

function normaliseStringArray(value) {
    if (!Array.isArray(value)) {
        return [];
    }

    return value
        .map(normaliseString)
        .filter(Boolean);
}

function isValidDateString(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const parsedDate = new Date(`${value}T00:00:00.000Z`);

    return !Number.isNaN(parsedDate.getTime()) &&
        parsedDate.toISOString().slice(0, 10) === value;
}

function isValidDateRange(start, end) {
    return isValidDateString(start) &&
        isValidDateString(end) &&
        start < end;
}

function normaliseAvailability(availability) {
    if (!Array.isArray(availability)) {
        return [];
    }

    return availability
        .map(function(range) {
            return {
                start: normaliseString(range.start),
                end: normaliseString(range.end)
            };
        })
        .filter(function(range) {
            return isValidDateRange(range.start, range.end);
        });
}

function normaliseLocation(location) {
    const rawLocation = location || {};
    const lat = Number(rawLocation.lat);
    const lng = Number(rawLocation.lng);
    const privacyRadius = Number(rawLocation.privacyRadius);

    return {
        city: normaliseString(rawLocation.city),
        province: normaliseString(rawLocation.province),
        country: normaliseString(rawLocation.country) || "Canada",
        lat: Number.isFinite(lat) ? lat : 0,
        lng: Number.isFinite(lng) ? lng : 0,
        privacyRadius: Number.isFinite(privacyRadius) ? privacyRadius : 500
    };
}

function buildDocumentIdQueries(id) {
    const objectId = toObjectId(id);
    const queries = [];

    if (objectId) {
        queries.push({ _id: objectId });
    }

    if (typeof id === "string") {
        queries.push({ _id: id });
        queries.push({ frontendId: id });
        queries.push({ id });
    }

    return queries;
}

async function findDocumentById(collectionName, id) {
    const queries = buildDocumentIdQueries(id);

    if (queries.length === 0) {
        return null;
    }

    return db.collection(collectionName).findOne({
        $or: queries
    });
}

async function getListingById(listingId) {
    const listingQueries = buildDocumentIdQueries(listingId);
    const listingQuery = listingQueries.length === 1
        ? listingQueries[0]
        : { $or: listingQueries };

    const listing = await db.collection("listings").findOne(listingQuery);
    if (!listing) {
        return null;
    }

    let host = null;
    if (listing.hostId) {
        host = await findDocumentById("users", listing.hostId.toString());
    }

    const reviewListingIds = [
        listing._id,
        listing._id?.toString(),
        listing.id,
        listing.frontendId,
    ].filter(Boolean);

    const reviews = reviewListingIds.length
        ? await db.collection("reviews")
            .find({
                $or: reviewListingIds.map((id) => ({ listingId: id })),
                status: { $ne: "hidden" }
            })
            .toArray()
        : [];

    return {
        listing,
        host,
        reviews,
    };
}

async function getListingsByHost(hostId) {
    if (!hostId) {
        return {
            success: false,
            status: 400,
            message: "Host id is required"
        };
    }

    const host = await findDocumentById("users", hostId);

    if (!host) {
        return {
            success: false,
            status: 404,
            message: "Host not found"
        };
    }

    const listings = await db.collection("listings")
        .find({ hostId: host._id })
        .sort({ createdAt: -1 })
        .toArray();

    return {
        success: true,
        status: 200,
        listings
    };
}

async function createListing(listingData) {
    const title = normaliseString(listingData.title);
    const description = normaliseString(listingData.description);
    const hostId = listingData.hostId;
    const location = normaliseLocation(listingData.location);
    const availability = normaliseAvailability(listingData.availability);

    if (!hostId) {
        return {
            success: false,
            status: 400,
            message: "Host id is required"
        };
    }

    if (!title || !description) {
        return {
            success: false,
            status: 400,
            message: "Title and description are required"
        };
    }

    if (!location.city || !location.province || !location.country) {
        return {
            success: false,
            status: 400,
            message: "City, province, and country are required"
        };
    }

    if (availability.length === 0) {
        return {
            success: false,
            status: 400,
            message: "At least one valid availability range is required"
        };
    }

    const host = await findDocumentById("users", hostId);

    if (!host) {
        return {
            success: false,
            status: 404,
            message: "Host not found"
        };
    }

    const now = new Date();
    const listingId = new ObjectId();

    const listing = {
        _id: listingId,
        frontendId: listingId.toString(),
        source: "userCreated",

        hostId: host._id,
        title,
        description,
        rules: normaliseStringArray(listingData.rules),
        amenities: normaliseStringArray(listingData.amenities),
        tags: normaliseStringArray(listingData.tags),
        images: normaliseStringArray(listingData.images),
        videos: [],

        location,
        availability,
        maxGuests: Number.isFinite(Number(listingData.maxGuests))
            ? Number(listingData.maxGuests)
            : 1,

        preferences: listingData.preferences || {},

        rating: 0,
        reviewCount: 0,
        numRatings: 0,

        createdAt: now,
        updatedAt: now
    };

    await db.collection("listings").insertOne(listing);

    return {
        success: true,
        status: 201,
        listing
    };
}

module.exports = {
    toObjectId,
    buildDocumentIdQueries,
    isValidDateString,
    isValidDateRange,
    normaliseAvailability,
    normaliseLocation,
    createListing,
    getListingsByHost,
    getListingById
};
