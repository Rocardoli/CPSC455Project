const filter = require("./services/filter");
const users = require("./services/users");

const express = require('express');
const app = express();
const cors = require('cors');

app.use(cors());
app.use(express.json());

app.listen(8080, () => {
      console.log('server listening on port 8080');
})

app.get('/', (req, res) => {
      res.send('Test');
})

app.get('/filter/filter-listings', (req, res) => {
      const filters = req.query;

      filter.filteredListings(filters).then((result) => {
            res.send({result});
      });
})

app.get('/users/preferences', (req, res) => {
      const userId = req.query.id;

      users.getUserPreferences(userId).then((result) => {
            res.send(result);
      });
})

app.put('/users/guest-preferences', (req, res) => {
      const userId = req.body.id;
      const guestPreferences = req.body;

      users.setUserGuestPreferences(userId, guestPreferences).then(() => {
            res.status(200).json({ message: 'Success' });
      });
})

app.put('/users/host-preferences', (req, res) => {
      const userId = req.body.id;
      const hostPreferences = req.body;

      users.setUserHostPreferences(userId, hostPreferences).then(() => {
            res.status(200).json({ message: 'Success' });
      });
})
