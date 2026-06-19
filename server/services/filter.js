const { ObjectId } = require("mongodb");
const {client, db} = require("../config/db");

// For when the user uses the search functionality 
async function filteredListings(filters) {
    const userId = filters.id;
    const defaultListings = filters['filters[default]'];
    let result = [];

    // If no filters are applied (defaultListings == true) then apply the user's guest preferences
    // If filters are applied (defaultListings == false) then apply the given filters
    if (defaultListings) {
        let userLanguages;
        let userGuestRating;
        let userGender;
        let userAge;
        let userGuestPreferences;
        await db.collection("users").findOne({
            _id: new ObjectId(userId)
        }).then((user) => {
            guestLanguages = user.languages;
            guestRating = user.userGuestRating;
            guestGender = user.gender;
            guestAge = user.age;
            userGuestPreferences = user.preferences.guest;
        });

        await db.collection("listings").aggregate([
            { $lookup:
                {
                    from: 'users',
                    localField: 'hostId',
                    foreignField: '_id',
                    as: 'host'
                }
            }
        ]).toArray().then((listings) => {
            for (let i = 0; i < listings.length; i++) {
                const listing = listings[i];
                const host = listing.host[0];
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

                    console.log(host.preferences.host)
                    const hostPreferences = host.preferences.host;
                    if ((guestAge.age < hostPreferences.ageRange[0]) || (guestAge.age > hostPreferences.ageRange[1])) {
                        continue;
                    }
                    if (hostPreferences.genderPreference != "Any") {
                        if (hostPreferences.genderPreference != host.gender) {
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
        // TODO: Apply manual filters
        const minRating = filters['filters[minRating]'];
        const gender = filters['filters[gender]'];
        const ageRange = filters['filters[ageRange]'];
        const universities = filters['filters[universities]'];
        const languages = filters['filters[languages]'];
        const minStay = filters['filters[minStay]'];
        const checkIn = filters['filters[checkIn]'];
        const checkOut = filters['filters[checkOut]'];

    }
    return result;
}

module.exports = {filteredListings};
