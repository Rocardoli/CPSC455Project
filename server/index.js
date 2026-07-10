const filter = require("./services/filter");
const listings = require("./services/listings");
const {client} = require("./config/db");
const ratingRoutes = require("./routes/ratingRoutes");
const users = require("./services/users");
const bookingRoutes = require("./routes/bookingRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const authRoutes = require("./routes/authRoutes");

const express = require("express");
const app = express();
const cors = require("cors");



app.use(cors());
app.use(express.json());

app.use("/api", ratingRoutes);
app.use("/api", bookingRoutes);
app.use("/api", reviewRoutes);
app.use("/api", authRoutes);


app.get("/", function(req, res) {
      res.send("Test");
});


app.get('/filter/filter-listings', (req, res) => {
      const filters = req.query;

      filter.filteredListings(filters).then((result) => {
            res.send({result});
      });
});

app.get('/api/listings', (req, res) => {
      listings.getListingsByHost(req.query.hostId).then((result) => {
            res.status(result.status).json(result);
      }).catch((error) => {
            console.error("Could not load host listings", error);
            res.status(500).json({
                  success: false,
                  message: 'Unable to load host listings'
            });
      });
})


app.get('/listings/:id', (req, res) => {
      listings.getListingById(req.params.id).then((result) => {
            if (!result) {
                  res.status(404).json({ message: 'Listing not found' });
                  return;
            }
            res.send(result);
      }).catch((error) => {
            console.error(error);
            res.status(500).json({ message: 'Unable to load listing' });
      });
})

app.post('/api/listings', (req, res) => {
      listings.createListing(req.body || {}).then((result) => {
            res.status(result.status).json(result);
      }).catch((error) => {
            console.error("Could not create listing", error);
            res.status(500).json({
                  success: false,
                  message: 'Unable to create listing'
            });
      });
})



app.get('/users/preferences', (req, res) => {
      const userId = req.query.id;

      users.getUserPreferences(userId).then((result) => {
            res.send(result);
      });
});


app.put('/users/guest-preferences', (req, res) => {
      const userId = req.body.id;
      const guestPreferences = req.body;

      users.setUserGuestPreferences(userId, guestPreferences).then(() => {
            res.status(200).json({ message: 'Success' });
      });
});


app.put('/users/host-preferences', (req, res) => {
      const userId = req.body.id;
      const hostPreferences = req.body;

      users.setUserHostPreferences(userId, hostPreferences).then(() => {
            res.status(200).json({ message: 'Success' });
      });
});


async function startServer() {
      try {
            await client.connect();

            app.listen(8080, function() {
                  console.log("server listening on port 8080");
            });
      } catch (error) {
            console.error("Could not connect to MongoDB", error);
      }
}


startServer();
