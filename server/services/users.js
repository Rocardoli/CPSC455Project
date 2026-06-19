const { ObjectId } = require("mongodb");
const {client, db} = require("../config/db");

async function getUserPreferences(userId) {
    const result = await db.collection("users").findOne({
        _id: new ObjectId(userId)
    });
    return result.preferences;
}

async function setUserGuestPreferences(userId, guestPreferences) {
    const gender = guestPreferences.gender;
    const ageRange = guestPreferences.ageRange;
    const minStay = guestPreferences.minStay;
    const languages = guestPreferences.languages;
    const minRating = guestPreferences.minRating;

    await db.collection("users").updateOne({
        _id: new ObjectId(userId)
    },
    {$set: {
        "preferences.guest.genderPreference": gender,
        "preferences.guest.ageRange": ageRange,
        "preferences.guest.languages": languages,
        "preferences.guest.minStayDays": minStay,
        "preferences.guest.minRating": minRating
    }});
    return;
}

async function setUserHostPreferences(userId, hostPreferences) {
    const gender = hostPreferences.gender;
    const ageRange = hostPreferences.ageRange;
    const languages = hostPreferences.languages;
    const minRating = hostPreferences.minRating;

    await db.collection("users").updateOne({
        _id: new ObjectId(userId)
    },
    {$set: {
        "preferences.host.genderPreference": gender,
        "preferences.host.ageRange": ageRange,
        "preferences.host.languages": languages,
        "preferences.host.minRating": minRating
    }});
    return;
}

module.exports = {getUserPreferences, setUserGuestPreferences, setUserHostPreferences}
