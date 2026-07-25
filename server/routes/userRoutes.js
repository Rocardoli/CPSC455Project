const express = require("express");
const users = require("../services/users");

const router = express.Router();

router.get('/user/data', (req, res) => {
      const userId = req.query.id;

      users.getUser(userId).then((result) => {
        res.send(result);
      })
});

module.exports = router;
