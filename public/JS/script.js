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