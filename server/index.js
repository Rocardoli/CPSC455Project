const filter = require("./services/filter");
const listings = require("./services/listings");
const {client} = require("./config/db");
const ratingRoutes = require("./routes/ratingRoutes");
const filterRoutes = require("./routes/filterRoutes");
const users = require("./services/users");
const bookingRoutes = require("./routes/bookingRoutes");
const reviewRoutes = require("./routes/reviewRoutes");

const express = require("express");
const app = express();
const cors = require("cors");

app.use(cors());
app.use(express.json());

app.use("/api", ratingRoutes);
app.use("/api", filterRoutes);
app.use("/api", bookingRoutes);
app.use("/api", reviewRoutes);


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
