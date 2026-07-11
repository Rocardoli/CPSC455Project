const express = require("express");
const filter = require("../services/filter");
const users = require("../services/users");

const router = express.Router();

router.get('/filter/filter-listings', (req, res) => {
      const filters = req.query;

      filter.filteredListings(filters).then((result) => {
            res.send({result});
      });
});

router.get('/filter/user-preferences', (req, res) => {
      const userId = req.query.id;

      users.getUserPreferences(userId).then((result) => {
            res.send(result);
      });
});


router.put('/filter/user-guest-preferences', (req, res) => {
      const userId = req.body.id;
      const guestPreferences = req.body;

      users.setUserGuestPreferences(userId, guestPreferences).then(() => {
            res.status(200).json({ message: 'Success' });
      });
});


router.put('/filter/user-host-preferences', (req, res) => {
      const userId = req.body.id;
      const hostPreferences = req.body;

      // console.log(hostPreferences)

      users.setUserHostPreferences(userId, hostPreferences).then(() => {
            res.status(200).json({ message: 'Success' });
      });
});

module.exports = router;