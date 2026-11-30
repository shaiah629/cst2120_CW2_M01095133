'use-strict';

//Import the express module
import express from 'express';

//The express module is a function. When it is executed it returns an app object
const app = express();

//Set up express to serve static files from the directory called 'public'
app.use(express.static('public'));

//Start the app listening on port 8080
app.listen(8080);
console.log("Listening on http://localhost:8080")