
"use strict";

document.addEventListener("DOMContentLoaded", function () {
    const API_BASE_URL = "https://skillvexa-6am8.onrender.com";

    const chatMessages = document.getElementById("chatMessages");
    const chatForm = document.getElementById("chatForm");
    const messageInput = document.getElementById("messageInput");
    const sendMessageBtn = document.getElementById("sendMessageBtn");
    const newChatBtn = document.getElementById("newChatBtn");
    const chatStatus = document.getElementById("chatStatus");

    let isSending = false;

    // Check that required HTML elements exist
    if (
        !chatMessages ||
        !chatForm ||
        !messageInput ||
        !sendMessageBtn ||
        !newChatBtn ||
        !chatStatus
    ) {
        console.error(
            "AI Chat: Required HTML elements were not found. Check ai-chat.html."
        );
        return;
    }

    // Get login details
    function getUserId() {
        return localStorage.getItem("userId");
    }

    function getToken() {
        return localStorage.getItem("token");
    }

    function getUserName() {
        return localStorage.getItem("userName") || "You";
    }

    // Show status message
    function showStatus(message) {
        chatStatus.textContent = message;
        chatStatus.hidden = false;
    }

    function hideStatus() {
        chatStatus.textContent = "";
        chatStatus.hidden = true;
    }

    // Check login
    function isLoggedIn() {
        return Boolean(getUserId() && getToken());
    }

    // API request helper
    async function apiRequest(endpoint, options = {}) {
        const token = getToken();

        if (!token) {
            throw new Error("Your session has expired. Please log in again.");
        }

        const response = await fetch(API_BASE_URL + endpoint, {
            ...options,
            headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer " + token,
                ...(options.headers || {})
            }
        });

        if (response.status === 401 || response.status === 403) {
            throw new Error(
                "Login session expired or access denied. Please log in again."
            );
        }

        if (!response.ok) {
            const errorText = await response.text();

            throw new Error(
                errorText || "Server error. Status: " + response.status
            );
        }

        return response.json();
    }

    // Remove the welcome screen
    function removeWelcomePanel() {
        const welcomePanel = document.getElementById("welcomePanel");

        if (welcomePanel) {
            welcomePanel.remove();
        }
    }

    // Scroll to the latest message
    function scrollToBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Format message time
    function formatTime(dateValue) {
        const date = dateValue ? new Date(dateValue) : new Date();

        if (Number.isNaN(date.getTime())) {
            return "";
        }

        return date.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    // Create message bubble
    function addMessage(sender, message, createdAt) {
        removeWelcomePanel();

        const isUser = sender === "user";

        const row = document.createElement("div");
        row.className = isUser
            ? "message-row user-message"
            : "message-row ai-message";

        const avatar = document.createElement("div");
        avatar.className = "message-avatar";

        const avatarIcon = document.createElement("i");
        avatarIcon.className = isUser
            ? "fa-solid fa-user"
            : "fa-solid fa-robot";

        avatar.appendChild(avatarIcon);

        const content = document.createElement("div");
        content.className = "message-content";

        const senderLabel = document.createElement("span");
        senderLabel.className = "message-sender";
        senderLabel.textContent = isUser
            ? getUserName()
            : "Skillvexa Assistant";

        const bubble = document.createElement("div");
        bubble.className = "message-bubble";

        // textContent prevents HTML from being interpreted as markup
        bubble.textContent = String(message ?? "");

        const time = document.createElement("span");
        time.className = "message-time";
        time.textContent = formatTime(createdAt);

        content.appendChild(senderLabel);
        content.appendChild(bubble);
        content.appendChild(time);

        if (isUser) {
            row.appendChild(content);
            row.appendChild(avatar);
        } else {
            row.appendChild(avatar);
            row.appendChild(content);
        }

        chatMessages.appendChild(row);
        scrollToBottom();

        return row;
    }

    // Show typing animation
    function showTypingIndicator() {
        removeTypingIndicator();

        const row = document.createElement("div");
        row.className = "message-row ai-message";
        row.id = "typingIndicator";

        const avatar = document.createElement("div");
        avatar.className = "message-avatar";

        const icon = document.createElement("i");
        icon.className = "fa-solid fa-robot";
        avatar.appendChild(icon);

        const content = document.createElement("div");
        content.className = "message-content";

        const label = document.createElement("span");
        label.className = "message-sender";
        label.textContent = "Skillvexa Assistant";

        const bubble = document.createElement("div");
        bubble.className = "message-bubble";

        const dots = document.createElement("div");
        dots.className = "typing-indicator";

        for (let i = 0; i < 3; i++) {
            const dot = document.createElement("span");
            dots.appendChild(dot);
        }

        bubble.appendChild(dots);
        content.appendChild(label);
        content.appendChild(bubble);

        row.appendChild(avatar);
        row.appendChild(content);

        chatMessages.appendChild(row);
        scrollToBottom();
    }

    // Remove typing animation
    function removeTypingIndicator() {
        const indicator = document.getElementById("typingIndicator");

        if (indicator) {
            indicator.remove();
        }
    }

    // Load previous chat history
    async function loadChatHistory() {
        if (!isLoggedIn()) {
            showStatus("Please log in to use the AI Career Assistant.");
            sendMessageBtn.disabled = true;
            messageInput.disabled = true;
            return;
        }

        hideStatus();

        try {
            const userId = encodeURIComponent(getUserId());

            const history = await apiRequest(
                "/ai-chat/user/" + userId,
                {
                    method: "GET"
                }
            );

            if (!Array.isArray(history)) {
                throw new Error("Invalid chat history received from the server.");
            }

            // Show older messages in chronological order
            history.sort(function (a, b) {
                return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
            });

            history.forEach(function (chat) {
                if (chat.userMessage) {
                    addMessage("user", chat.userMessage, chat.createdAt);
                }

                if (chat.aiResponse) {
                    addMessage("ai", chat.aiResponse, chat.createdAt);
                }
            });

        } catch (error) {
            console.error("Failed to load chat history:", error);

            showStatus(
                error.message ||
                "Unable to load chat history. Please refresh the page."
            );
        }
    }

    // Send message to backend
    async function sendMessage(message) {
        const text = String(message || "").trim();

        if (!text || isSending) {
            return;
        }

        if (text.length > 2000) {
            showStatus("Message must contain 2000 characters or fewer.");
            return;
        }

        if (!isLoggedIn()) {
            showStatus("Please log in again before sending a message.");
            return;
        }

        hideStatus();

        isSending = true;
        sendMessageBtn.disabled = true;
        messageInput.disabled = true;

        // Display user's message immediately
        addMessage("user", text);

        messageInput.value = "";
        messageInput.style.height = "auto";

        showTypingIndicator();

        try {
            const result = await apiRequest("/ai-chat", {
                method: "POST",
                body: JSON.stringify({
                    userId: Number(getUserId()),
                    userMessage: text
                })
            });

            removeTypingIndicator();

            if (!result || typeof result.aiResponse !== "string") {
                throw new Error("The server did not return a valid AI response.");
            }

            addMessage("ai", result.aiResponse, result.createdAt);

        } catch (error) {
            removeTypingIndicator();

            console.error("Failed to send chat message:", error);

            showStatus(
                error.message ||
                "Unable to connect to the server. Check that the backend is running."
            );

        } finally {
            isSending = false;
            sendMessageBtn.disabled = false;
            messageInput.disabled = false;
            messageInput.focus();
            scrollToBottom();
        }
    }

    // Submit message using the Send button
    chatForm.addEventListener("submit", function (event) {
        event.preventDefault();
        sendMessage(messageInput.value);
    });

    // Enter sends; Shift + Enter creates a new line
    messageInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();

            if (!isSending) {
                chatForm.requestSubmit();
            }
        }
    });

    // Automatically resize the textarea
    messageInput.addEventListener("input", function () {
        messageInput.style.height = "auto";

        messageInput.style.height =
            Math.min(messageInput.scrollHeight, 150) + "px";
    });

    // Handle the suggested prompts already present in HTML
    document.querySelectorAll(".suggestion-card").forEach(function (button) {
        button.addEventListener("click", function () {
            const prompt = button.getAttribute("data-prompt");

            if (prompt && !isSending) {
                sendMessage(prompt);
            }
        });
    });

    // Start a new visible conversation
    // Existing messages remain saved in the database.
    newChatBtn.addEventListener("click", function () {
        if (isSending) {
            return;
        }

        chatMessages.replaceChildren();

        const panel = document.createElement("div");
        panel.className = "welcome-panel";
        panel.id = "welcomePanel";

        const iconBox = document.createElement("div");
        iconBox.className = "welcome-icon";

        const icon = document.createElement("i");
        icon.className = "fa-solid fa-wand-magic-sparkles";
        iconBox.appendChild(icon);

        const label = document.createElement("span");
        label.className = "welcome-label";
        label.textContent = "WELCOME TO YOUR CAREER GUIDE";

        const heading = document.createElement("h2");
        heading.textContent = "Hi! How can I help you today?";

        const description = document.createElement("p");
        description.textContent =
            "Ask me about career options, required skills, learning plans, resumes, or interview preparation.";

        const grid = document.createElement("div");
        grid.className = "suggestion-grid";

        const suggestions = [
            {
                icon: "fa-graduation-cap",
                title: "Career options",
                description: "Explore careers after BCA",
                prompt: "What career options are available after BCA?"
            },
            {
                icon: "fa-code",
                title: "Skills to learn",
                description: "Build your technical skills",
                prompt: "What skills should I learn to become a Java developer?"
            },
            {
                icon: "fa-user-tie",
                title: "Interview preparation",
                description: "Get ready for interviews",
                prompt: "How can I prepare for a fresher job interview?"
            },
            {
                icon: "fa-file-lines",
                title: "Resume guidance",
                description: "Improve your resume",
                prompt: "How can I improve my resume as a fresher?"
            }
        ];

        suggestions.forEach(function (item) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "suggestion-card";
            button.setAttribute("data-prompt", item.prompt);

            const suggestionIcon = document.createElement("i");
            suggestionIcon.className = "fa-solid " + item.icon;

            const textContainer = document.createElement("span");

            const strong = document.createElement("strong");
            strong.textContent = item.title;

            const small = document.createElement("small");
            small.textContent = item.description;

            textContainer.appendChild(strong);
            textContainer.appendChild(small);

            const arrow = document.createElement("i");
            arrow.className =
                "fa-solid fa-arrow-up-right-from-square card-arrow";

            button.appendChild(suggestionIcon);
            button.appendChild(textContainer);
            button.appendChild(arrow);

            button.addEventListener("click", function () {
                sendMessage(item.prompt);
            });

            grid.appendChild(button);
        });

        panel.appendChild(iconBox);
        panel.appendChild(label);
        panel.appendChild(heading);
        panel.appendChild(description);
        panel.appendChild(grid);

        chatMessages.appendChild(panel);

        hideStatus();
        messageInput.value = "";
        messageInput.style.height = "auto";
        messageInput.focus();
    });

    // Initialize chatbot
    loadChatHistory();
});

