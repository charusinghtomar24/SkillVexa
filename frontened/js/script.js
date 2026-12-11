// =============================
// NOVA Landing Page JavaScript
// =============================


// Page Loaded Message

console.log("NOVA Website Loaded Successfully");



// Smooth Scroll For Navigation Links

document.querySelectorAll('a[href^="#"]').forEach(link => {

    link.addEventListener("click", function(e){

        e.preventDefault();

        const target = document.querySelector(this.getAttribute("href"));

        if(target){

            target.scrollIntoView({
                behavior: "smooth"
            });

        }

    });

});



// Button Hover Effect

const buttons = document.querySelectorAll(".primary-btn, .secondary-btn");


buttons.forEach(button => {


    button.addEventListener("mouseenter", () => {

        button.style.transform = "translateY(-3px)";

    });



    button.addEventListener("mouseleave", () => {

        button.style.transform = "translateY(0)";

    });


});
// Initialize Scroll Animation
AOS.init({

    duration: 800,
    once: false,
    offset: 100

});
// ===============================
// Active Navigation on Scroll
// ===============================

const sections = document.querySelectorAll("section");
const navLinks = document.querySelectorAll("nav ul li a[href^='#']");

window.addEventListener("scroll", () => {

    let current = "";

    sections.forEach(section => {

        const sectionTop = section.offsetTop - 120;
        const sectionHeight = section.offsetHeight;

        if (window.scrollY >= sectionTop &&
            window.scrollY < sectionTop + sectionHeight) {

            current = section.getAttribute("id");
        }

    });

    navLinks.forEach(link => {

        link.classList.remove("active");

        if (link.getAttribute("href") === "#" + current) {

            link.classList.add("active");

        }

    });

});