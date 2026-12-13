'use-strict';

// Import the express and database
import express from 'express';
import './connection.js';

// Express module function, returns an app object
const app = express();

app.get("/index.html/*", (request, response) => {
    response.sendFile("index.html", {root: "public"});
});

// Set up express to serve static files from 'public'
app.use(express.static("public"));

// testing...
app.get('/M01095133/test', async (request, response) => {
    try {
        await db.collection('test').insertOne({ time: new Date() });
        const count = await db.collection('test').countDocuments();
        response.json({ connected: true, count });
    } catch (error) {
        response.status(500).json({ connected: false, error: error.message });
    }
});

// Start app listening on port 8080
app.listen(8080);
console.log("Listening on http://localhost:8080")