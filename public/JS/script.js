'use-strict';

// Check login function
window.onload = checkLogin;
function checkLogin() {
    const registerLink = document.getElementById("RegisterLink");
    const loginLink = document.getElementById("LoginLink");

    // Session storage for now, connect to database later...
    if (sessionStorage.loggedInUsr) {
        registerLink.textContent = "Profile";
        registerLink.href = "/index.html/M01095133/Profile";

        loginLink.textContent = "Log-out";
        loginLink.onclick = function() {
            sessionStorage.removeItem("loggedInUsr");
        };
    }
}

// Show page function
function showPage() {
    const id = location.pathname.split("/")[3] || "Home"; // Default page is home 
    document.querySelectorAll(".Page").forEach(page => {
        page.classList.toggle("Active", page.id === id);
    });
}
// Runs showpage()
showPage();
console.log("script loaded"); // Remove later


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

// Storing register to local storage
function storeUser() {
    let usrObject = {};
    usrObject.name = NameRegister.value;
    usrObject.email = EmailRegister.value;
    usrObject.username = UsernameRegister.value;
    usrObject.passwordR = PasswordRegister.value;

    let valid = true;

    if (localStorage.getItem(usrObject.username) !== null) {
        UsernameErrorRegister.innerHTML = "Username already exists.";

        valid = false;
    }

    // Check every stored user and see if email input is already in use
    for (let i = 0; i < localStorage.length; i++)  { // Start at 0 add 1 each loop
        let key = localStorage.key(i); // Gets name of key in position i
        try {
            // Convert JSON back to string
            let user =
                JSON.parse(localStorage[key]);
            // Compare emails
            if (user.email === usrObject.email) {
                EmailErrorRegister.innerHTML = "Email already exists.";
                valid = false;
            }
        }
        catch(error) {
            continue;
        }
    }
    if (!valid) {
        return;
    }

    localStorage[usrObject.username] =
        JSON.stringify(usrObject);

    document.getElementById("ResultRegister").innerHTML = "<b>Success! Redirecting to login...</b>";
    setTimeout(function() {
        window.location.href = "/index.html/M01095133/Login";
    }, 2000); // On register submit redirect to login page after 2 seconds
}

function processLogin() {

    const usernameLogin = document.getElementById("UsernameLogin");
    const passwordLogin = document.getElementById("PasswordLogin");

    // extracting data from the input
    const username = usernameLogin.value;
    const passwordL = passwordLogin.value;

    let usernameErrorLogin = document.getElementById("UsernameErrorLogin");
    let passwordErrorLogin = document.getElementById("PasswordErrorLogin");

    // login validation
    let valid = true;
    if (username === "") {
        usernameErrorLogin.innerHTML = "Please enter username.";
        valid = false;
    }
    else if (localStorage[username] === undefined) {
        usernameErrorLogin.innerHTML = "User does not exist.";
        valid = false;
    }
    if (passwordL === "") {
        passwordErrorLogin.innerHTML = "Please enter password";
        valid = false;
    }
    if(!valid) {
        return;
    }

    let usrObject = JSON.parse(localStorage[username]);
    if(passwordL === usrObject.passwordR){
        sessionStorage.loggedInUsr = usrObject.username;
        setTimeout(function() {
        window.location.href = "/index.html/M01095133/Home";
        }, 2000); // On login submit redirect to home page after 2 seconds
    }

    else{
        passwordErrorLogin.innerHTML = "Password is incorrect.";
        valid = false;
    }
}