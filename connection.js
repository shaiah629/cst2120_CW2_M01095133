import 'dotenv/config';
import {MongoClient, ServerApiVersion, ObjectId} from 'mongodb';

const password = encodeURIComponent(process.env.MONGO_PASSWORD);
const userName = encodeURIComponent(process.env.MONGO_USER);
const server = `mongodb+srv://${userName}:${password}@${server}/?retryWrites=true&w=majority`;

const client = new MongoClient(connectionURI, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: false,
        deprecationErrors: true,
    }
});

export const database = client.db("Artify");