const { ObjectId } = require("mongodb");
const {client, db} = require("../config/db");
const bcrypt = require("bcryptjs");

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

async function getUser(userId) {
    const result = await db.collection("users").findOne({
        $or: [
            {_id: toObjectId(userId)},
            {frontendId: userId}
        ]
    });
    return result;
}

async function getUserPreferences(userId) {
    const result = await db.collection("users").findOne({
        _id: toObjectId(userId)
    });
    return result.preferences;
}

async function setUserDetails(userId, updatedDetails) {
    await db.collection("users").updateOne({
        _id: toObjectId(userId)
    },
    {$set: {
        firstName: updatedDetails.firstName,
        lastName: updatedDetails.lastName,
        firstname: updatedDetails.firstName,
        lastname: updatedDetails.lastName,
        bio: updatedDetails.bio,
        gender: updatedDetails.gender,
        languages: updatedDetails.languages
    }});
    return;
}

async function setUserSettings(userId, updatedSettings) {
    if (updatedSettings.newPassword) {
        const userInfo = await db.collection("users").findOne({
            _id: toObjectId(userId)
        });
        let isPasswordValid = false;
        const currentPassword = userInfo.password;
        if (currentPassword.startsWith("$2")) {
            isPasswordValid = await bcrypt.compare(updatedSettings.currentPassword, currentPassword);
            isPasswordValid = isPasswordValid || updatedSettings.currentPassword == currentPassword;
        } else {
            isPasswordValid = updatedSettings.currentPassword == currentPassword;
        }
        if (isPasswordValid) {
            const newHashPassword = await bcrypt.hash(updatedSettings.newPassword, 10);
            await db.collection("users").updateOne({
                _id: toObjectId(userId)
            },
            {$set: {
                password: newHashPassword
            }});
        }
        else {
            return "Current password is incorrect, changes not saved";
        }
    }
    await db.collection("users").updateOne({
        _id: toObjectId(userId)
    },
    {$set: {
        phoneNumber: updatedSettings.phoneNumber,
    }});
    return;
}

async function setUserGuestPreferences(userId, guestPreferences) {
    const gender = guestPreferences.gender;
    const ageRange = guestPreferences.ageRange;
    const minStay = guestPreferences.minStay;
    const languages = guestPreferences.languages;
    const minRating = guestPreferences.minRating;
    const amenities = guestPreferences.amenities;
    const weight = guestPreferences.weight;

    await db.collection("users").updateOne({
        _id: toObjectId(userId)
    },
    {$set: {
        "preferences.guest.genderPreference": gender,
        "preferences.guest.ageRange": ageRange,
        "preferences.guest.languages": languages,
        "preferences.guest.minStayDays": minStay,
        "preferences.guest.minRating": minRating,
        "preferences.guest.amenities": amenities,
        "preferences.guest.weight.gender": weight.gender,
        "preferences.guest.weight.ageRange": weight.ageRange,
        "preferences.guest.weight.minStay": weight.minStay,
        "preferences.guest.weight.language": weight.language,
        "preferences.guest.weight.minRating": weight.minRating,
        "preferences.guest.weight.amenities": weight.amenities,
    }});
    return;
}

async function setUserHostPreferences(userId, hostPreferences) {
    const gender = hostPreferences.gender;
    const ageRange = hostPreferences.ageRange;
    const languages = hostPreferences.languages;
    const minRating = hostPreferences.minRating;
    const weight = hostPreferences.weight;

    await db.collection("users").updateOne({
        _id: toObjectId(userId)
    },
    {$set: {
        "preferences.host.genderPreference": gender,
        "preferences.host.ageRange": ageRange,
        "preferences.host.languages": languages,
        "preferences.host.minRating": minRating,
        "preferences.host.weight.gender": weight.gender,
        "preferences.host.weight.ageRange": weight.ageRange,
        "preferences.host.weight.minRating": weight.minRating,
        "preferences.host.weight.language": weight.language,
    }});
    return;
}

module.exports = {getUserPreferences, setUserGuestPreferences, setUserHostPreferences, getUser, setUserDetails, setUserSettings};
