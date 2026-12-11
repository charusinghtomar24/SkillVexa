
"use strict";

const ADMIN_MODULES = {
    users: {
        title: "User Management",
        endpoint: "/admin/users",
        description: "Registered students and their available profile details.",
        searchable: true
    },
    skills: {
        title: "Skill Management",
        endpoint: "/admin/skills",
        description: "Skills currently available in Skillvexa."
    },
    resumes: {
        title: "Resume Management",
        endpoint: "/admin/resumes",
        description: "Uploaded resume records."
    },
    resumeAnalysis: {
        title: "Resume Analysis",
        endpoint: "/admin/resume-analysis",
        description: "Available resume analysis records."
    },
    skillGap: {
        title: "Skill Gap Analysis",
        endpoint: "/admin/skill-gap-analysis",
        description: "Available skill gap analysis records."
    },
    roadmaps: {
        title: "Career Roadmaps",
        endpoint: "/admin/roadmaps",
        description: "Career roadmap records."
    },
    chatHistory: {
        title: "Career Assistant",
        endpoint: "/admin/chat-history",
        description: "Available career assistant chat history."
    },
    interviews: {
        title: "Interview Preparation",
        endpoint: "/admin/interview-questions",
        description: "Interview questions available on the platform."
    }
};

const moduleCache = {};

let activeModule = "dashboard";
let userSearchTerm = "";
let requestSequence = 0;

const $ = (selector) => document.querySelector(selector);

const dashboardModule = $("#dashboardModule");
const dataModule = $("#dataModule");
const pageTitle = $("#pageTitle");
const notice = $("#notice");
const tableHeading = $("#tableHeading");
const tableDescription = $("#tableDescription");
const tableHead = $("#tableHead");
const tableBody = $("#tableBody");
const tableStatus = $("#tableStatus");
const searchWrapper = $("#searchWrapper");
const userSearch = $("#userSearch");

// ========================================
// BASIC HELPERS
// ========================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}

function showNotice(message, type = "error") {
    notice.textContent = message;
    notice.className = `notice ${type}`;
    notice.hidden = false;
}

function hideNotice() {
    notice.textContent = "";
    notice.hidden = true;
}

function getToken() {
    return localStorage.getItem("token");
}

// ========================================
// LOGOUT
// ========================================

function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("role");
    localStorage.removeItem("userRole");

    sessionStorage.clear();

    // admin.html is inside /pages/, so return to the
    // login page in the same folder.
    window.location.replace("/auth.html");
}

function getArray(value) {
    if (Array.isArray(value)) {
        return value;
    }

    if (value && Array.isArray(value.content)) {
        return value.content;
    }

    if (value && Array.isArray(value.data)) {
        return value.data;
    }

    return [];
}

// ========================================
// AUTHENTICATION CHECK
// ========================================

async function verifyAdminAccess() {
    if (!getToken()) {
        window.location.replace("./login.html");
        return false;
    }

    try {
        await apiRequest("/admin/users", {
            method: "GET"
        });

        return true;

    } catch (error) {
        console.error("Admin access check failed:", error);

        const message = error.message || "";

        if (/401|403/.test(message)) {
            showNotice(
                "Access denied. Please sign in with an authorized administrator account."
            );
        } else {
            showNotice(
                "Could not connect to the server. Make sure the Spring Boot backend is running."
            );
        }

        return false;
    }
}

// ========================================
// NAVIGATION
// ========================================

function openModule(moduleName) {
    if (moduleName !== "dashboard" && !ADMIN_MODULES[moduleName]) {
        return;
    }

    activeModule = moduleName;
    userSearchTerm = "";

    if (userSearch) {
        userSearch.value = "";
    }

    document.querySelectorAll("[data-module]").forEach((button) => {
        button.classList.toggle(
            "active",
            button.dataset.module === moduleName &&
            button.classList.contains("nav-link")
        );
    });

    $("#sidebar").classList.remove("open");

    hideNotice();

    if (moduleName === "dashboard") {
        dashboardModule.hidden = false;
        dataModule.hidden = true;
        pageTitle.textContent = "Dashboard";
        loadDashboard();
        return;
    }

    dashboardModule.hidden = true;
    dataModule.hidden = false;

    const config = ADMIN_MODULES[moduleName];

    pageTitle.textContent = config.title;
    tableHeading.textContent = config.title;
    tableDescription.textContent = config.description;

    searchWrapper.hidden = !config.searchable;

    loadModule(moduleName);
}

document.querySelectorAll("[data-module]").forEach((button) => {
    button.addEventListener("click", () => {
        openModule(button.dataset.module);
    });
});

$("#menuButton").addEventListener("click", () => {
    $("#sidebar").classList.toggle("open");
});

$("#logoutButton").addEventListener("click", logout);

$("#refreshButton").addEventListener("click", () => {
    if (activeModule !== "dashboard") {
        delete moduleCache[activeModule];
        loadModule(activeModule);
    } else {
        loadDashboard();
    }
});

if (userSearch) {
    userSearch.addEventListener("input", (event) => {
        userSearchTerm = event.target.value.trim().toLowerCase();

        if (activeModule === "users" && moduleCache.users) {
            renderModule("users", moduleCache.users);
        }
    });
}

// ========================================
// LOAD DATA
// ========================================

async function loadModule(moduleName) {
    const config = ADMIN_MODULES[moduleName];

    if (!config) {
        return;
    }

    const currentRequest = ++requestSequence;

    tableHead.innerHTML = "";
    tableBody.innerHTML = "";
    tableStatus.textContent = "Loading records...";

    try {
        const response = await apiRequest(config.endpoint, {
            method: "GET"
        });

        if (
            currentRequest !== requestSequence ||
            activeModule !== moduleName
        ) {
            return;
        }

        moduleCache[moduleName] = getArray(response);
        renderModule(moduleName, moduleCache[moduleName]);

    } catch (error) {
        if (
            currentRequest !== requestSequence ||
            activeModule !== moduleName
        ) {
            return;
        }

        console.error(`Failed to load ${moduleName}:`, error);

        tableHead.innerHTML = "";
        tableBody.innerHTML = "";

        tableStatus.textContent =
            "Could not load these records. Check the backend endpoint and your admin permissions.";

        showNotice(
            `${config.title} could not be loaded: ${error.message || "Request failed."}`
        );
    }
}

// ========================================
// RENDER TABLE
// ========================================

function formatHeader(key) {
    return key
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/_/g, " ")
        .replace(/\b\w/g, (character) => character.toUpperCase());
}

function formatValue(value) {
    if (value === null || value === undefined || value === "") {
        return "—";
    }

    if (typeof value === "object") {
        return JSON.stringify(value);
    }

    return String(value);
}

function getDisplayColumns(rows) {
    const columns = [];
    const seen = new Set();

    rows.forEach((row) => {
        if (!row || typeof row !== "object") {
            return;
        }

        Object.keys(row).forEach((key) => {
            const lowerKey = key.toLowerCase();

            if (
                lowerKey.includes("password") ||
                lowerKey.includes("secret") ||
                lowerKey.includes("token")
            ) {
                return;
            }

            if (!seen.has(key)) {
                seen.add(key);
                columns.push(key);
            }
        });
    });

    return columns.slice(0, 8);
}

function filterRows(moduleName, rows) {
    if (moduleName !== "users" || !userSearchTerm) {
        return rows;
    }

    return rows.filter((row) => {
        const searchableText = [
            row.name,
            row.fullName,
            row.email,
            row.careerGoal,
            row.phone
        ]
            .map((value) => String(value ?? ""))
            .join(" ")
            .toLowerCase();

        return searchableText.includes(userSearchTerm);
    });
}

function renderModule(moduleName, rows) {
    const filteredRows = filterRows(moduleName, rows);

    tableHead.innerHTML = "";
    tableBody.innerHTML = "";

    if (rows.length === 0) {
        tableStatus.textContent = "No records are available.";
        return;
    }

    const columns = getDisplayColumns(rows);

    if (columns.length === 0) {
        tableStatus.textContent =
            "Records were returned, but no displayable fields were found.";
        return;
    }

    const headerRow = document.createElement("tr");

    columns.forEach((column) => {
        const th = document.createElement("th");
        th.textContent = formatHeader(column);
        headerRow.appendChild(th);
    });

    tableHead.appendChild(headerRow);

    if (filteredRows.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = columns.length;
        cell.className = "empty-cell";
        cell.textContent = "No matching records found.";

        row.appendChild(cell);
        tableBody.appendChild(row);

        tableStatus.textContent = "0 matching records.";
        return;
    }

    filteredRows.forEach((record) => {
        const row = document.createElement("tr");

        columns.forEach((column) => {
            const cell = document.createElement("td");
            cell.textContent = formatValue(record[column]);
            row.appendChild(cell);
        });

        tableBody.appendChild(row);
    });

    tableStatus.textContent =
        `Showing ${filteredRows.length} of ${rows.length} records.`;
}

// ========================================
// DASHBOARD STATISTICS
// ========================================

async function loadDashboard() {
    const statistics = [
        { key: "users", element: "#totalUsers" },
        { key: "resumes", element: "#totalResumes" },
        { key: "roadmaps", element: "#totalRoadmaps" },
        { key: "skills", element: "#totalSkills" }
    ];

    statistics.forEach(({ element }) => {
        $(element).textContent = "…";
    });

    await Promise.all(
        statistics.map(async ({ key, element }) => {
            try {
                const config = ADMIN_MODULES[key];

                const response = await apiRequest(config.endpoint, {
                    method: "GET"
                });

                const rows = getArray(response);

                moduleCache[key] = rows;
                $(element).textContent = rows.length.toLocaleString();

            } catch (error) {
                console.error(`Could not load ${key} count:`, error);
                $(element).textContent = "—";
            }
        })
    );
}

// ========================================
// START ADMIN PANEL
// ========================================

async function initializeAdminPanel() {
    const hasAccess = await verifyAdminAccess();

    if (!hasAccess) {
        dashboardModule.hidden = true;
        dataModule.hidden = true;
        return;
    }

    await loadDashboard();
}

initializeAdminPanel();

