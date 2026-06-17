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

app.get('/filter/filter-listings', (req, res) => {
      const filters = req.query.filters;

      filter.filteredListings(filters).then((result) => {
            res.send(result);
      });
})
