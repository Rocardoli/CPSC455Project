import axios from "axios";


const API_URL = "http://localhost:8080/api/bookings";


async function createBooking(bookingData) {
    const response = await axios.post(API_URL, bookingData);

    return response.data;
}


async function getBookings(userId, role, status) {
    const response = await axios.get(API_URL, {
        params: {
            userId,
            role,
            status,
        },
    });

    return response.data;
}


async function getBookingById(bookingId) {
    const response = await axios.get(`${API_URL}/${bookingId}`);

    return response.data;
}


async function updateBookingStatus(bookingId, actorId, status) {
    const response = await axios.patch(
        `${API_URL}/${bookingId}/status`,
        {
            actorId,
            status,
        }
    );

    return response.data;
}


export {
    createBooking,
    getBookings,
    getBookingById,
    updateBookingStatus,
};