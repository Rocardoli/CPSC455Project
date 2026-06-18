const { MongoClient, ServerApiVersion } = require('mongodb');

const dotenv = require('dotenv');

dotenv.config({ path: "../.env" });

const uri = `mongodb+srv://firehouse:${process.env.MONGODB_PASSWORD}@aws-couchme.vfymkjj.mongodb.net/?appName=aws-couchme`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

const db = client.db("couchme");

module.exports = {client, db};
