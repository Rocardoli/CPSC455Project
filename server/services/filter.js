const { ObjectId } = require("mongodb");
const {client, db} = require("../config/db");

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

// For when the user uses the search functionality 
async function filteredListings(filters) {
    const userId = filters.id;
    const defaultListings = filters['filters[default]'] === true || filters['filters[default]'] === "true";
    let result = [];

    let guestLanguages;
    let guestRating;
    let guestGender;
    let guestAge;
    let userGuestPreferences;
    await db.collection("users").findOne({
        _id: toObjectId(userId)
    }).then((user) => {
        if (user) {
            guestLanguages = user.languages || [];
            guestRating = user.guestRating || 5.0;
            guestGender = user.gender || "Any";
            guestAge = user.age || 20;
            userGuestPreferences = user.preferences?.guest || { genderPreference: 'Any', ageRange: [18, 35], minStayDays: 7, languages: ['English'] };
        } else {
            guestLanguages = [];
            guestRating = 5.0;
            guestGender = "Any";
            guestAge = 20;
            userGuestPreferences = { genderPreference: 'Any', ageRange: [18, 35], minStayDays: 7, languages: ['English'] };
        }
    });

    // If no filters are applied (defaultListings == true) then apply the user's guest preferences
    // If filters are applied (defaultListings == false) then apply the given filters
    if (defaultListings) {

        const users = await db.collection("users").find({}).toArray();
        await db.collection("listings").find({ frontendId: { $exists: true } }).toArray().then((listings) => {
            for (let i = 0; i < listings.length; i++) {
                const listing = listings[i];
                const host = users.find((user) => user._id.toString() === listing.hostId.toString());
                listing.host = host ? [host] : [];
                if (!host) {
                    continue;
                }
                if (listing.hostId.toString() != userId) {
                    
                    // Check User Preferences
                    if ((host.age < userGuestPreferences.ageRange[0]) || (host.age > userGuestPreferences.ageRange[1])) {
                        continue;
                    }
                    if (userGuestPreferences.genderPreference != "Any") {
                        if (userGuestPreferences.genderPreference != host.gender) {
                            continue;
                        }
                    }
                    if (!host.languages.some(item => userGuestPreferences.languages.includes(item))) {
                        continue;
                    }
                    if (host.hostRating < userGuestPreferences.minRating) {
                        continue;
                    }

                    let mostDaysAval = 0;
                    for (let i = 0; i < listing.availability.length; i++) {
                        const range = listing.availability[i];
                        mostDaysAval = Math.max(mostDaysAval, Math.round((range.end - range.start) / (1000 * 60 * 60 * 24)));
                    }
                    if (mostDaysAval < userGuestPreferences.minStayDays) {
                        continue;
                    }

                    // Check host preferences
                    const hostPreferences = host.preferences.host;
                    if ((guestAge < hostPreferences.ageRange[0]) || (guestAge > hostPreferences.ageRange[1])) {
                        continue;
                    }
                    if (hostPreferences.genderPreference != "Any") {
                        if (hostPreferences.genderPreference != guestGender) {
                            continue;
                        }
                    }
                    if (!guestLanguages.some(item => hostPreferences.languages.includes(item))) {
                        continue;
                    }
                    if (guestRating < hostPreferences.minRating) {
                        continue;
                    } else {
                        result.push(listing);
                    }
                }
            }
        })
    } else {
        const minRating = filters['filters[minRating]'];
        const genderPreference = filters['filters[gender]'];
        // const ageRange = filters['filters[ageRange]'];
        const universities = Object.keys(filters).filter((f) => f.includes("filters[universities]")).map((k) => filters[k]);
        const languages = Object.keys(filters).filter((f) => f.includes("filters[languages]")).map((k) => filters[k]);
        const minStayDays = filters['filters[minStay]'];
        const checkIn = filters['filters[checkIn]'];
        const checkOut = filters['filters[checkOut]'];

        const users = await db.collection("users").find({}).toArray();
        await db.collection("listings").find({ frontendId: { $exists: true } }).toArray().then((listings) => {
            for (let i = 0; i < listings.length; i++) {
                const listing = listings[i];
                const host = users.find((user) => user._id.toString() === listing.hostId.toString());
                listing.host = host ? [host] : [];
                if (!host) {
                    continue;
                }
                if (listing.hostId.toString() != userId) {

                    if (listing.hostId.toString() != userId) {

                        //Check filter values
                        // if ((host.age < ageRange[0]) || (host.age > ageRange[1])) {
                        //     continue;
                        // }
                        if (genderPreference != "Any") {
                            if (genderPreference != host.gender) {
                                continue;
                            }
                        }
                        if (languages.length != 0) {
                            if (!host.languages.some(item => languages.includes(item))) {
                                continue;
                            }
                        }
                        if (universities.length != 0) {
                            if (!universities.includes(host.university)) {
                                continue;
                            }
                        }
                        if (host.hostRating < minRating) {
                            continue;
                        }
                        if (checkIn != "") {
                            const checkInDate = new Date(checkIn);
                            let valid = false;
                            for (let i = 0; i < listing.availability.length; i++) {
                                const range = listing.availability[i];
                                if ((checkInDate >= range.start) && (checkInDate <= range.end)) {
                                    valid = true;
                                }
                            }
                            if (!valid) {
                                continue;
                            }
                        }
                        if (checkOut != "") {
                            const checkOutDate = new Date(checkOut);
                            let valid = false;
                            for (let i = 0; i < listing.availability.length; i++) {
                                const range = listing.availability[i];
                                if ((checkOutDate <= range.end) && (checkOutDate >= range.start)) {
                                    valid = true;
                                }
                            }
                            if (!valid) {
                                continue;
                            }
                        }

                        let mostDaysAval = 0;
                        for (let i = 0; i < listing.availability.length; i++) {
                            const range = listing.availability[i];
                            mostDaysAval = Math.max(mostDaysAval, Math.round((range.end - range.start) / (1000 * 60 * 60 * 24)));
                        }
                        if (mostDaysAval < minStayDays) {
                            continue;
                        }

                        // Check host preferences
                        const hostPreferences = host.preferences.host;
                        if ((guestAge < hostPreferences.ageRange[0]) || (guestAge > hostPreferences.ageRange[1])) {
                            continue;
                        }
                        if (hostPreferences.genderPreference != "Any") {
                            if (hostPreferences.genderPreference != guestGender) {
                                continue;
                            }
                        }
                        if (!guestLanguages.some(item => hostPreferences.languages.includes(item))) {
                            continue;
                        }
                        if (guestRating < hostPreferences.minRating) {
                            continue;
                        } else {
                            result.push(listing);
                        }
                    }
                }
            }
        })
    }
    return result;
}

module.exports = {filteredListings};
