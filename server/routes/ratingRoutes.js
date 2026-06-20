const express = require("express");
const rating = require("../services/rating");

const router = express.Router();

router.post("/reviews", async function(req, res) {
    try {
        const result = await rating.createReview(req.body);

        res.status(result.status).send(result);
    } catch (error) {
        res.status(500).send({
            success: false,
            message: "Could not create review"
        });
    }
});

router.get("/users/:userId/reviews", async function(req, res) {
    try {
        const reviews = await rating.getReviewsForUser(req.params.userId);

        res.send(reviews);
    } catch (error) {
        res.status(500).send({
            message: "Could not load user reviews"
        });
    }
});

router.get("/listings/:listingId/reviews", async function(req, res) {
    try {
        const reviews = await rating.getReviewsForListing(req.params.listingId);

        res.send(reviews);
    } catch (error) {
        res.status(500).send({
            message: "Could not load listing reviews"
        });
    }
});


router.get("/users/:userId/ratings", async function(req, res) {
    try {
        const userRatings = await rating.getUserRatings(req.params.userId);

        if (!userRatings) {
            res.status(404).send({
                message: "User not found"
            });
            return;
        }

        res.send(userRatings);
    } catch (error) {
        res.status(500).send({
            message: "Could not load user ratings"
        });
    }
});

router.get("/listings/:listingId/ratings", async function(req, res) {
    try {
        const listingRating = await rating.getListingRating(req.params.listingId);

        if (!listingRating) {
            res.status(404).send({
                message: "Listing not found"
            });
            return;
        }

        res.send(listingRating);
    } catch (error) {
        res.status(500).send({
            message: "Could not load listing rating"
        });
    }
});


router.patch("/admin/users/:userId/ratings", async function(req, res) {
    try {
        const result = await rating.updateAdminBaseRating(
            req.params.userId,
            req.body.role,
            req.body.rating
        );

        res.status(result.status).send(result);
    } catch (error) {
        res.status(500).send({
            success: false,
            message: "Could not update user rating"
        });
    }
});


router.get("/admin/users", async function(req, res) {
    try {
        const users = await rating.getAdminUsers();

        res.send(users);
    } catch (error) {
        res.status(500).send({
            message: "Could not load admin users"
        });
    }
});



module.exports = router;