// ========================================
// Skillvexa - Skill Gap Analysis
// ========================================

document.addEventListener("DOMContentLoaded", () => {

    const careerGoal = document.getElementById("careerGoal");
    const analyzeBtn = document.getElementById("analyzeBtn");
    const analysisMessage = document.getElementById("analysisMessage");
    const resultSection = document.getElementById("resultSection");
    const careerGoalResult = document.getElementById("careerGoalResult");
    const missingSkills = document.getElementById("missingSkills");
    const recommendations = document.getElementById("recommendations");
    const historyContainer = document.getElementById("historyContainer");


    // ========================================
    // GET LOGGED-IN USER ID
    // ========================================

    function getUserId() {
        const userId = localStorage.getItem("userId");

        if (!userId) {
            console.error("User ID not found in localStorage.");
            return null;
        }

        return userId;
    }


    // ========================================
    // SHOW MESSAGE
    // ========================================

    function showMessage(message, isError = false) {

        if (!analysisMessage) {
            console.log(message);
            return;
        }

        analysisMessage.textContent = message;

        analysisMessage.style.color = isError
            ? "#c0392b"
            : "#607070";
    }


    // ========================================
    // ANALYZE BUTTON
    // ========================================

    if (analyzeBtn) {
        analyzeBtn.addEventListener("click", analyzeSkillGap);
    }


    // ========================================
    // ANALYZE SKILL GAP
    // ========================================

    async function analyzeSkillGap() {

        const selectedCareer = careerGoal?.value.trim();

        if (!selectedCareer) {
            showMessage("Please select your career goal.", true);
            return;
        }

        const userId = getUserId();

        if (!userId) {
            showMessage(
                "User information not found. Please log in again.",
                true
            );
            return;
        }

        const token = localStorage.getItem("token");

        if (!token) {
            showMessage("Your session has expired. Please log in again.", true);
            return;
        }

        if (analyzeBtn) {
            analyzeBtn.disabled = true;
            analyzeBtn.textContent = "Analyzing...";
        }

        showMessage("Analyzing your skill gap...");

        if (resultSection) {
            resultSection.style.display = "none";
        }

        try {

            const result = await apiRequest("/skill-gap/analyze", {
                method: "POST",
                body: JSON.stringify({
                    userId: userId,
                    careerGoal: selectedCareer
                })
            });

            displayResult(result);

            await loadHistory();

            showMessage("Skill gap analysis completed successfully.");

        } catch (error) {

            console.error("Skill gap analysis error:", error);

            showMessage(
                error.message || "Unable to analyze skill gap. Please try again.",
                true
            );

        } finally {

            if (analyzeBtn) {
                analyzeBtn.disabled = false;
                analyzeBtn.textContent = "Analyze";
            }
        }
    }


    // ========================================
    // DISPLAY ANALYSIS RESULT
    // ========================================

    function displayResult(result) {

        if (!result) {
            showMessage("No analysis result was returned.", true);
            return;
        }

        if (resultSection) {
            resultSection.style.display = "block";
        }

        if (careerGoalResult) {
            careerGoalResult.textContent = result.careerGoal || "";
        }

        displayMissingSkills(result.missingSkills);

        if (recommendations) {
            recommendations.textContent =
                result.recommendation ||
                "No recommendations available.";
        }
    }


    // ========================================
    // DISPLAY MISSING SKILLS
    // ========================================

    function displayMissingSkills(skills) {

        if (!missingSkills) {
            return;
        }

        missingSkills.innerHTML = "";

        let skillList = [];

        if (Array.isArray(skills)) {

            skillList = skills
                .map(skill => String(skill).trim())
                .filter(Boolean);

        } else if (typeof skills === "string") {

            skillList = skills
                .split(",")
                .map(skill => skill.trim())
                .filter(Boolean);
        }

        if (skillList.length === 0) {

            const message = document.createElement("p");

            message.textContent =
                "No missing skills found, or no missing skills were returned.";

            message.style.color = "#2B7A78";
            message.style.fontSize = "13px";

            missingSkills.appendChild(message);

            return;
        }

        skillList.forEach(skill => {

            const tag = document.createElement("span");

            tag.className = "skill-tag";
            tag.textContent = skill;

            missingSkills.appendChild(tag);
        });
    }


    // ========================================
    // LOAD ANALYSIS HISTORY
    // ========================================

    async function loadHistory() {

        const userId = getUserId();

        if (!userId) {

            if (historyContainer) {
                historyContainer.innerHTML = `
                    <p class="history-empty">
                        User information not found. Please log in again.
                    </p>
                `;
            }

            return;
        }

        if (!historyContainer) {
            return;
        }

        try {

            const history = await apiRequest(
                `/skill-gap/user/${userId}`
            );

            displayHistory(history);

        } catch (error) {

            console.error("Unable to load skill gap history:", error);

            historyContainer.innerHTML = `
                <p class="history-empty">
                    Unable to load analysis history.
                </p>
            `;
        }
    }


    // ========================================
    // DISPLAY ANALYSIS HISTORY
    // ========================================

    function displayHistory(history) {

        if (!historyContainer) {
            return;
        }

        historyContainer.innerHTML = "";

        if (!Array.isArray(history) || history.length === 0) {

            historyContainer.innerHTML = `
                <p class="history-empty">
                    No analysis history available.
                </p>
            `;

            return;
        }

        const sortedHistory = [...history].sort(
            (a, b) =>
                new Date(b.createdAt || 0) -
                new Date(a.createdAt || 0)
        );

        sortedHistory.forEach(analysis => {

            const card = document.createElement("div");
            card.className = "history-card";

            const header = document.createElement("div");
            header.className = "history-card-header";

            const title = document.createElement("h3");
            title.textContent = analysis.careerGoal || "Career Goal";

            const date = document.createElement("span");
            date.className = "history-date";
            date.textContent = formatDate(analysis.createdAt);

            header.appendChild(title);
            header.appendChild(date);

            const missing = document.createElement("p");
            missing.className = "history-missing";

            const missingLabel = document.createElement("strong");
            missingLabel.textContent = "Missing Skills: ";

            missing.appendChild(missingLabel);
            missing.appendChild(
                document.createTextNode(
                    analysis.missingSkills || "None"
                )
            );

            const recommendation = document.createElement("p");
            recommendation.className = "history-recommendation";

            const recommendationLabel = document.createElement("strong");
            recommendationLabel.textContent = "Recommendations:";

            recommendation.appendChild(recommendationLabel);
            recommendation.appendChild(document.createElement("br"));
            recommendation.appendChild(
                document.createTextNode(
                    analysis.recommendation ||
                    "No recommendations available."
                )
            );

            card.appendChild(header);
            card.appendChild(missing);
            card.appendChild(recommendation);

            historyContainer.appendChild(card);
        });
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
    // INITIAL LOAD
    // ========================================

    loadHistory();

});