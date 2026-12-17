'use-strict';

// Imports
import express from 'express';
import { ObjectId } from 'mongodb';
import {database} from './connection.js';
import bcrypt from 'bcrypt';
import fileUpload from 'express-fileupload';
import { v4 as uuidv4 }  from 'uuid';
import { generateArtPrompt } from './ai-integration.js';

const app = express(); // Express module function
app.use(fileUpload()); // For file upload
app.use(express.json()); // For register + login

// Serve static files from 'public'
app.use(express.static("public"));

// Register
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

// Login
app.post("/M01095133/login", async (request, response) => {
    const {username, password} = request.body;
    const user = await database.collection("Users").findOne({username: String(username)});
    
    if (!user || !await bcrypt.compare(String(password), user.password))
        return response.json({success: false, error: "Incorrect username or password"});
    
    response.json({success: true, username: user.username});
});

// Search users
app.get("/M01095133/search-users", async (request, response) => {
    try {
        // Reads ?q= as part of the address which is the user input
        const query = String(request.query.q || "").trim();
        // If search is empty, return empty list
        if (!query)
            return response.json([]);

        // Database collection "Users" 
        const users = await database.collection("Users")
            // Keeps documents that match condition
            .find({username: {$regex: query, $options: "i"}},
                  {projection: {_id: 0, username: 1, name: 1}})
                  // Return 10 matches 
            .limit(10)
            .toArray();
        // Sends list back to page as JSON
        response.json(users);
    } catch (error) {
        console.error(error);
        response.json([]);
    }
});

// Search posts
app.get("/M01095133/search-posts", async (request, response) => {
    try {
        const query = String(request.query.q || "").trim();
        if (!query)
            return response.json([]);

        // Typing special characters won't break the search
        const safeQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        // Database collection
        const posts = await database.collection("Posts")
            .find({text: {$regex: safeQuery, $options: "i"}})
            // Sort by newest in descending order
            .sort({createdAt: -1})
            .limit(10)
            .toArray();
        response.json(posts);
    }
    catch (error) {
        console.error(error);
        response.json([]);
    }
});

// Suggested users
app.get("/M01095133/suggested-users", async (request, response) => {
    const users = await database.collection('Users')
    .find({}, {projection: {_id: 0, username: 1, name: 1}})
    .limit(6)
    .toArray();
    response.json(users);
});

// Post
app.post("/M01095133/post", async (request, response) => {
    const username = request.body?.username;
    const text = (request.body?.text || "").trim();
    const image = request.files?.myFile;

    // No text or image gives error message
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
            .insertOne({username, text, imagePath, likes: [], comments: [], createdAt: new Date()});
            response.json({success: true});
    }   catch (error) {
        console.error(error);
        response.json({success: false, error: "Could not save post"});
    }
});

// Get posts
app.get('/M01095133/posts', async (request, response) => {
    const posts = await database.collection('Posts')
        .find()
        .sort({ createdAt: -1 }) // Newest posts first
        .toArray();
    response.json(posts);
});

// Like / unlike
app.post("/M01095133/like", async (request, response) => {
    // Pulls post id and username 
    const {postId} = request.body;
    const username = String(request.body.username || "");
    // If username or post is invalid, return error message
    if (!username || !ObjectId.isValid(postId))
        return response.json({success: false, error: "Invalid request"});

    // Taking database collection and post id
    const posts = database.collection("Posts");
    const id = new ObjectId(postId);
    // Looking for post id, if not found return error message
    const post = await posts.findOne({_id: id});
    if (!post)
        return response.json({success: false, error: "Post not found"});

    // Already liked list, checks for username
    const alreadyLiked = (post.likes || []).includes(username);
    await posts.updateOne({_id: id},
        alreadyLiked ? {$pull: {likes: username}}
                     : {$addToSet: {likes: username}});
                    
    // Notify post owner
    if (!alreadyLiked && post.username !== username) {
        await database.collection("Notifications").insertOne({
            to: post.username, from: username, type: 'like', createdAt: new Date()
        });
    }
    response.json({success: true});
});

// Comment
app.post("/M01095133/comment", async (request, response) => {
    // Pulls post id and username
    const {postId} = request.body;
    const username = String(request.body.username || "");
    const text = String(request.body.text || "").trim();
    // If username, text, post id is not valid, return error messsage
    if (!username || !text || !ObjectId.isValid(postId))
        return response.json({success: false, error: "Write a comment first!"});

    // Database collection
    const posts = database.collection("Posts");
    const id = new ObjectId(postId);
    const post = await posts.findOne({_id: id});
    if (!post)
        return response.json({success: false, error: "Post not found"});
    
    await posts.updateOne({_id: id},
        {$push: {comments: {username, text, createdAt: new Date()}}});

    if (post.username !== username) {
        await database.collection("Notifications").insertOne({
            to: post.username, from: username, type: "comment", createdAt: new Date()
        });
    }
    response.json({success: true});
});

// Get notifications
app.get("/M01095133/get-notifications", async (request, response) => {
    // reads ?username= part of the address
    // String() makes it text, no username displays with an empty string
    const username = String(request.query.username || "");
    if(!username)
        return response.json([]);

    // Steps in notification collection
    const notifications = await database.collection("Notifications")
        // Keeps only notifications addressed to user
        .find({to: username}, {projection: {_id: 0}})
        // Diplay newest first, sorted in descending order
        .sort({createdAt: -1})
        // Return maximum of 20 
        .limit(20)
        // Turns result to a normal list
        .toArray();
    response.json(notifications);
})

// Toggle follow
app.post('/M01095133/toggle-follow', async (request, response) => {
    try {
        // Reads followers and following
        const follower = String(request.body.follower || '');
        const following = String(request.body.following || '');
        // Request is rejected if either is missing or the same person
        if (!follower || !following || follower === following)
            return response.json({ success: false, error: 'Invalid request' });

        // Looks for a document where a follower already follows this person
        const follows = database.collection('Follows');
        const existing = await follows.findOne({ follower, following });

        if (existing) {
            // Already following: delete document to unfollow
            await follows.deleteOne({ follower, following }); // Unfollow
        } else {
            // Not following: insert new document to follow
            // Creates notification for the user being followed
            await follows.insertOne({ follower, following, createdAt: new Date() }); // Follow
            await database.collection('Notifications').insertOne({
                to: following, from: follower, type: 'follow', createdAt: new Date()
            });
        }
        response.json({ success: true });
    } catch (error) {
        console.error(error);
        response.json({ success: false, error: 'Could not update follow' });
    }
});

// User following
app.get('/M01095133/my-following', async (request, response) => {
    try {
        // Looks at who the user follows
        const username = String(request.query.username || '');
        // FInds every follow document where a user is a follower
        const follows = await database.collection('Follows')
            .find({ follower: username })
            .toArray();
        // Turn each document into its following value using map
        response.json(follows.map(follow => follow.following));
    } catch (error) {
        console.error(error);
        response.json([]);
    }
});

// Follower / following counts
app.get('/M01095133/follow-stats', async (request, response) => {
    const username = String(request.query.username || '');
    const follows = database.collection('Follows');
    response.json({
        followers: await follows.countDocuments({following: username}),
        following: await follows.countDocuments({follower: username})
    });
});

// Daily art prompt
app.get("/M01095133/daily-prompt", async (request, response) => {
    try {
        const today = new Date().toISOString().slice(0, 10);
        const prompts = database.collection("Prompts");

        // If already generated, send the saved prompt
        const saved = await prompts.findOne({date: today});
        if (saved)
            return response.json({prompt: saved.prompt});

        // Otherwise, ask AI once then save it
        const prompt = await generateArtPrompt();
        await prompts.insertOne({date: today, prompt, createdAt: new Date()});
        response.json({prompt});
    }
    catch (error) {
        console.error(error);
        response.json({prompt: "No prompt available right now. Check again later!"});
    }
});

// Pages
app.get('/M01095133/*', (request, response) => {
    response.sendFile('index.html', { root: 'public' });
});

// Start server
app.listen(8080);
console.log('Listening on http://localhost:8080');