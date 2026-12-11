// ========================================
// Skillvexa Dashboard
// ========================================

document.addEventListener("DOMContentLoaded", function () {

    const userName = localStorage.getItem("userName");
    const userEmail = localStorage.getItem("userEmail");
    const token = localStorage.getItem("token");

    // Login ke bina dashboard access na ho
    if (!token) {
        window.location.href = "../auth.html";
        return;
    }

    // Welcome message
    const welcomeHeading = document.querySelector(".welcome-text h1");

    if (welcomeHeading && userName) {
        welcomeHeading.textContent = `Welcome Back, ${userName} 👋`;
    }

    // User card
    const userCardName = document.querySelector(".user-card h3");

    if (userCardName && userName) {
        userCardName.textContent = userName;
    }

    // ========================================
    // Career Roadmap Navigation
    // ========================================

    const roadmapLinks = document.querySelectorAll(
        'a[href*="career-roadmap.html"], a[href*="career-roadmap"]'
    );

    roadmapLinks.forEach(function (link) {

        // Dashboard aur Career Roadmap dono pages folder mein hain
        link.setAttribute("href", "./career-roadmap.html");

        // Agar link button ki tarah use ho raha hai
        link.addEventListener("click", function (event) {
            event.preventDefault();

            window.location.href = "./career-roadmap.html";
        });

    });

    // ========================================
    // Logout
    // ========================================

    const logoutButton = document.querySelector(".logout-btn");

    if (logoutButton) {
        logoutButton.addEventListener("click", function () {

            localStorage.removeItem("token");
            localStorage.removeItem("userId");
            localStorage.removeItem("userName");
            localStorage.removeItem("userEmail");

            window.location.href = "../auth.html";
        });
    }

    console.log("Logged-in User:", userEmail);
    console.log("Career Roadmap links found:", roadmapLinks.length);

});