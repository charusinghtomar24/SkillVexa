"use strict";

document.addEventListener("DOMContentLoaded", function () {
// Avoid duplicate initialization.
if (document.getElementById("skillvexaFloatingAssistant")) {
return;
}


// Existing Spring Boot backend.
const API_BASE_URL = "https://skillvexa-6am8.onrender.com";
const ROOT_ID = "skillvexaFloatingAssistant";

const userId = localStorage.getItem("userId");
const token = localStorage.getItem("token");
const userName = localStorage.getItem("userName") || "You";

let isSending = false;
let isOpen = false;
let historyLoaded = false;
let requestNumber = 0;
let closeTimer = null;

// Load the floating assistant stylesheet.
if (!document.querySelector('[data-floating-chat-css]')) {
    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = "../css/floating-chat.css";
    stylesheet.dataset.floatingChatCss = "true";
    document.head.appendChild(stylesheet);
}

// Load Font Awesome if the current page does not already use it.
if (
    !document.querySelector(
        'link[href*="font-awesome"], link[href*="fontawesome"]'
    )
) {
    const iconStylesheet = document.createElement("link");
    iconStylesheet.rel = "stylesheet";
    iconStylesheet.href =
        "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css";

    document.head.appendChild(iconStylesheet);
}

// Build the interface safely.
const root = document.createElement("div");
root.id = ROOT_ID;

root.innerHTML = `
    <button
        type="button"
        class="fc-launcher"
        id="fcLauncher"
        aria-label="Open Skillvexa Career Assistant"
        aria-expanded="false"
        aria-controls="fcWindow"
        title="Chat with Skillvexa"
    >
        <i class="fa-solid fa-comments" aria-hidden="true"></i>
        <span class="fc-launcher-badge" aria-hidden="true"></span>
    </button>

    <section
        class="fc-window"
        id="fcWindow"
        role="dialog"
        aria-label="Skillvexa Career Assistant"
        aria-modal="false"
        hidden
    >
        <header class="fc-header">
            <div class="fc-identity">
                <div class="fc-avatar" aria-hidden="true">
                    <i class="fa-solid fa-robot"></i>
                </div>

                <div>
                    <h2 class="fc-title">Career Assistant</h2>
                    <p class="fc-subtitle">
                        <span class="fc-online-dot"></span>
                        Your personal career guide
                    </p>
                </div>
            </div>

            <div class="fc-header-actions">
                <button
                    type="button"
                    class="fc-icon-button"
                    id="fcNewChat"
                    aria-label="Start a new conversation"
                    title="New chat"
                >
                    <i class="fa-solid fa-plus"></i>
                </button>

                <button
                    type="button"
                    class="fc-icon-button"
                    id="fcClose"
                    aria-label="Close chat"
                    title="Close"
                >
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>
        </header>

        <div
            class="fc-messages"
            id="fcMessages"
            aria-live="polite"
            aria-label="Conversation messages"
        >
            <div class="fc-welcome" id="fcWelcome">
                <div class="fc-welcome-icon">
                    <i class="fa-solid fa-wand-magic-sparkles"></i>
                </div>

                <h3>Hi! How can I help?</h3>

                <p>
                    Ask about careers, skills, resumes, learning plans,
                    or interview preparation.
                </p>

                <div class="fc-suggestions">
                    <button
                        type="button"
                        class="fc-suggestion"
                        data-prompt="What career options are available after BCA?"
                    >
                        <i class="fa-solid fa-graduation-cap"></i>
                        Explore careers after BCA
                    </button>

                    <button
                        type="button"
                        class="fc-suggestion"
                        data-prompt="What skills should I learn to become a Java developer?"
                    >
                        <i class="fa-solid fa-code"></i>
                        Skills for a Java developer
                    </button>

                    <button
                        type="button"
                        class="fc-suggestion"
                        data-prompt="How can I prepare for a fresher job interview?"
                    >
                        <i class="fa-solid fa-user-tie"></i>
                        Prepare for interviews
                    </button>

                    <button
                        type="button"
                        class="fc-suggestion"
                        data-prompt="How can I improve my resume as a fresher?"
                    >
                        <i class="fa-solid fa-file-lines"></i>
                        Improve my resume
                    </button>
                </div>
            </div>
        </div>

        <div
            class="fc-status"
            id="fcStatus"
            role="status"
            aria-live="polite"
            hidden
        ></div>

        <footer class="fc-footer">
            <form class="fc-form" id="fcForm">
                <textarea
                    class="fc-input"
                    id="fcInput"
                    name="message"
                    rows="1"
                    maxlength="2000"
                    placeholder="Ask about your career..."
                    aria-label="Type your message"
                    required
                ></textarea>

                <button
                    type="submit"
                    class="fc-send"
                    id="fcSend"
                    aria-label="Send message"
                    title="Send message"
                >
                    <i class="fa-solid fa-paper-plane"></i>
                </button>
            </form>

            <p class="fc-disclaimer">
                Verify important career and recruitment information.
            </p>
        </footer>
    </section>
`;

document.body.appendChild(root);

const launcher = root.querySelector("#fcLauncher");
const windowElement = root.querySelector("#fcWindow");
const messages = root.querySelector("#fcMessages");
const form = root.querySelector("#fcForm");
const input = root.querySelector("#fcInput");
const sendButton = root.querySelector("#fcSend");
const closeButton = root.querySelector("#fcClose");
const newChatButton = root.querySelector("#fcNewChat");
const statusElement = root.querySelector("#fcStatus");

// Display and hide status messages.
function showStatus(message) {
    statusElement.textContent = message;
    statusElement.hidden = false;
}

function hideStatus() {
    statusElement.textContent = "";
    statusElement.hidden = true;
}

// Check the current login session.
function isLoggedIn() {
    return Boolean(
        localStorage.getItem("userId") &&
        localStorage.getItem("token")
    );
}

// Authenticated request to the existing backend.
async function apiRequest(endpoint, options = {}) {
    const currentToken = localStorage.getItem("token");

    if (!currentToken) {
        throw new Error("Please log in to use the Career Assistant.");
    }

    const response = await fetch(API_BASE_URL + endpoint, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + currentToken,
            ...(options.headers || {})
        }
    });

    if (response.status === 401 || response.status === 403) {
        throw new Error(
            "Your login session has expired. Please log in again."
        );
    }

    if (!response.ok) {
        const errorText = await response.text();

        throw new Error(
            errorText || "Server error (" + response.status + ")."
        );
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}

// Remove the welcome panel after the first message.
function removeWelcome() {
    const welcome = root.querySelector("#fcWelcome");

    if (welcome) {
        welcome.remove();
    }
}

function scrollToLatest() {
    messages.scrollTop = messages.scrollHeight;
}

// Create a message using textContent to prevent HTML injection.
function addMessage(sender, message, createdAt) {
    removeWelcome();

    const isUser = sender === "user";

    const row = document.createElement("div");
    row.className = "fc-message-row " +
        (isUser ? "fc-user" : "fc-assistant");

    const avatar = document.createElement("div");
    avatar.className = "fc-message-avatar";

    const icon = document.createElement("i");
    icon.className = isUser
        ? "fa-solid fa-user"
        : "fa-solid fa-robot";

    avatar.appendChild(icon);

    const content = document.createElement("div");
    content.className = "fc-message-content";

    const label = document.createElement("span");
    label.className = "fc-message-label";
    label.textContent = isUser
        ? (localStorage.getItem("userName") || userName)
        : "Skillvexa Assistant";

    const bubble = document.createElement("div");
    bubble.className = "fc-bubble";
    bubble.textContent = String(message ?? "");

    content.appendChild(label);
    content.appendChild(bubble);

    if (createdAt) {
        const date = new Date(createdAt);

        if (!Number.isNaN(date.getTime())) {
            const time = document.createElement("small");
            time.className = "fc-message-label";
            time.textContent = date.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit"
            });

            content.appendChild(time);
        }
    }

    if (isUser) {
        row.appendChild(content);
        row.appendChild(avatar);
    } else {
        row.appendChild(avatar);
        row.appendChild(content);
    }

    messages.appendChild(row);
    scrollToLatest();

    return row;
}

// Show the assistant typing animation.
function showTyping() {
    removeTyping();

    const row = document.createElement("div");
    row.className = "fc-message-row fc-assistant";
    row.id = "fcTyping";

    const avatar = document.createElement("div");
    avatar.className = "fc-message-avatar";

    const icon = document.createElement("i");
    icon.className = "fa-solid fa-robot";
    avatar.appendChild(icon);

    const content = document.createElement("div");
    content.className = "fc-message-content";

    const label = document.createElement("span");
    label.className = "fc-message-label";
    label.textContent = "Skillvexa Assistant";

    const bubble = document.createElement("div");
    bubble.className = "fc-typing";

    for (let index = 0; index < 3; index++) {
        bubble.appendChild(document.createElement("span"));
    }

    content.appendChild(label);
    content.appendChild(bubble);
    row.appendChild(avatar);
    row.appendChild(content);

    messages.appendChild(row);
    scrollToLatest();
}

function removeTyping() {
    const typing = root.querySelector("#fcTyping");

    if (typing) {
        typing.remove();
    }
}

// Load existing messages from the database.
async function loadHistory() {
    if (historyLoaded) {
        return;
    }

    if (!isLoggedIn()) {
        showStatus("Please log in to use the Career Assistant.");
        return;
    }

    hideStatus();

    try {
        const currentUserId = encodeURIComponent(
            localStorage.getItem("userId")
        );

        const history = await apiRequest(
            "/ai-chat/user/" + currentUserId,
            { method: "GET" }
        );

        if (!Array.isArray(history)) {
            throw new Error("Invalid chat history from the server.");
        }

        history.sort(function (a, b) {
            return new Date(a.createdAt || 0) -
                new Date(b.createdAt || 0);
        });

        // The floating window shows recent history to keep it compact.
        history.slice(-10).forEach(function (chat) {
            if (chat.userMessage) {
                addMessage("user", chat.userMessage, chat.createdAt);
            }

            if (chat.aiResponse) {
                addMessage("ai", chat.aiResponse, chat.createdAt);
            }
        });

        historyLoaded = true;
    } catch (error) {
        console.error("Floating chat history error:", error);
        showStatus(
            error.message || "Unable to load your previous messages."
        );
    }
}

// Send a message to the existing /ai-chat endpoint.
async function sendMessage(message) {
    const text = String(message || "").trim();

    if (!text || isSending) {
        return;
    }

    if (text.length > 2000) {
        showStatus("Please keep your message under 2000 characters.");
        return;
    }

    if (!isLoggedIn()) {
        showStatus("Please log in before sending a message.");
        return;
    }

    hideStatus();

    isSending = true;
    sendButton.disabled = true;
    input.disabled = true;

    const activeRequest = ++requestNumber;

    addMessage("user", text);
    input.value = "";
    input.style.height = "auto";

    showTyping();

    try {
        const result = await apiRequest("/ai-chat", {
            method: "POST",
            body: JSON.stringify({
                userId: Number(localStorage.getItem("userId")),
                userMessage: text
            })
        });

        removeTyping();

        if (!result || typeof result.aiResponse !== "string") {
            throw new Error(
                "The server did not return a valid assistant response."
            );
        }

        addMessage("ai", result.aiResponse, result.createdAt);
    } catch (error) {
        removeTyping();

        console.error("Floating chat request failed:", error);

        showStatus(
            error.message ||
            "Could not connect to the server. Check that Spring Boot is running."
        );
    } finally {
        if (activeRequest === requestNumber) {
            isSending = false;
            sendButton.disabled = false;
            input.disabled = false;

            if (isOpen) {
                input.focus();
            }

            scrollToLatest();
        }
    }
}

// Open the floating window.
async function openChat() {
    if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
    }

    isOpen = true;
    windowElement.hidden = false;
    windowElement.classList.remove("fc-closing");

    launcher.setAttribute("aria-expanded", "true");
    launcher.setAttribute("aria-label", "Close Skillvexa Career Assistant");

    launcher.innerHTML =
        '<i class="fa-solid fa-xmark" aria-hidden="true"></i>';

    const badge = document.createElement("span");
    badge.className = "fc-launcher-badge";
    badge.setAttribute("aria-hidden", "true");
    launcher.appendChild(badge);

    if (!isLoggedIn()) {
        showStatus("Please log in to use the Career Assistant.");
        return;
    }

    await loadHistory();

    if (isOpen && !input.disabled) {
        input.focus();
    }
}

// Close the window without losing visible messages.
function closeChat() {
    isOpen = false;

    launcher.setAttribute("aria-expanded", "false");
    launcher.setAttribute("aria-label", "Open Skillvexa Career Assistant");

    launcher.innerHTML =
        '<i class="fa-solid fa-comments" aria-hidden="true"></i>';

    const badge = document.createElement("span");
    badge.className = "fc-launcher-badge";
    badge.setAttribute("aria-hidden", "true");
    launcher.appendChild(badge);

    windowElement.classList.add("fc-closing");

    if (closeTimer) {
        clearTimeout(closeTimer);
    }

    closeTimer = setTimeout(function () {
        if (!isOpen) {
            windowElement.hidden = true;
            windowElement.classList.remove("fc-closing");
        }
    }, 210);

    launcher.focus();
}

// Start a fresh visible conversation.
// Previously saved database messages are not deleted.
function newChat() {
    if (isSending) {
        return;
    }

    messages.replaceChildren();

    const welcome = document.createElement("div");
    welcome.className = "fc-welcome";
    welcome.id = "fcWelcome";

    const iconBox = document.createElement("div");
    iconBox.className = "fc-welcome-icon";

    const icon = document.createElement("i");
    icon.className = "fa-solid fa-wand-magic-sparkles";
    iconBox.appendChild(icon);

    const heading = document.createElement("h3");
    heading.textContent = "What would you like help with?";

    const description = document.createElement("p");
    description.textContent =
        "Explore careers, improve your skills, or prepare for interviews.";

    const suggestions = document.createElement("div");
    suggestions.className = "fc-suggestions";

    const prompts = [
        {
            icon: "fa-graduation-cap",
            text: "Explore careers after BCA",
            prompt: "What career options are available after BCA?"
        },
        {
            icon: "fa-code",
            text: "Skills for a Java developer",
            prompt: "What skills should I learn to become a Java developer?"
        },
        {
            icon: "fa-user-tie",
            text: "Prepare for interviews",
            prompt: "How can I prepare for a fresher job interview?"
        },
        {
            icon: "fa-file-lines",
            text: "Improve my resume",
            prompt: "How can I improve my resume as a fresher?"
        }
    ];

    prompts.forEach(function (item) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "fc-suggestion";
        button.dataset.prompt = item.prompt;

        const suggestionIcon = document.createElement("i");
        suggestionIcon.className = "fa-solid " + item.icon;

        const text = document.createElement("span");
        text.textContent = item.text;

        button.appendChild(suggestionIcon);
        button.appendChild(text);

        suggestions.appendChild(button);
    });

    welcome.appendChild(iconBox);
    welcome.appendChild(heading);
    welcome.appendChild(description);
    welcome.appendChild(suggestions);

    messages.appendChild(welcome);

    hideStatus();
    input.value = "";
    input.style.height = "auto";
    input.focus();
}

// Event handlers.
launcher.addEventListener("click", function () {
    if (isOpen) {
        closeChat();
    } else {
        openChat();
    }
});

closeButton.addEventListener("click", closeChat);
newChatButton.addEventListener("click", newChat);

form.addEventListener("submit", function (event) {
    event.preventDefault();
    sendMessage(input.value);
});

input.addEventListener("keydown", function (event) {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();

        if (!isSending) {
            form.requestSubmit();
        }
    }

    if (event.key === "Escape" && isOpen) {
        closeChat();
    }
});

input.addEventListener("input", function () {
    input.style.height = "auto";
    input.style.height =
        Math.min(input.scrollHeight, 100) + "px";
});

// Delegated click handling also supports freshly created suggestions.
messages.addEventListener("click", function (event) {
    const button = event.target.closest("[data-prompt]");

    if (button && messages.contains(button)) {
        sendMessage(button.dataset.prompt);
    }
});

// Clicking outside closes the window, except when clicking the launcher.
document.addEventListener("pointerdown", function (event) {
    if (
        isOpen &&
        !root.contains(event.target)
    ) {
        closeChat();
    }
});

// Keep the launcher available on all pages, including the full chat page.
// On ai-chat.html the existing full-page chat remains the primary interface.
console.info("Skillvexa floating assistant initialized.");


});
