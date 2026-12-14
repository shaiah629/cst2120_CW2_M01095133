'use-strict';

// ==== Imports ====
import express from 'express';
import {database} from './connection.js';
import bcrypt from 'bcrypt';
import fileUpload from 'express-fileupload';
import { v4 as uuidv4 }  from 'uuid';

const app = express(); // Express module function
app.use(fileUpload()); // For file upload
app.use(express.json()); // For register + login

// Serve static files from 'public'
app.use(express.static("public"));

// ==== Register ====
// Checking whether field details are invalid or pre-existing
app.post("/M01095133/register", async (request, response) => {
    const {name, email, username, password} = request.body;
    if (!name || !email || !username || !password || password.length < 8)
        return response.json({success: false, error: 'Invalid details'});
    
    // Database collection
    const users = database.collection("Users");
    const existing = await users.findOne({
        $or: [{username: String(username)}, {email: String(email)}]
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
app.post("/M01095133/login", async (request, response) => {
    const {username, password} = request.body;
    const user = await database.collection("Users").findOne({username: String(username)});
    
    if (!user || !await bcrypt.compare(String(password), user.password))
        return response.json({success: false, error: "Incorrect username or password"});
    
    response.json({success: true, username: user.username});
});

// ==== Suggested Users ====
app.get("/M01095133/suggested-users", async (request, response) => {
    const users = await database.collection('Users')
    .find({}, {projection: {_id: 0, username: 1, name: 1}})
    .limit(6)
    .toArray();
    response.json(users);
});

// ==== Post ====
app.post("/M01095133/post", async (request, response) => {
    const username = request.body?.username;
    const text = (request.body?.text || "").trim();
    const image = request.files?.myFile;

    if (!username || (!text && !image))
        return response.json({success: false, error: "Write something or attach an image first!"});
    if (image && !image.mimetype.startsWith("image/"))
        return response.json({success: false, error: "Images only"});

    try {
        let imagePath = "";
        if (image) {
            const fileName = uuidv4() + "-" + image.name;
            await image.mv("./public/Uploads/" + fileName);
            imagePath = "/Uploads/" + fileName;
        }
        await database.collection('Posts')
            .insertOne({username, text, imagePath, createdAt: new Date()});
            response.json({success: true});
    }   catch (error) {
        console.error(error);
        response.json({success: false, error: "Could not save post"});
    }
});

// ==== Get Posts ====
app.get('/M01095133/posts', async (request, response) => {
    const posts = await database.collection('Posts')
        .find({}, { projection: { _id: 0 } })
        .sort({ createdAt: -1 }) // Newest posts first
        .toArray();
    response.json(posts);
});

// ==== Pages ====
app.get('/M01095133/*', (request, response) => {
    response.sendFile('index.html', { root: 'public' });
});

// ==== Start Server ====
app.listen(8080);
console.log('Listening on http://localhost:8080');