const express = require("express");
const bookings = require("../services/bookings");

const router = express.Router();


router.post("/bookings", async function(req, res) {
    try {
        const result = await bookings.createBookingRequest(req.body || {});

        res.status(result.status).json(result);
    } catch (error) {
        console.error("Could not create booking request", error);

        res.status(500).json({
            success: false,
            message: "Could not create booking request"
        });
    }
});


router.get("/bookings", async function(req, res) {
    try {
        const userId = req.query.userId;
        const role = req.query.role;
        const status = req.query.status;

        if (!userId) {
            res.status(400).json({
                success: false,
                message: "User id is required"
            });
            return;
        }

        const result = await bookings.getBookingsForUser(
            userId,
            role,
            status
        );

        res.status(result.status).json(result);
    } catch (error) {
        console.error("Could not load bookings", error);

        res.status(500).json({
            success: false,
            message: "Could not load bookings"
        });
    }
});


router.get("/bookings/:bookingId", async function(req, res) {
    try {
        const result = await bookings.getBookingById(req.params.bookingId);

        res.status(result.status).json(result);
    } catch (error) {
        console.error("Could not load booking", error);

        res.status(500).json({
            success: false,
            message: "Could not load booking"
        });
    }
});


router.patch("/bookings/:bookingId/status", async function(req, res) {
    try {
        const actorId = req.body.actorId;
        const status = req.body.status;

        if (!actorId || !status) {
            res.status(400).json({
                success: false,
                message: "Actor id and status are required"
            });
            return;
        }

        const result = await bookings.updateBookingStatus(
            req.params.bookingId,
            actorId,
            status
        );

        res.status(result.status).json(result);
    } catch (error) {
        console.error("Could not update booking status", error);

        res.status(500).json({
            success: false,
            message: "Could not update booking status"
        });
    }
});


module.exports = router;