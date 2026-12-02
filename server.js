'use-strict';

// Import the express module
import express from 'express';

// Express module function, returns an app object
const app = express();

app.get("/index.html/*", (request, response) => {
    response.sendFile("index.html", {root: "public"});
});

// Set up express to serve static files from 'public'
app.use(express.static("public"));

// Start app listening on port 8080
app.listen(8080);
console.log("Listening on http://localhost:8080")