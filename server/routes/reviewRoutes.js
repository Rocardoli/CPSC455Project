const express = require("express");
const reviews = require("../services/reviews");

const router = express.Router();


router.post("/reviews", async function(req, res) {
    try {
        const result = await reviews.createReview(req.body || {});

        res.status(result.status).send(result);
    } catch (error) {
        console.error("Could not create review", error);

        res.status(500).send({
            success: false,
            message: "Could not create review"
        });
    }
});


router.get("/users/:userId/reviews", async function(req, res) {
    try {
        const result = await reviews.getReviewsForUser(req.params.userId);

        res.send(result);
    } catch (error) {
        console.error("Could not load user reviews", error);

        res.status(500).send({
            message: "Could not load user reviews"
        });
    }
});


router.get("/listings/:listingId/reviews", async function(req, res) {
    try {
        const result = await reviews.getReviewsForListing(req.params.listingId);

        res.send(result);
    } catch (error) {
        console.error("Could not load listing reviews", error);

        res.status(500).send({
            message: "Could not load listing reviews"
        });
    }
});


router.patch("/reviews/:reviewId", async function(req, res) {
    try {
        const result = await reviews.updateReview(
            req.params.reviewId,
            req.body || {}
        );

        res.status(result.status).send(result);
    } catch (error) {
        console.error("Could not update review", error);

        res.status(500).send({
            success: false,
            message: "Could not update review"
        });
    }
});

module.exports = router;