const API_URL = "http://localhost:8080/api";


async function createReview(reviewData) {
    const response = await fetch(`${API_URL}/reviews`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(reviewData)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Could not create review");
    }

    return result;
}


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


async function updateReview(reviewId, reviewerId, rating, text) {
    const response = await fetch(`${API_URL}/reviews/${reviewId}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            reviewerId,
            rating,
            text
        })
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Could not update review");
    }

    return result;
}


export {
    createReview,
    updateReview,
    getListingReviews,
    getUserReviews
};