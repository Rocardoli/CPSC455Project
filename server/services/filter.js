const { ObjectId } = require("mongodb");
const {client, db} = require("../config/db");
const { Weight } = require('../config/options');


function calculateAge(dateOfBirth) {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);

    let age = today.getFullYear() - birthDate.getFullYear();
    
    const monthDifference = today.getMonth() - birthDate.getMonth();

    if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }

    return age;
}

function checkHostPreferences(host, guestAge, guestLanguages, guestRating, guestGender) {
    // Check host preferences
    const hostPreferences = host.preferences.host;
    if (((guestAge < hostPreferences.ageRange[0]) || (guestAge > hostPreferences.ageRange[1])) &&
        (hostPreferences.weight.ageRange == Weight.REQUIRED)) {
        return false;
    }
    if ((hostPreferences.genderPreference != "Any")) {
        if ((hostPreferences.genderPreference != guestGender) &&
            (hostPreferences.weight.gender == Weight.REQUIRED)) {
            return false;
        }
    }
    if ((!guestLanguages.some(item => hostPreferences.languages.includes(item))) && 
        (hostPreferences.languages.length != 0) &&
        (hostPreferences.weight.language == Weight.REQUIRED)) {
        return false;
    }
    if ((guestRating < hostPreferences.minRating) &&
        (hostPreferences.weight.minRating == Weight.REQUIRED)) {
        return false;
    } else {
        return true;
    }
    return false;
}


function checkUserPreferences(host, listing, userGuestPreferences) {
    // Check User Preferences
    let filterScore = 0;
    const hostAge = calculateAge(host.dateOfBirth);
    if ((hostAge < userGuestPreferences.ageRange[0]) || (hostAge > userGuestPreferences.ageRange[1])) {
        if (userGuestPreferences.weight.ageRange == Weight.REQUIRED) {
            return {
                valid: false,
                score: 0
            };
        }
    } else {
        if (userGuestPreferences.weight.ageRange == Weight.PREFERRED) {
            filterScore++;
        }
    }
    if (userGuestPreferences.amenities.length != 0) {
        if (typeof userGuestPreferences.amenities == "string") {
            userGuestPreferences.amenities = [userGuestPreferences.amenities];
        }
        if (!userGuestPreferences.amenities.every(item => listing.amenities.includes(item))) {
            if (userGuestPreferences.weight.amenities == Weight.REQUIRED) {
                return {
                    valid: false,
                    score: filterScore
                };
            }
        } else {
            if (userGuestPreferences.weight.amenities == Weight.PREFERRED) {
                filterScore++;
            }
        }
    }
    if (userGuestPreferences.genderPreference != "Any") {
        if (userGuestPreferences.genderPreference != host.gender) {
            if (userGuestPreferences.weight.gender == Weight.REQUIRED) {
                return {
                    valid: false,
                    score: 0
                };
            }
        } else {
            if (userGuestPreferences.weight.gender == Weight.PREFERRED) {
                filterScore++;
            }
        }
    }
    if ((!host.languages.some(item => userGuestPreferences.languages.includes(item))) && 
        (userGuestPreferences.languages.length != 0)) {
        if (userGuestPreferences.weight.language == Weight.REQUIRED) {
            return {
                valid: false,
                score: 0
            };
        }
    } else {
        if (userGuestPreferences.weight.language == Weight.PREFERRED) {
            filterScore++;
        }
    }
    if (host.hostRating < userGuestPreferences.minRating) {
        if (userGuestPreferences.weight.minRating == Weight.REQUIRED) {
            return {
                valid: false,
                score: 0
            };
        }
    } else {
        if (userGuestPreferences.weight.minRating == Weight.PREFERRED) {
            filterScore++;
        }
    }

    let mostDaysAval = 0;
    for (let i = 0; i < listing.availability.length; i++) {
        const range = listing.availability[i];
        mostDaysAval = Math.max(mostDaysAval, Math.round((range.end - range.start) / (1000 * 60 * 60 * 24)));
    }
    if (mostDaysAval < userGuestPreferences.minStayDays) {
        if (userGuestPreferences.weight.minStayDays == Weight.REQUIRED) {
            return {
                valid: false,
                score: 0
            };
        }
    } else {
        if (userGuestPreferences.weight.minStayDays == Weight.PREFERRED) {
            filterScore++;
        }
    }
    return {
        valid: true,
        score: filterScore
    };
}


function checkFilter(host, listing, genderPreference, languages, universities, minRating, checkIn, checkOut, minStayDays, ageRange, amenities) {
    let filterScore = 0;
    // console.log(host);
    const hostAge = calculateAge(host.dateOfBirth);
    if ((hostAge < ageRange.value[0]) || (hostAge > ageRange.value[1])) {
        if (ageRange.weight == Weight.REQUIRED) {
            return {
                valid: false,
                score: filterScore
            };
        }
    } else {
        if ((hostAge >= ageRange.value[0]) || (hostAge <= ageRange.value[1])) {
            filterScore++;
        }
    }
    if (amenities.value?.length > 0) {
        if (typeof amenities.value == "string") {
            amenities.value = [amenities.value];
        }
        if (!amenities.value.every(item => listing.amenities.includes(item))) {
            if (amenities.weight == Weight.REQUIRED) {
                return {
                    valid: false,
                    score: filterScore
                };
            }
        } else {
            if (amenities.weight == Weight.PREFERRED) {
                filterScore++;
            }
        }
    }
    if (genderPreference.value != "Any") {
        if (genderPreference.value != host.gender) {
            if (genderPreference.weight == Weight.REQUIRED) {
                return {
                    valid: false,
                    score: filterScore
                };
            }
        } else {
            if (genderPreference.weight == Weight.PREFERRED) {
                filterScore++;
            }
        }
    }
    if (languages.value?.length > 0) {
        if (!host.languages.some(item => languages.value.includes(item))) {
            if (languages.weight == Weight.REQUIRED) {
                return {
                    valid: false,
                    score: filterScore
                };
            }
        } else {
            if (languages.weight == Weight.PREFERRED) {
                filterScore++;
            }
        }
    }
    if (universities.value?.length > 0) {
        if (!universities.value.includes(host.university)) {
            if (universities.weight == Weight.REQUIRED) {
                return {
                    valid: false,
                    score: filterScore
                };
            }
        } else {
            if (universities.weight == Weight.PREFERRED) {
                filterScore++;
            }
        }
    }
    if (host.hostRating < minRating.value) {
        if (minRating.weight == Weight.REQUIRED) {
            return {
                valid: false,
                score: filterScore
            };
        }
    } else {
        if (minRating.weight == Weight.PREFERRED) {
            filterScore++;
        }
    }
    if (checkIn.value != "") {
        const checkInDate = new Date(checkIn.value);
        let valid = false;
        for (let i = 0; i < listing.availability.length; i++) {
            const range = listing.availability[i];
            if ((checkInDate >= range.start) && (checkInDate <= range.end)) {
                valid = true;
            }
        }
        if (!valid) {
            if (checkIn.weight == Weight.REQUIRED) {
                return {
                    valid: false,
                    score: filterScore
                };
            }
        } else {
            if (checkIn.weight == Weight.PREFERRED) {
                filterScore++;
            }
        }
    }
    if (checkOut.value != "") {
        const checkOutDate = new Date(checkOut.value);
        let valid = false;
        for (let i = 0; i < listing.availability.length; i++) {
            const range = listing.availability[i];
            if ((checkOutDate <= range.end) && (checkOutDate >= range.start)) {
                valid = true;
            }
        }
        if (!valid) {
            if (checkOut.weight == Weight.REQUIRED) {
                return {
                    valid: false,
                    score: filterScore
                };
            }
        } else {
            if (checkOut.weight == Weight.PREFERRED) {
                filterScore++;
            }
        }
    }

    let mostDaysAval = 0;
    for (let i = 0; i < listing.availability.length; i++) {
        const range = listing.availability[i];
        mostDaysAval = Math.max(mostDaysAval, Math.round((range.end - range.start) / (1000 * 60 * 60 * 24)));
    }
    if (mostDaysAval < minStayDays.value) {
        return {
            valid: false,
            score: filterScore
        };
    }
    return {
        valid: true,
        score: filterScore
    };
}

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

function canStillBook(availability) {
    const today = new Date();
    for (let i = 0; i < availability.length; i++) {
        const range = availability[i];
        if (today <= range.end) {
            return true;
        }
    }
    return false;
}

// For when the user uses the search functionality 
async function filteredListings(filters) {
    // console.log(filters);
    const userId = filters.id;
    const defaultListings = filters.default === true || filters.default === "true";
    const userPrefereces = filters.userPreferences === true || filters.userPreferences === "true";
    let result = [];

    let guestLanguages;
    let guestRating;
    let guestGender;
    let guestAge;
    let userGuestPreferences;

    // If no user ID provided (unauthenticated), return all listings without preference filtering
    if (!userId || userId === '') {
        const allUsers = await db.collection("users").find({}).toArray();
        const listings = await db.collection("listings").find({ frontendId: { $exists: true } }).toArray();
        for (const listing of listings) {
            const host = allUsers.find((u) => u._id.toString() === listing.hostId.toString());
            listing.host = host ? [host] : [];
            if (host) {
                result.push({ "listing": listing, "score": 0 });
            }
        }
        const sortedResult = result.sort((a, b) => b.score - a.score).map((r) => r.listing).filter((listing) => canStillBook(listing.availability));
        return sortedResult;
    }

    await db.collection("users").findOne({
        _id: toObjectId(userId)
    }).then((user) => {
        guestLanguages = user.languages;
        guestRating = user.guestRating;
        guestGender = user.gender;
        guestAge = user.dateOfBirth ? calculateAge(user.dateOfBirth) : null;
        userGuestPreferences = user.preferences.guest;
    });

    if (!userPrefereces && defaultListings) {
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
                    meetsHostPref = checkHostPreferences(host, guestAge, guestLanguages, guestRating, guestGender);
                    if (meetsHostPref) {
                        result.push({ "listing": listing, "score": 0});
                    }
                }
            }
        })
    } else if (userPrefereces && !defaultListings) {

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
                    userPrefResult = checkUserPreferences(host, listing, userGuestPreferences);
                    if (!userPrefResult.valid) {
                        continue;
                    }

                    // Check host preferences
                    meetsHostPref = checkHostPreferences(host, guestAge, guestLanguages, guestRating, guestGender);
                    if (meetsHostPref) {
                        result.push({ "listing": listing, "score": userPrefResult.score});
                    }
                }
            }
        })
    } else {
        const minRating = {
            value: filters.minRating,
            weight: filters.minRatingWeight
        }
        const genderPreference = {
            value: filters.gender,
            weight: filters.genderWeight
        }
        // const ageRange = filters['filters[ageRange]'];
        const universities = {
            value: filters['universities[]'],
            weight: filters.universityWeight
        }
        const languages = {
            value: filters['languages[]'],
            weight: filters.languageWeight
        }
        const minStayDays = {
            value: filters.minStay,
            weight: filters.minStayWeight
        }
        const checkIn = {
            value: filters.checkIn,
            weight: filters.checkInWeight
        }
        const checkOut = {
            value: filters.checkOut,
            weight: filters.checkOutWeight
        }
        const ageRange = {
            value: filters["ageRange[]"],
            weight: filters.ageRangeWeight
        }
        const amenities = {
            value: filters["amenities[]"],
            weight: filters.amenitiesWeight
        }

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

                    //Check filter values
                    let filterResult = checkFilter(host, listing, genderPreference, languages, universities, minRating, checkIn, checkOut, minStayDays, ageRange, amenities);
                    if (!filterResult.valid) {
                        continue;
                    }

                    // Check host preferences
                    let meetsHostPref = checkHostPreferences(host, guestAge, guestLanguages, guestRating, guestGender);
                    if (meetsHostPref) {
                        result.push({ "listing": listing, "score": filterResult.score});
                    }
                }
            }
        })
    }
    const sortedResult = result.sort((a, b) => b.score - a.score).map((r) => r.listing).filter((listing) => canStillBook(listing.availability));
    return sortedResult;
}

module.exports = {filteredListings, checkHostPreferences, checkUserPreferences};
