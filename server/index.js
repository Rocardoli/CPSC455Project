const filter = require("./services/filter");
const listings = require("./services/listings");
const {client} = require("./config/db");
const ratingRoutes = require("./routes/ratingRoutes");
const filterRoutes = require("./routes/filterRoutes");
const users = require("./services/users");
const bookingRoutes = require("./routes/bookingRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const authRoutes = require("./routes/authRoutes");
const reportRoutes = require("./routes/reportRoutes");
const userRoutes = require("./routes/userRoutes");

const express = require("express");
const app = express();
const cors = require("cors");

app.use(cors());
app.use(express.json());

app.use("/api", ratingRoutes);
app.use("/api", filterRoutes);
app.use("/api", bookingRoutes);
app.use("/api", reviewRoutes);
app.use("/api", authRoutes);
app.use("/api", reportRoutes);
app.use("/api", userRoutes);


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
