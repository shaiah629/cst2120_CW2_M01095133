'use-strict';

// Check login function
window.onload = checkLogin;
function checkLogin() {
    const registerLink = document.getElementById("RegisterLink");
    const loginLink = document.getElementById("LoginLink");

    if (sessionStorage.loggedInUsr) {
        registerLink.textContent = "Profile";
        registerLink.href = "/M01095133/Profile";

        loginLink.textContent = "Log-out";
        loginLink.onclick = function() {
            sessionStorage.removeItem("loggedInUsr");
        };
    }
}

// Show page function
function showPage() {
    const id = location.pathname.split("/")[2] || "Home"; // Default page is home 
    document.querySelectorAll(".Page").forEach(page => {
        page.classList.toggle("Active", page.id === id);
    });
}
// Runs showpage()
showPage();

function profileLink(username, className) {
    const link = document.createElement("a");
    link.href = "/M01095133/Profile/" + encodeURIComponent(username);
    link.textContent = "@" + username;
    link.className = className || "ProfileLink";
    return link;
}

// Whose profile is being viewed
const profileUser = location.pathname.split("/")[3]
    ? decodeURIComponent(location.pathname.split("/")[3])
    : sessionStorage.loggedInUsr;

// Process register function
function processRegister() {
    const nameRegister = document.getElementById("NameRegister");
    const emailRegister = document.getElementById("EmailRegister");
    const usernameRegister = document.getElementById("UsernameRegister");
    const passwordRegister = document.getElementById("PasswordRegister");
    
    // Extract data from input
    const name = nameRegister.value;
    const email = emailRegister.value;
    const username = usernameRegister.value;
    const passwordR = passwordRegister.value;
    
    let nameError = document.getElementById("NameError");
    let emailError = document.getElementById("EmailError");
    let usernameErrorRegister = document.getElementById("UsernameErrorRegister");
    let passwordErrorRegister = document.getElementById("PasswordErrorRegister");

    // Holds error messages
    nameError.textContent = ""; // .textContent changes the text inside html
    emailError.textContent = "";
    usernameErrorRegister.textContent = "";
    passwordErrorRegister.textContent = "";
    
    // Field regex
    const nameRegex = /^[a-zA-Z\s]{2,50}$/;
    const usernameRegex = /^[0-9a-zA-Z_]{6,16}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Register validation
    let valid = true;
    if (name === "") {
        nameError.innerHTML = "Name cannot be empty.";
        valid = false;
    }
    else if (!nameRegex.test(name)) {
        nameError.innerHTML = "Invalid name.";
        valid = false;
    }
    if (username === "") {
        usernameErrorRegister.innerHTML = "Username cannot be empty.";
        valid = false;
    }
    else if (!usernameRegex.test(username)) {
        usernameErrorRegister.innerHTML = "Invalid username.";
        valid = false;
    }
    if (email === "") {
        emailError.innerHTML = "Email cannot be empty.";
        valid = false;
    }
    else if (!emailRegex.test(email)) {
        emailError.innerHTML = "Invalid email."
        valid = false;
    }
    if (passwordR === "") {
        passwordErrorRegister.innerHTML = "Password cannot be empty.";
        valid = false;
    }
    else if (passwordR.length < 8) {
        passwordErrorRegister.innerHTML = "Password must be at least 8 characters long.";
        valid = false;
    }
    else if (!/[A-Z]/.test(passwordR)) {
        passwordErrorRegister.innerHTML = "Password must contain at least one uppercase letter.";
        valid = false;
    }
    else if (!/[a-z]/.test(passwordR)) {
        passwordErrorRegister.innerHTML = "Password must contain at least one lowercase letter.";
        valid = false;
    }
    else if (!/\d/.test(passwordR)) {
        passwordErrorRegister.innerHTML = "Password must contain at least one number.";
        valid = false;
    }
    else if (!/[!@#$%^&*]/.test(passwordR)) {
        passwordErrorRegister.innerHTML = "Password must contain at least one special character.";
        valid = false;
    }
    if (!valid) {
        return;
    }
    storeUser();
}

// Store user function
async function storeUser() {
    // Sends registration details to server and waits for an answer
    const response = await fetch("/M01095133/register", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            name: document.getElementById("NameRegister").value,
            email: document.getElementById("EmailRegister").value,
            username: document.getElementById("UsernameRegister").value,
            password: document.getElementById("PasswordRegister").value
        })
    });
    const result = await response.json();
    document.getElementById("ResultRegister").textContent =
    result.success ? "Success! Redirecting to Login..." : result.error;
    // Redirect to login in 2 seconds when registration is successful
    if (result.success)
        setTimeout(() => location.href = "/M01095133/Login", 2000);
}

// Process login function
async function processLogin() {
    // Sends login datails to server and waits for an answer
    const response = await fetch("/M01095133/login", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            username: document.getElementById("UsernameLogin").value,
            password: document.getElementById("PasswordLogin").value
        })
    });
    const result = await response.json();
    // Redirect to home page if login is successful
    if (result.success) {
        sessionStorage.loggedInUsr = result.username;
        location.href = "/M01095133/Home";
    } 
    else {
        document.getElementById("PasswordErrorLogin").textContent = result.error;
    }
}

// Search bar
// Takes "SeachBar" and stores it in searchBar
const searchBar = document.getElementById("SearchBar");

// Tells browser to run the function inside every time a key is passed
searchBar.addEventListener("keydown", async (event) => {
    // If not "Enter", stops function
    if (event.key !== "Enter") return;
    event.preventDefault(); // Stops the form reloading the page

    const results = document.getElementById("SearchResults");
    const query = searchBar.value.trim();
    // If box is empty, clears old results and stops
    results.innerHTML = "";
    if (!query) return;

    // Sends seach text to search-users route and waits for response
    const [userResponse, postResponse] = await Promise.all([
        fetch("/M01095133/search-users?q=" + encodeURIComponent(query)),
        fetch("/M01095133/search-posts?q=" + encodeURIComponent(query))
    ]);
    const users = await userResponse.json();
    const posts = await postResponse.json();

    // If server finds no posts or users, display results.textContent
    if (users.length === 0 && posts.length === 0) {
        results.textContent = "No results found";
        return;
    }

    if (users.length > 0) {
        const heading = document.createElement("p");
        heading.className = "SearchHeading";
        heading.textContent = "Users";
        results.append(heading);

        // Loops over each matching user, creates p item and adds to results box
        users.forEach(user => {
            const item = document.createElement("p");
            item.append(profileLink(user.username));
            results.append(item);
        });
    }

    if (posts.length > 0) {
        // Creates p item with class name "SearchHeading"
        const heading = document.createElement("p");
        heading.className = "SearchHeading";
        heading.textContent = "Posts";
        results.append(heading);

        // Creates p item with class name "SearchPost"
        const view = document.createElement("p");
        view.className = "SearchPost";
        view.textContent = posts.length + " matching post(s)";
        view.style.cursor = "pointer";
        view.onclick = () => {
            history.pushState(null, "", "/M01095133/Home");
            showPage();
            document.querySelector("#Home .PageTitle").textContent = 'Results for "' + query + '"';
            showPosts(document.getElementById("HomePosts"), posts);
            results.innerHTML = "";
        };
        results.append(view);
    }
});


// Load suggested users function
async function loadSuggestedUsers() {
    const me = sessionStorage.loggedInUsr;
    // Asks server for the list of users (username and name)
    const response = await fetch("/M01095133/suggested-users");
    const users = await response.json();

    // followingList starts emtpy
    let followingList = [];
    // If user is logged in, asks the server who the user follows
    if (me) {
        const res = await fetch("/M01095133/my-following?username=" + encodeURIComponent(me));
        followingList = await res.json();
    }

    // Finds every suggested list on the page and loops over
    // Each list is cleared first to avoid duplicates
    document.querySelectorAll(".SuggestedList").forEach(list => {
        list.innerHTML = "";
        users
            // Filter removes the logged in user from suggested list
            .filter(user => user.username !== me)
            // Keeps the first 5 users on the list
            .slice(0, 3)
            // Runs code below for each user
            .forEach(user => {
                // Creates list item with class name "SuggestedItem"
                const item = document.createElement("li");
                item.className = "SuggestedItem";

                // Creates span item, puts username inside of it
                const name = document.createElement("span");
                item.append(profileLink(user.username));

                // Only logged in users gets follow button, when logged out only usernames are displayed
                if (me) {
                    // Creates a button item with class name button
                    const button = document.createElement("button");
                    button.type = "button";
                    button.className = "FollowButton";
                    // Checks if user is in following list
                    const isFollowing = followingList.includes(user.username);

                    // "✓" already following, tooltip says "Unfollow"
                    // "+"" not yet following, tooltip says "Follow"
                    button.textContent = isFollowing ? "✓" : "+";
                    button.title = isFollowing ? "Unfollow" : "Follow";   // tooltip on hover
                    button.classList.toggle("Following", isFollowing);

                    // Follow button onclick
                    button.onclick = async () => {
                        // Sends a POST to route
                        const response = await fetch("/M01095133/toggle-follow", {
                            method: "POST",
                            headers: {"Content-Type": "application/json"},
                            body: JSON.stringify({follower: me, following: user.username})
                        });
                        const result = await response.json();

                        // If not success, it stops
                        if (!result.success) return;

                        loadSuggestedUsers();
                        loadFollowStats();
                    };
                    item.append(button);
                }
                list.append(item);
            });
    });
}
loadSuggestedUsers();

// Load follow stats function
async function loadFollowStats() {
    const stats = document.getElementById("ProfileStats");
    if (!profileUser) return;

    const response = await fetch("/M01095133/follow-stats?username="
        + encodeURIComponent(profileUser));
    const result = await response.json();
    stats.textContent = result.followers + " followers · " + result.following + " following";
}
loadFollowStats();

// Load profile follow button 
async function loadProfileFollowButton() {
    const button = document.getElementById("ProfileFollowButton");
    const me = sessionStorage.loggedInUsr;

    // Hide it if logged out or viewing your own profile
    if (!me || !profileUser || profileUser === me) {
        button.style.display = "none";
        return;
    }
    button.style.display = "inline-block";

    const response = await fetch("/M01095133/my-following?username=" + encodeURIComponent(me));
    const followingList = await response.json();
    const isFollowing = followingList.includes(profileUser);

    // "✓" already following, tooltip says "Unfollow"
    // "+"" not yet following, tooltip says "Follow"
    button.textContent = isFollowing ? "Following" : "Follow";
    button.title = isFollowing ? "Unfollow" : "Follow";
    button.classList.toggle("Following", isFollowing);

    button.onclick = async () => {
        await fetch("/M01095133/toggle-follow", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({follower: me, following: profileUser})
        });
        loadProfileFollowButton();
        loadFollowStats();
        loadSuggestedUsers();
    };
}
loadProfileFollowButton();

// Display username in profile
document.getElementById("ProfileUsername").textContent =
    profileUser ? "@" + profileUser : "Please log in to see your profile";

// Open and close post popup
const postPopup = document.getElementById("PostPopup");
document.querySelectorAll(".Button").forEach(button => {
    button.onclick = () => postPopup.style.display = "flex";
});
function closePopup() {
    postPopup.style.display = "none";
}

// Comment popup function
let commentPostId = null; // Remembers which post the comment is for
function openCommentPopup(postId) {
    commentPostId = postId;
    document.getElementById("CommentPopup").style.display = "flex";
}

// Close comment popup function 
function closeCommentPopup() {
    document.getElementById("CommentPopup").style.display = "none";
    document.getElementById("CommentText").value = "";
    document.getElementById("CommentMessage").textContent = "";
}

// Submit comment function
async function submitComment() {
    console.log("Box value:", document.getElementById("CommentText").value);
    const message = document.getElementById("CommentMessage");
    const text = document.getElementById("CommentText").value.trim();
    if (!text) {
        message.textContent = "Write something first!";
        return;
    }

    const response = await fetch("/M01095133/comment", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({postId: commentPostId, text: text, username: sessionStorage.loggedInUsr})
    });
    const result = await response.json();
    console.log(result);

    if (result.success) {
        closeCommentPopup();
        loadPosts();  
    }
    else {
        message.textContent = result.error;
    }
}

// Show posts function
function showPosts(container, posts) {
    container.innerHTML = "";

    if (posts.length === 0) {
        container.textContent = "No posts yet";
        return;
    }

    // Post layout
    posts.forEach(post => {
        const card = document.createElement("div");
        card.className = "Post";

        const name = document.createElement("p");
        name.className = "PostUsername";
        name.append(profileLink(post.username));

        const text = document.createElement("p");
        text.className = "PostText";
        text.textContent = post.text;

        card.append(name, text);

        if (post.imagePath) {
            const image = document.createElement("img");
            image.className = "PostImage";
            image.src = post.imagePath;
            card.append(image);
        }

        // Post interactions
        // Likes
        const likes = Array.isArray(post.likes) ? post.likes : [];
        const liked = likes.includes(sessionStorage.loggedInUsr);

        const likeButton = document.createElement("img");
        likeButton.className = "LikeButton";
        likeButton.alt = "Like";
        likeButton.src = liked
            ? "/Assets/Images/LikedPostButton.svg"
            : "/Assets/Images/LikePostButton.svg";

        // Like on click
        likeButton.onclick = async () => {
            if (!sessionStorage.loggedInUsr) return;

            await fetch("/M01095133/like", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({postId: post._id, username: sessionStorage.loggedInUsr})
            });
            loadPosts();
        };
        // Like Count
        const likeCount = document.createElement("span");
        likeCount.textContent = likes.length;

        // Comments
        const commentButton = document.createElement("img");
        commentButton.className = "CommentButton";
        commentButton.alt = "Comment";
        commentButton.src = "/Assets/Images/CommentButton.svg";

        // Comment onclick
        commentButton.onclick = () => {
            if (!sessionStorage.loggedInUsr) return;
            openCommentPopup(post._id);
        };

        // Comment count
        // Creates span item
        const commentCount = document.createElement("span");
        commentCount.textContent = (post.comments || []).length;

        // Creates div item with class name "PostFooter"
        const footer = document.createElement("div");
        footer.className = "PostFooter";
        footer.append(likeButton, likeCount, commentButton, commentCount);
        card.append(footer);

        // Creates div item with class name "CommentList"
        const commentList = document.createElement("div");
        commentList.className = "CommentList";

        // Turns each comment into text under the post
        // Loops over post comments with comment as the current one
        (post.comments || []).forEach(comment => {
            // Creates p item with class name "CommentLine"
            const line = document.createElement("p");
            line.className = "CommentLine";

            // Handles old comments
            if (typeof comment === "string") {
                line.textContent = comment;
            }
            // Handles new comments and are saved as objects
            else {
                const author = profileLink(comment.username, "CommentUsername");
                line.append(author, ": " + comment.text);            
            }
            commentList.append(line);
        });
        card.append(commentList);
        container.append(card);
    });
}

// Load posts function
async function loadPosts() {
    const response = await fetch("/M01095133/posts");
    const posts = await response.json();

    // calling showPosts() function in "HomePosts" and "ProfilePosts"
    showPosts(document.getElementById("HomePosts"), posts);
    showPosts(document.getElementById("ProfilePosts"),
        // Posts in user profile should belong to logged in user
        posts.filter(post => post.username === profileUser)
)};
loadPosts(); // Calling loadPosts()

// Create post function
async function createPost() {
    const message = document.getElementById("PostMessage");
    // If not logged in, display message.textContent
    if (!sessionStorage.loggedInUsr) {
        message.textContent = "Please log in to post";
        return;
    }

    // Create empty package
    const formData = new FormData();
    // Add logged in username under "username"
    formData.append("username", sessionStorage.loggedInUsr);
    // Takes what the user typed in textarea and adds it under "text"
    formData.append("text", document.getElementById("PostText").value);
    // Looks at file input, and takes the first one
    const image = document.getElementById("PostImage").files[0];
    // only adds image to package if one was chosen
    if (image) formData.append("myFile", image);

    const response = await fetch("/M01095133/post", { method: "POST", body: formData });
    const result = await response.json();

    if (result.success) {
        document.getElementById("PostText").value = "";
        document.getElementById("PostImage").value = "";
        message.textContent = "";
        closePopup(); // Calling closePopup function
        loadPosts(); // Calling loadPosts function
    } else {
        message.textContent = result.error;
    }
}

// Load notifications function
async function loadNotifications() {
    const list = document.getElementById("NotificationList");
    // If not logged in, display list.textContent
    if (!sessionStorage.loggedInUsr) {
        list.textContent = "Please log in to see your notifications";
        return;
    }
    // Asks server for the user's notifications
    const response = await fetch("/M01095133/get-notifications?username="
        + encodeURIComponent(sessionStorage.loggedInUsr));
    const notifications = await response.json();

    // Clears anything already in the list
    // If list is emtpy, display list.textContent
    list.innerHTML = "";
    if (notifications.length === 0) {
        list.textContent = "No notifications yet";
        return;
    }

    // Lookup table from each notification type to message shown after the username
    const messages = {
        like: " liked your post",
        comment: " commented on your post",
        follow: " started following you"
    };

    // Runs the code once for each notification with "note" as the current notification
    notifications.forEach(note => {
        const item = document.createElement("p");
        item.className = "NotificationItem";

        const author = profileLink(note.from, "CommentUsername");

        item.append(author, messages[note.type] || " interacted with you");
        list.append(item);          // this line puts it on the page
    });
}
loadNotifications();

// Close search results when clicking elsewhere
document.addEventListener("click", (event) => {
    if (!event.target.closest("#SearchForm"))
        document.getElementById("SearchResults").innerHTML = "";
});

// Load daily prompt function
async function loadDailyPrompt() {
    const response = await fetch("/M01095133/daily-prompt");
    const result = await response.json();

    document.querySelectorAll(".DailyPrompt").forEach(element => {
        element.textContent = result.prompt;
    });
}
loadDailyPrompt();