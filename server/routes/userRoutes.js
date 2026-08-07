const express = require("express");
const users = require("../services/users");

const router = express.Router();

router.get('/user/data', (req, res) => {
    const userId = req.query.id;

    users.getUser(userId).then((result) => {
      res.send(result);
    })
});

router.put('/user/details', (req, res) => {
  const userId = req.body.id;
  const updatedDetails = req.body;

  users.setUserDetails(userId, updatedDetails).then((result) => {
    res.status(200).send({ success: true, message: 'User details updated successfully' });
  });
});

router.put('/user/settings', (req, res) => {
  const userId = req.body.id;
  const updatedSettings = req.body;

  users.setUserSettings(userId, updatedSettings).then((result) => {
    if (result === "Current password is incorrect, changes not saved") {
      res.status(400).send({ success: false, message: 'Current password is incorrect, changes not saved' });
    } else {
      res.status(200).send({ success: true, message: 'User settings updated successfully' });
    }
  });
});

module.exports = router;
