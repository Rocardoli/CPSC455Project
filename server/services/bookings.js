const { ObjectId } = require("mongodb");
const { db } = require("../config/db");
const { Weight } = require('../config/options');


const BOOKING_STATUSES = [
    "pending",
    "approved",
    "denied",
    "cancelled",
    "completed"
];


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


function idsMatch(firstId, secondId) {
    if (!firstId || !secondId) {
        return false;
    }

    return firstId.toString() === secondId.toString();
}


function normaliseDateValue(value) {
    if (value instanceof Date && !Number.isNaN(value.getTime())) {
        return value.toISOString().slice(0, 10);
    }

    if (typeof value === "string") {
        return value.slice(0, 10);
    }

    return null;
}


function isValidDateString(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const parsedDate = new Date(`${value}T00:00:00.000Z`);

    return !Number.isNaN(parsedDate.getTime()) &&
        parsedDate.toISOString().slice(0, 10) === value;
}


function isValidDateRange(checkIn, checkOut) {
    return isValidDateString(checkIn) &&
        isValidDateString(checkOut) &&
        checkIn < checkOut;
}


function datesOverlap(firstCheckIn, firstCheckOut, secondCheckIn, secondCheckOut) {
    return firstCheckIn < secondCheckOut && secondCheckIn < firstCheckOut;
}


function getBookingDates(booking) {
    return {
        checkIn: normaliseDateValue(booking.checkIn || booking.startDate),
        checkOut: normaliseDateValue(booking.checkOut || booking.endDate)
    };
}

function getTodayDateString() {
    const today = new Date();

    return [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");
}


function canCompleteBooking(booking) {
    const bookingDates = getBookingDates(booking);

    if (
        !bookingDates.checkOut ||
        !isValidDateString(bookingDates.checkOut)
    ) {
        return false;
    }

    return getTodayDateString() >= bookingDates.checkOut;
}

function isWithinListingAvailability(checkIn, checkOut, availability) {
    if (!Array.isArray(availability) || availability.length === 0) {
        return false;
    }

    return availability.some(function(period) {
        const availableStart = normaliseDateValue(period.start);
        const availableEnd = normaliseDateValue(period.end);

        if (!isValidDateRange(availableStart, availableEnd)) {
            return false;
        }

        return checkIn >= availableStart && checkOut <= availableEnd;
    });
}


function canChangeBookingStatus(currentStatus, newStatus, actorRole) {
    if (currentStatus === "pending") {
        if (actorRole === "host") {
            return newStatus === "approved" || newStatus === "denied";
        }

        if (actorRole === "guest") {
            return newStatus === "cancelled";
        }
    }

    if (currentStatus === "approved") {
        if (actorRole === "host") {
            return newStatus === "completed" || newStatus === "cancelled";
        }

        if (actorRole === "guest") {
            return newStatus === "cancelled";
        }
    }

    return false;
}


async function findDocumentById(collectionName, id) {
    const objectId = toObjectId(id);
    const queries = [];

    if (objectId) {
        queries.push({ _id: objectId });
    }

    if (typeof id === "string") {
        queries.push({ frontendId: id });
        queries.push({ id: id });
    }

    if (queries.length === 0) {
        return null;
    }

    return db.collection(collectionName).findOne({
        $or: queries
    });
}


function getActorRole(booking, actorId) {
    if (idsMatch(booking.hostId, actorId)) {
        return "host";
    }

    if (idsMatch(booking.guestId, actorId)) {
        return "guest";
    }

    return null;
}


async function createBookingRequest(bookingRequest) {
    const listingId = bookingRequest.listingId;
    const guestId = bookingRequest.guestId;
    const checkIn = normaliseDateValue(bookingRequest.checkIn);
    const checkOut = normaliseDateValue(bookingRequest.checkOut);

    const message = typeof bookingRequest.message === "string"
        ? bookingRequest.message.trim()
        : "";

    if (!listingId || !guestId || !checkIn || !checkOut) {
        return {
            success: false,
            status: 400,
            message: "Listing, guest, check-in, and check-out are required"
        };
    }

    if (!isValidDateRange(checkIn, checkOut)) {
        return {
            success: false,
            status: 400,
            message: "Check-out must be after a valid check-in date"
        };
    }

    const listing = await findDocumentById("listings", listingId);

    if (!listing) {
        return {
            success: false,
            status: 404,
            message: "Listing not found"
        };
    }

    const guest = await findDocumentById("users", guestId);

    if (!guest) {
        return {
            success: false,
            status: 404,
            message: "Guest not found"
        };
    }

    if (!listing.hostId) {
        return {
            success: false,
            status: 400,
            message: "Listing has no host"
        };
    }

    if (idsMatch(listing.hostId, guest._id)) {
        return {
            success: false,
            status: 400,
            message: "Guests cannot request their own listing"
        };
    }

    if (!isWithinListingAvailability(checkIn, checkOut, listing.availability)) {
        return {
            success: false,
            status: 400,
            message: "Requested dates are not available for this listing"
        };
    }

    const existingRequests = await db.collection("bookings")
        .find({
            listingId: listing._id,
            guestId: guest._id,
            status: { $in: ["pending", "approved"] }
        })
        .toArray();

    const hasDuplicateRequest = existingRequests.some(function(existingBooking) {
        const existingDates = getBookingDates(existingBooking);

        return existingDates.checkIn &&
            existingDates.checkOut &&
            datesOverlap(
                checkIn,
                checkOut,
                existingDates.checkIn,
                existingDates.checkOut
            );
    });

    if (hasDuplicateRequest) {
        return {
            success: false,
            status: 409,
            message: "You already have an active request for these dates"
        };
    }

    const booking = {
        listingId: listing._id,
        guestId: guest._id,
        hostId: listing.hostId,

        checkIn,
        checkOut,
        message,

        status: "pending",

        createdAt: new Date(),
        updatedAt: new Date()
    };

    const result = await db.collection("bookings").insertOne(booking);

    return {
        success: true,
        status: 201,
        booking: {
            _id: result.insertedId,
            ...booking
        }
    };
}


async function getBookingsForUser(userId, role, status) {
    const user = await findDocumentById("users", userId);

    if (!user) {
        return {
            success: false,
            status: 404,
            message: "User not found"
        };
    }

    if (role && role !== "guest" && role !== "host") {
        return {
            success: false,
            status: 400,
            message: "Role must be guest or host"
        };
    }

    if (status && !BOOKING_STATUSES.includes(status)) {
        return {
            success: false,
            status: 400,
            message: "Invalid booking status"
        };
    }

    let bookingQuery;

    if (role === "guest") {
        bookingQuery = { guestId: user._id };
    } else if (role === "host") {
        bookingQuery = { hostId: user._id };
    } else {
        bookingQuery = {
            $or: [
                { guestId: user._id },
                { hostId: user._id }
            ]
        };
    }

    if (status) {
        bookingQuery.status = status;
    }

    const bookings = await db.collection("bookings")
        .find(bookingQuery)
        .sort({ createdAt: -1 })
        .toArray();

    const enrichedBookings = await enrichBookings(bookings);

    return {
        success: true,
        status: 200,
        bookings: enrichedBookings
    };
}


async function getBookingById(bookingId) {
    const booking = await findDocumentById("bookings", bookingId);

    if (!booking) {
        return {
            success: false,
            status: 404,
            message: "Booking not found"
        };
    }

    const enrichedBookings = await enrichBookings([booking]);

    return {
        success: true,
        status: 200,
        booking: enrichedBookings[0]
    };
}


async function updateBookingStatus(bookingId, actorId, newStatus) {
    const booking = await findDocumentById("bookings", bookingId);

    if (!booking) {
        return {
            success: false,
            status: 404,
            message: "Booking not found"
        };
    }

    const actor = await findDocumentById("users", actorId);

    if (!actor) {
        return {
            success: false,
            status: 404,
            message: "User not found"
        };
    }

    const requestedStatus = typeof newStatus === "string"
        ? newStatus.toLowerCase()
        : "";

    if (!BOOKING_STATUSES.includes(requestedStatus)) {
        return {
            success: false,
            status: 400,
            message: "Invalid booking status"
        };
    }

    const actorRole = getActorRole(booking, actor._id);

    if (!actorRole) {
        return {
            success: false,
            status: 403,
            message: "You are not connected to this booking"
        };
    }

    if (!canChangeBookingStatus(booking.status, requestedStatus, actorRole)) {
        return {
            success: false,
            status: 400,
            message: "This status change is not allowed for this booking"
        };
    }

    if (
        requestedStatus === "completed" &&
        !canCompleteBooking(booking)
    ) {
        return {
            success: false,
            status: 400,
            message: "Booking cannot be marked completed before the check-out date"
        };
    }


    if (requestedStatus === "approved") {
        const otherBookings = await db.collection("bookings")
            .find({
                listingId: booking.listingId,
                _id: { $ne: booking._id },
                status: "approved"
            })
            .toArray();

        const requestedDates = getBookingDates(booking);

        const hasConflict = otherBookings.some(function(otherBooking) {
            const otherDates = getBookingDates(otherBooking);

            return requestedDates.checkIn &&
                requestedDates.checkOut &&
                otherDates.checkIn &&
                otherDates.checkOut &&
                datesOverlap(
                    requestedDates.checkIn,
                    requestedDates.checkOut,
                    otherDates.checkIn,
                    otherDates.checkOut
                );
        });

        if (hasConflict) {
            return {
                success: false,
                status: 409,
                message: "This listing already has an approved booking for these dates"
            };
        }
    }

    const updatedAt = new Date();

    await db.collection("bookings").updateOne(
        { _id: booking._id },
        {
            $set: {
                status: requestedStatus,
                updatedAt
            }
        }
    );

    return {
        success: true,
        status: 200,
        booking: {
            ...booking,
            status: requestedStatus,
            updatedAt
        }
    };
}

function checkPreferences(guest, hostPreferences) {
    let result = [];
    if (!guest || !hostPreferences || !hostPreferences.weight) {
        return result;
    }

    const guestFirstName = guest.firstName || guest.firstname || '';
    const guestLastName = guest.lastName || guest.lastname || '';
    const guestName = `${guestFirstName} ${guestLastName}`.trim() || guest.name || 'Guest';

    const guestAge = guest.dateOfBirth ? (new Date().getFullYear() - new Date(guest.dateOfBirth).getFullYear()) : (guest.age || 20);
    const ageRange = hostPreferences.ageRange || [18, 40];

    if ((guestAge < ageRange[0]) || (guestAge > ageRange[1])) {
        if (hostPreferences.weight.ageRange == Weight.REQUIRED) {
            result.push({
                weight: Weight.REQUIRED,
                message: `${guestName} does not meet your required age range preference.`
            });
        } else if (hostPreferences.weight.ageRange == Weight.PREFERRED) {
            result.push({
                weight: Weight.PREFERRED,
                message: `${guestName} does not meet your preferred age range.`
            });
        }
    }

    if (hostPreferences.genderPreference && hostPreferences.genderPreference !== "Any") {
        if (hostPreferences.genderPreference !== guest.gender) {
            if (hostPreferences.weight.gender == Weight.REQUIRED) {
                result.push({
                    weight: Weight.REQUIRED,
                    message: `${guestName} does not meet your required gender preference.`
                });
            } else if (hostPreferences.weight.gender == Weight.PREFERRED) {
                result.push({
                    weight: Weight.PREFERRED,
                    message: `${guestName} does not meet your preferred gender.`
                });
            }
        }
    }

    const guestLangs = Array.isArray(guest.languages) ? guest.languages : [];
    const hostLangs = Array.isArray(hostPreferences.languages) ? hostPreferences.languages : [];
    if (hostLangs.length > 0 && !guestLangs.some(item => hostLangs.includes(item))) {
        if (hostPreferences.weight.language == Weight.REQUIRED) {
            result.push({
                weight: Weight.REQUIRED,
                message: `${guestName} does not meet your required language preference.`
            });
        } else if (hostPreferences.weight.language == Weight.PREFERRED) {
            result.push({
                weight: Weight.PREFERRED,
                message: `${guestName} does not meet your preferred language.`
            });
        }
    }

    const guestRating = guest.guestRating !== undefined ? guest.guestRating : (guest.rating || 5.0);
    if (hostPreferences.minRating && guestRating < hostPreferences.minRating) {
        if (hostPreferences.weight.minRating == Weight.REQUIRED) {
            result.push({
                weight: Weight.REQUIRED,
                message: `${guestName} does not meet your required guest rating preference.`
            });
        } else if (hostPreferences.weight.minRating == Weight.PREFERRED) {
            result.push({
                weight: Weight.PREFERRED,
                message: `${guestName} does not meet your preferred guest rating.`
            });
        }
    } 
    return result;
}


async function enrichBookings(bookings) {
    if (bookings.length === 0) {
        return [];
    }

    const listingIds = bookings
        .map(function(booking) {
            return booking.listingId;
        })
        .filter(Boolean);

    const userIds = bookings
        .flatMap(function(booking) {
            return [booking.guestId, booking.hostId];
        })
        .filter(Boolean);

    const listings = await db.collection("listings")
        .find({ _id: { $in: listingIds } })
        .project({
            title: 1,
            images: 1,
            location: 1,
            frontendId: 1
        })
        .toArray();

    const users = await db.collection("users")
        .find({ _id: { $in: userIds } })
        .project({
            firstName: 1,
            lastName: 1,
            firstname: 1,
            lastname: 1,
            profilePicture: 1,
            guestRating: 1,
            hostRating: 1,
            university: 1,
            age: 1,
            languages: 1,
            gender: 1,
            preferences: 1,

            instagram: 1,
            facebook: 1,
            linkedin: 1,
            whatsapp: 1,
            phoneNumber: 1,
            email: 1
        })
        .toArray();

    const listingsById = new Map(listings.map(function(listing) {
        return [listing._id.toString(), listing];
    }));

    const usersById = new Map(users.map(function(user) {
        return [user._id.toString(), user];
    }));

    return bookings.map(function(booking) {
        const bookingDates = getBookingDates(booking);

        const listing = listingsById.get(booking.listingId?.toString()) || null;
        const guest = usersById.get(booking.guestId?.toString()) || null;
        const host = usersById.get(booking.hostId?.toString()) || null;

        return {
            ...booking,

            checkIn: bookingDates.checkIn,
            checkOut: bookingDates.checkOut,

            listing,
            guest: formatBookingUser(guest, "guest"),
            host: formatBookingUser(host, "host"),
            unmetPreferences: checkPreferences(guest, host.preferences.host)
        };
    });
}


function formatBookingUser(user, role) {
    if (!user) {
        return null;
    }

    const firstName = user.firstName || user.firstname || "";
    const lastName = user.lastName || user.lastname || "";

    return {
        _id: user._id,
        name: `${firstName} ${lastName}`.trim(),
        profilePicture: user.profilePicture || "",
        university: user.university || "",
        rating: role === "guest" ? user.guestRating : user.hostRating,

        instagram: user.instagram || "",
        facebook: user.facebook || "",
        linkedin: user.linkedin || "",
        whatsapp: user.whatsapp || "",
        phoneNumber: user.phoneNumber || "",
        email: user.email || ""
    };
}


module.exports = {
    BOOKING_STATUSES,
    toObjectId,
    idsMatch,
    normaliseDateValue,
    isValidDateString,
    isValidDateRange,
    datesOverlap,
    getBookingDates,
    canCompleteBooking,
    isWithinListingAvailability,
    canChangeBookingStatus,
    createBookingRequest,
    getBookingsForUser,
    getBookingById,
    updateBookingStatus
};