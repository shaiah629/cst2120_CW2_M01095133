'use-strict';

// ==== Imports ====
import express from 'express';
import './connection.js';
import bcrypt from 'bcrypt'; // install
import fileUpload from 'express-fileupload'; // install

const app = express(); // Express module function
app.use(fileUpload()); // For file upload
app.use(express.json()); // For register + login

app.get("/index.html/*", (request, response) => {
    response.sendFile("index.html", {root: "public"});
});
// Serve static files from 'public'
app.use(express.static("public"));

// ==== Register ====
// Checking whether field details are invalid or pre-existing
app.post("/M01095133/Register", async (request, response) => {
    const {name, email, username, password} = request.body;
    if (!name || !email || !username || !password || password.length < 8)
        return response.json({success: false, error: 'Invalid details'});

    // Database collection
    const users = database.collection('Users');
    const existing = await users.findOne({
        $or: [{Username: String(username)}, {email: String(email)}]
    });

    // If existing, process fails + error message
    if (existing)
        return response.json({success: false, error: "Username or email already exists"});

    // Hashes password + inserts registration details to collection
    const hash = await bcrypt.hash(String(password), 10);
    await users.insertOne({name, email, username, password: hash});
    response.json({success: true});
});

// ==== Login ====
app.post("/M01095133/Login", async (request, response) => {
    const {username, password} = request.body;
    const user = await database.collection("Users").findOne({username: String(username)});

    if (!user || !await bcrypt.compare(String(password), user.password))
        return response.json({Success: false, error: "Inccorect username or password"});

    response.json({success: true, username: user.username});
});

// ==== Post ====


app.listen(8080); // Start app listening on port 8080
console.log("Listening on http://localhost:8080")