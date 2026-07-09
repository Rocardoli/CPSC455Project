const filter = require("./services/filter");
const listings = require("./services/listings");
const {client} = require("./config/db");
const ratingRoutes = require("./routes/ratingRoutes");
const filterRoutes = require("./routes/filterRoutes");
const users = require("./services/users");

const express = require("express");
const app = express();
const cors = require("cors");

app.use(cors());
app.use(express.json());

app.use("/api", ratingRoutes);
app.use("/api", filterRoutes);


app.get("/", function(req, res) {
      res.send("Test");
});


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

app.post('/bookings', (req, res) => {
      const { listingId, guestId, hostId, checkIn, checkOut } = req.body;

      if (!listingId || !guestId || !hostId || !checkIn || !checkOut) {
            res.status(400).json({ message: 'Missing booking request fields' });
            return;
      }

      listings.createBookingRequest(req.body).then((result) => {
            res.status(201).json(result);
      }).catch((error) => {
            console.error(error);
            res.status(500).json({ message: 'Unable to create booking request' });
      });
})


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
