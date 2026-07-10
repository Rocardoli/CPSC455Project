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

async function getListingById(listingId) {
    const objectId = toObjectId(listingId);
    const listingQuery = objectId
        ? { _id: objectId }
        : { $or: [{ id: listingId }, { frontendId: listingId }] };

    const listing = await db.collection("listings").findOne(listingQuery);
    if (!listing) {
        return null;
    }

    let host = null;
    if (listing.hostId) {
        const hostObjectId = toObjectId(listing.hostId.toString());
        const hostQuery = hostObjectId ? { _id: hostObjectId } : { id: listing.hostId };
        host = await db.collection("users").findOne(hostQuery);
    }

    const reviewListingIds = [
        listing._id,
        listing._id?.toString(),
        listing.id,
        listing.frontendId,
    ].filter(Boolean);

    const reviews = reviewListingIds.length
        ? await db.collection("reviews")
            .find({ $or: reviewListingIds.map((id) => ({ listingId: id })) })
            .toArray()
        : [];

    return {
        listing,
        host,
        reviews,
    };
}


module.exports = { getListingById };
