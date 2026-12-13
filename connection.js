'use-strict';

// Importing dotenv and mongodb
import 'dotenv/config';
import {MongoClient, ServerApiVersion, ObjectId} from 'mongodb';

// Reading password and username from .env and encoding them into special characters
const password = encodeURIComponent(process.env.MONGO_PASSWORD);
const userName = encodeURIComponent(process.env.MONGO_USER);

// Taking server address from .env
const server = process.env.MONGO_SERVER;

// Taking password, username and server and adding it to connectionURI
const connectionURI = `mongodb+srv://${userName}:${password}@${server}/?retryWrites=true&w=majority`;

// Creating new mongo client
const client = new MongoClient(connectionURI, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: false,
        deprecationErrors: true,
    }
});

// Assigning collection name to database and connecting to mongodb
export const database = client.db("Artify");
await client.connect();

// Connected message
console.log('Connected to MongoDB');