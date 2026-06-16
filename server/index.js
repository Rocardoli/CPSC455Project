const filter = require("./services/filter");

const express = require('express');
const app = express();
const cors = require('cors');

app.use(cors());

app.listen(8080, () => {
      console.log('server listening on port 8080');
})

app.get('/', (req, res) => {
      res.send('Test');
})

app.get('/filter-listings', (req, res) => {
      filter.filteredListings().then((result) => {
            res.send(result);
      });
})
