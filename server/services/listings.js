const { ObjectId } = require("mongodb");
const { db } = require("../config/db");

function toObjectId(id) {
    if (!id || !ObjectId.isValid(id)) {
        return null;
    }
    return new ObjectId(id);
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

async function createBookingRequest(bookingRequest) {
    const listingObjectId = toObjectId(bookingRequest.listingId);
    const guestObjectId = toObjectId(bookingRequest.guestId);
    const hostObjectId = toObjectId(bookingRequest.hostId);

    const booking = {
        listingId: listingObjectId || bookingRequest.listingId,
        guestId: guestObjectId || bookingRequest.guestId,
        hostId: hostObjectId || bookingRequest.hostId,
        checkIn: bookingRequest.checkIn,
        checkOut: bookingRequest.checkOut,
        message: bookingRequest.message || "",
        status: "pending",
        createdAt: new Date(),
    };

    const result = await db.collection("bookings").insertOne(booking);
    return {
        ...booking,
        _id: result.insertedId,
    };
}

module.exports = { getListingById, createBookingRequest };
