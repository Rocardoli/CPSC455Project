const filter = require("./services/filter");
const {client} = require("./config/db");
const ratingRoutes = require("./routes/ratingRoutes");

const express = require("express");
const app = express();
const cors = require("cors");


app.use(cors());
app.use(express.json());

app.use("/api", ratingRoutes);


app.get("/", function(req, res) {
      res.send("Test");
});

app.get("/filter-listings", function(req, res) {
      filter.filteredListings().then(function(result) {
            res.send(result);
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