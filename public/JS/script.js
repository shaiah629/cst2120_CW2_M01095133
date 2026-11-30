'use-strict';

// Show page function
function showPage() {
    const id = location.hash.slice(1) || "Home"; // Default page is home 
    const pages = document.querySelectorAll(".Page");
    
    // Loops through each page then handles which page will be visible
    pages.forEach(page => {
        page.classList.toggle("Active", page.id === id);
    });
}

// Runs showpage() every time the hash changes
window.addEventListener("hashchange", showPage);
showPage();
console.log("script loaded");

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
    let usernameError = document.getElementById("UsernameError");
    let passwordError = document.getElementById("PasswordError");

    // Holds error messages
    nameError.textContent = ""; // .textContent changes the text inside html
    usernameError.textContent = "";
    emailError.textContent = "";
    passwordError.textContent = "";
    
    // Field regex
    const nameRegex = /^[a-zA-Z\s]{2,50}$/;
    const usernameRegex = /^[0-9a-zA-Z_]{6,16}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Register validation
    let valid = true;

    if (name === "") {
        document.getElementById("nameError").innerHTML = "Name cannot be empty.";
        valid = false;
    }
    else if (!nameRegex.test(name)) {
        document.getElementById("nameError").innerHTML = "Invalid name.";
        valid = false;
    }

    if (username === "") {
        document.getElementById("usernameError").innerHTML = "Username cannot be empty.";
        valid = false;
    }

    else if (!usernameRegex.test(username)) {
        document.getElementById("usernameError").innerHTML = "Invalid username.";
        valid = false;
    }

    if (email === "") {
        document.getElementById("emailError").innerHTML = "Email cannot be empty.";
        valid = false;
    }
    else if (!emailRegex.test(email)) {
        document.getElementById("emailError").innerHTML = "Invalid email."
        valid = false;
    }

    if (passwordR === "") {
        document.getElementById("passwordError").innerHTML = "Password cannot be empty.";
        valid = false;
    }
    else if (passwordR.length < 8) {
        document.getElementById("passwordError").innerHTML = "Password must be at least 8 characters long.";
        valid = false;
    }
    else if (!/[A-Z]/.test(passwordR)) {
        document.getElementById("passwordError").innerHTML = "Password must contain at least one uppercase letter.";
        valid = false;
    }
    else if (!/[a-z]/.test(passwordR)) {
        document.getElementById("passwordError").innerHTML = "Password must contain at least one lowercase letter.";
        valid = false;
    }
    else if (!/\d/.test(passwordR)) {
        document.getElementById("passwordError").innerHTML = "Password must contain at least one number.";
        valid = false;
    }
    else if (!/[!@#$%^&*]/.test(passwordR)) {
        document.getElementById("passwordError").innerHTML = "Password must contain at least one special character.";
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
    usrObject.name = document.getElementById("nameRegister").value;
    usrObject.email = document.getElementById("emailRegister").value;
    usrObject.username = document.getElementById("usernameRegister").value;
    usrObject.passwordR = document.getElementById("passwordRegister").value;
    usrObject.highScore = 0;

    let valid = true;

    if (localStorage.getItem(usrObject.username) !== null) {
        document.getElementById("usernameError").innerHTML = "Username already exists.";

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
                document.getElementById("emailError").innerHTML = "Email already exists.";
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

    document.getElementById("Result").innerHTML = "<b>Success! Redirecting to login...</b>";
    setTimeout(function() {
        window.location.href = "#Login";
    }, 2000); // On register submit redirect to login page after 2 seconds
}

function processLogin() {

}