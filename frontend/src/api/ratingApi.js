const API_URL = "http://localhost:8080/api";


async function getListingReviews(listingId) {
    const response = await fetch(`${API_URL}/listings/${listingId}/reviews`);

    if (!response.ok) {
        throw new Error("Could not load listing reviews");
    }

    return response.json();
}


async function getUserReviews(userId) {
    const response = await fetch(`${API_URL}/users/${userId}/reviews`);

    if (!response.ok) {
        throw new Error("Could not load user reviews");
    }

    return response.json();
}


async function getUserRatings(userId) {
    const response = await fetch(`${API_URL}/users/${userId}/ratings`);

    if (!response.ok) {
        throw new Error("Could not load user ratings");
    }

    return response.json();
}

async function getListingRating(listingId) {
    const response = await fetch(`${API_URL}/listings/${listingId}/ratings`);

    if (!response.ok) {
        throw new Error("Could not load listing rating");
    }

    return response.json();
}


async function updateAdminUserRating(userId, role, rating) {
    const response = await fetch(
        `${API_URL}/admin/users/${userId}/ratings`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                role,
                rating
            })
        }
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Could not update user rating");
    }

    return result;
}


async function getAdminUsers() {
    const response = await fetch(`${API_URL}/admin/users`);

    if (!response.ok) {
        throw new Error("Could not load admin users");
    }

    return response.json();
}





export {
    getListingReviews,
    getUserReviews,
    getUserRatings,
    getListingRating,
    getAdminUsers,
    updateAdminUserRating
};