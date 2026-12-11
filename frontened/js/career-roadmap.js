// ========================================
// Skillvexa - Career Roadmap
// ========================================

document.addEventListener("DOMContentLoaded", () => {

    // ========================================
    // HTML ELEMENTS
    // ========================================

    const roadmapForm = document.getElementById("roadmapForm");
    const careerGoalInput = document.getElementById("careerGoal");
    const generateButton = document.getElementById("generateBtn");

    const roadmapResult = document.getElementById("roadmapResult");
    const resultCareerTitle = document.getElementById("resultCareerTitle");
    const roadmapTimeline = document.getElementById("roadmapTimeline");

    const statusMessage = document.getElementById("statusMessage");

    const savedRoadmapsContainer =
        document.getElementById("savedRoadmaps");

    const refreshRoadmapsButton =
        document.getElementById("refreshRoadmapsBtn");


    // ========================================
    // AUTHENTICATION
    // ========================================

    function getUserId() {
        return localStorage.getItem("userId");
    }

    function getToken() {
        return localStorage.getItem("token");
    }


    // ========================================
    // SHOW STATUS MESSAGE
    // ========================================

    function showMessage(message, type = "info") {

        if (!statusMessage) {
            console.log(message);
            return;
        }

        statusMessage.textContent = message;
        statusMessage.hidden = false;

        statusMessage.className = "status-message";

        if (type === "error") {
            statusMessage.classList.add("error");
        } else if (type === "success") {
            statusMessage.classList.add("success");
        } else {
            statusMessage.classList.add("info");
        }
    }


    // ========================================
    // VALIDATE LOGIN
    // ========================================

    function isLoggedIn() {

        const token = getToken();
        const userId = getUserId();

        if (!token || !userId) {

            showMessage(
                "Your login session is missing. Please log in again.",
                "error"
            );

            return false;
        }

        return true;
    }


    // ========================================
    // INITIALIZE CAREER SUGGESTIONS
    // ========================================

    document.querySelectorAll("[data-career]").forEach(chip => {

        chip.addEventListener("click", () => {

            if (careerGoalInput) {
                careerGoalInput.value = chip.dataset.career || "";
                careerGoalInput.focus();
            }

        });

    });


    // ========================================
    // GENERATE ROADMAP FORM
    // ========================================

    if (roadmapForm) {

        roadmapForm.addEventListener("submit", event => {
            event.preventDefault();
            generateRoadmap();
        });

    } else if (generateButton) {

        generateButton.addEventListener("click", event => {
            event.preventDefault();
            generateRoadmap();
        });

    }


    // ========================================
    // GENERATE CAREER ROADMAP
    // ========================================

    async function generateRoadmap() {

        if (!careerGoalInput) {
            showMessage(
                "Career goal input was not found on the page.",
                "error"
            );
            return;
        }

        const careerGoal = careerGoalInput.value.trim();

        if (!careerGoal) {
            showMessage(
                "Please enter or select your career goal.",
                "error"
            );
            careerGoalInput.focus();
            return;
        }

        if (!isLoggedIn()) {
            return;
        }

        const userId = getUserId();

        if (generateButton) {
            generateButton.disabled = true;
            generateButton.textContent = "Generating Roadmap...";
        }

        showMessage(
            "Creating your personalized career roadmap..."
        );

        try {

            const roadmap = await apiRequest("/career-roadmap", {
                method: "POST",

                body: JSON.stringify({
                    userId: Number(userId),
                    careerGoal: careerGoal
                })
            });

            if (!roadmap) {
                throw new Error(
                    "The server did not return a roadmap."
                );
            }

            renderRoadmap(roadmap);

            showMessage(
                "Your career roadmap has been generated successfully!",
                "success"
            );

            await loadSavedRoadmaps();

            if (roadmapResult) {
                roadmapResult.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }

        } catch (error) {

            console.error(
                "Career Roadmap Generation Error:",
                error
            );

            showMessage(
                error.message ||
                "Unable to generate your roadmap. Please try again.",
                "error"
            );

        } finally {

            if (generateButton) {
                generateButton.disabled = false;
                generateButton.textContent = "Generate My Roadmap";
            }

        }
    }


    // ========================================
    // RENDER GENERATED ROADMAP
    // ========================================

    function renderRoadmap(roadmap) {

        if (!roadmapResult || !roadmapTimeline) {
            console.error(
                "Roadmap result section or timeline was not found."
            );

            showMessage(
                "Roadmap display elements are missing from the HTML page.",
                "error"
            );

            return;
        }

        const careerGoal =
            roadmap.careerGoal ||
            careerGoalInput?.value.trim() ||
            "Your Career Goal";

        if (resultCareerTitle) {
            resultCareerTitle.textContent =
                `${careerGoal} Roadmap`;
        }

        roadmapTimeline.innerHTML = "";

        const content = roadmap.roadmapContent;

        let steps = [];

        if (Array.isArray(content)) {

            steps = content;

        } else if (typeof content === "string" && content.trim()) {

            steps = content
                .split(/\r?\n/)
                .map(step => step.trim())
                .filter(Boolean);

        }

        if (steps.length === 0) {

            const message = document.createElement("p");

            message.className = "roadmap-empty";
            message.textContent =
                "The roadmap was saved, but no roadmap steps were returned.";

            roadmapTimeline.appendChild(message);

        } else {

            steps.forEach((step, index) => {

                const card = document.createElement("article");

                card.className = "roadmap-step";

                const number = document.createElement("div");

                number.className = "step-number";
                number.textContent = String(index + 1);

                const contentBox = document.createElement("div");

                contentBox.className = "step-content";

                const heading = document.createElement("h3");

                heading.textContent = `Step ${index + 1}`;

                const description = document.createElement("p");

                description.textContent = String(step)
                    .replace(/^\s*(step\s*\d+\s*[:.)-]?|month\s*\d+\s*[:.)-]?)\s*/i, "")
                    .trim();

                contentBox.appendChild(heading);
                contentBox.appendChild(description);

                card.appendChild(number);
                card.appendChild(contentBox);

                roadmapTimeline.appendChild(card);

            });

        }

        roadmapResult.dataset.roadmapId = roadmap.id || "";
        roadmapResult.hidden = false;
        roadmapResult.style.display = "block";
    }


    // ========================================
    // LOAD SAVED ROADMAPS
    // ========================================

    async function loadSavedRoadmaps() {

        if (!savedRoadmapsContainer) {
            return;
        }

        if (!isLoggedIn()) {
            savedRoadmapsContainer.replaceChildren();

            const message = document.createElement("p");

            message.textContent =
                "Please log in to view your saved roadmaps.";

            savedRoadmapsContainer.appendChild(message);

            return;
        }

        const userId = getUserId();

        savedRoadmapsContainer.innerHTML =
            "<p>Loading your saved roadmaps...</p>";

        try {

            const response = await apiRequest(
                `/career-roadmap/user/${encodeURIComponent(userId)}`
            );

            const roadmaps = Array.isArray(response)
                ? response
                : [];

            renderSavedRoadmaps(roadmaps);

        } catch (error) {

            console.error(
                "Load Saved Roadmaps Error:",
                error
            );

            savedRoadmapsContainer.innerHTML = "";

            const message = document.createElement("p");

            message.textContent =
                error.message ||
                "Unable to load saved roadmaps. Please try again.";

            savedRoadmapsContainer.appendChild(message);

        }
    }


    // ========================================
    // RENDER SAVED ROADMAP CARDS
    // ========================================

    function renderSavedRoadmaps(roadmaps) {

        if (!savedRoadmapsContainer) {
            return;
        }

        savedRoadmapsContainer.innerHTML = "";

        if (!roadmaps.length) {

            const message = document.createElement("p");

            message.className = "roadmap-empty";
            message.textContent =
                "No saved roadmaps yet. Generate your first roadmap above.";

            savedRoadmapsContainer.appendChild(message);

            return;
        }

        roadmaps.forEach(roadmap => {

            const card = document.createElement("article");

            card.className = "saved-roadmap-card";

            const title = document.createElement("h3");

            title.textContent =
                roadmap.careerGoal || "Career Roadmap";

            const date = document.createElement("p");

            date.className = "saved-roadmap-date";
            date.textContent = formatDate(roadmap.createdAt);

            const actions = document.createElement("div");

            actions.className = "saved-roadmap-actions";

            const viewButton = document.createElement("button");

            viewButton.type = "button";
            viewButton.textContent = "View Roadmap";
            viewButton.className = "view-roadmap-btn";

            viewButton.addEventListener("click", () => {
                renderRoadmap(roadmap);

                if (roadmapResult) {
                    roadmapResult.scrollIntoView({
                        behavior: "smooth",
                        block: "start"
                    });
                }

                showMessage(
                    "Saved roadmap opened successfully.",
                    "success"
                );
            });

            const deleteButton = document.createElement("button");

            deleteButton.type = "button";
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-roadmap-btn";

            deleteButton.addEventListener("click", () => {
                deleteRoadmap(roadmap.id, deleteButton);
            });

            actions.appendChild(viewButton);
            actions.appendChild(deleteButton);

            card.appendChild(title);
            card.appendChild(date);
            card.appendChild(actions);

            savedRoadmapsContainer.appendChild(card);

        });
    }


    // ========================================
    // DELETE SAVED ROADMAP
    // ========================================

    async function deleteRoadmap(roadmapId, button) {

        if (!roadmapId) {
            showMessage(
                "Roadmap ID is missing. Cannot delete this roadmap.",
                "error"
            );
            return;
        }

        const confirmed = window.confirm(
            "Are you sure you want to delete this roadmap?"
        );

        if (!confirmed) {
            return;
        }

        if (!isLoggedIn()) {
            return;
        }

        if (button) {
            button.disabled = true;
            button.textContent = "Deleting...";
        }

        try {

            await apiRequest(
                `/career-roadmap/${encodeURIComponent(roadmapId)}`,
                {
                    method: "DELETE"
                }
            );

            showMessage(
                "Roadmap deleted successfully.",
                "success"
            );

            if (
                roadmapResult &&
                roadmapResult.dataset.roadmapId === String(roadmapId)
            ) {
                roadmapResult.hidden = true;
                roadmapResult.style.display = "none";
            }

            await loadSavedRoadmaps();

        } catch (error) {

            console.error(
                "Delete Roadmap Error:",
                error
            );

            showMessage(
                error.message ||
                "Unable to delete this roadmap.",
                "error"
            );

            if (button) {
                button.disabled = false;
                button.textContent = "Delete";
            }

        }
    }


    // ========================================
    // FORMAT DATE
    // ========================================

    function formatDate(dateValue) {

        if (!dateValue) {
            return "Date not available";
        }

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "Date not available";
        }

        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }


    // ========================================
    // REFRESH BUTTON
    // ========================================

    if (refreshRoadmapsButton) {

        refreshRoadmapsButton.addEventListener("click", async () => {

            refreshRoadmapsButton.disabled = true;

            try {
                await loadSavedRoadmaps();
            } finally {
                refreshRoadmapsButton.disabled = false;
            }

        });

    }


    // ========================================
    // INITIAL PAGE LOAD
    // ========================================

    if (!getToken() || !getUserId()) {

        showMessage(
            "Your login session is missing. Please log in again.",
            "error"
        );

    } else {

        loadSavedRoadmaps();

    }

});