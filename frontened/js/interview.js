"use strict";

document.addEventListener("DOMContentLoaded", () => {
    /* =========================
       CONFIGURATION
    ========================= */

    const API_BASE_URL =
        typeof window.API_BASE_URL === "string" && window.API_BASE_URL
            ? window.API_BASE_URL.replace(/\/+$/, "")
            : "https://skillvexa-6am8.onrender.com";

    const QUESTIONS_ENDPOINT = `${API_BASE_URL}/interview/questions`;

    /* =========================
       DOM ELEMENTS
    ========================= */

    const elements = {
        categoryFilter: document.getElementById("categoryFilter"),
        difficultyFilter: document.getElementById("difficultyFilter"),
        resetFilters: document.getElementById("resetFilters"),
        clearFiltersButton: document.getElementById("clearFiltersButton"),

        loadingState: document.getElementById("loadingState"),
        errorState: document.getElementById("errorState"),
        errorMessage: document.getElementById("errorMessage"),
        emptyState: document.getElementById("emptyState"),
        emptyTitle: document.getElementById("emptyTitle"),
        emptyMessage: document.getElementById("emptyMessage"),
        retryButton: document.getElementById("retryButton"),

        questionCard: document.getElementById("questionCard"),
        questionCategory: document.getElementById("questionCategory"),
        questionDifficulty: document.getElementById("questionDifficulty"),
        questionCounter: document.getElementById("questionCounter"),
        questionNumber: document.getElementById("questionNumber"),
        questionText: document.getElementById("questionText"),

        progressTrack: document.getElementById("progressTrack"),
        progressBar: document.getElementById("progressBar"),

        answerPanel: document.getElementById("answerPanel"),
        answerText: document.getElementById("answerText"),
        toggleAnswerButton: document.getElementById("toggleAnswerButton"),

        previousButton: document.getElementById("previousButton"),
        nextButton: document.getElementById("nextButton"),

        currentYear: document.getElementById("currentYear")
    };

    /* =========================
       APPLICATION STATE
    ========================= */

    let filteredQuestions = [];
    let currentIndex = 0;
    let isLoading = false;
    let requestController = null;
    let requestNumber = 0;

    /* =========================
       INITIALIZATION
    ========================= */

    if (elements.currentYear) {
        elements.currentYear.textContent = new Date().getFullYear();
    }

    elements.retryButton.addEventListener("click", loadQuestions);

    elements.categoryFilter.addEventListener("change", loadQuestions);
    elements.difficultyFilter.addEventListener("change", loadQuestions);

    elements.resetFilters.addEventListener("click", resetFilters);
    elements.clearFiltersButton.addEventListener("click", resetFilters);

    elements.previousButton.addEventListener("click", showPreviousQuestion);
    elements.nextButton.addEventListener("click", showNextQuestion);
    elements.toggleAnswerButton.addEventListener("click", toggleAnswer);

    // Questions appear only after the user selects a role.
    showSelectionMessage();

    /* =========================
       LOAD QUESTIONS
    ========================= */

    async function loadQuestions() {
        const selectedRole = elements.categoryFilter.value.trim();
        const selectedDifficulty = elements.difficultyFilter.value.trim();

        if (!selectedRole) {
            if (requestController) {
                requestController.abort();
                requestController = null;
            }

            requestNumber++;
            filteredQuestions = [];
            currentIndex = 0;
            showSelectionMessage();
            return;
        }

        if (requestController) {
            requestController.abort();
        }

        requestController = new AbortController();

        const controller = requestController;
        const thisRequest = ++requestNumber;

        isLoading = true;
        showOnlyState("loading");

        elements.errorMessage.textContent =
            "Unable to load interview questions.";

        try {
            const params = new URLSearchParams();
            params.set("role", selectedRole);

            if (selectedDifficulty) {
                params.set("difficulty", selectedDifficulty);
            }

            const token = localStorage.getItem("token");

            const headers = {
                Accept: "application/json"
            };

            if (token) {
                headers.Authorization = `Bearer ${token}`;
            }

            const response = await fetch(
                `${QUESTIONS_ENDPOINT}?${params.toString()}`,
                {
                    method: "GET",
                    headers,
                    signal: controller.signal
                }
            );

            if (thisRequest !== requestNumber) {
                return;
            }

            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error(
                        "Your session may have expired. Please log in again."
                    );
                }

                if (response.status === 403) {
                    throw new Error(
                        "You do not have permission to access these questions."
                    );
                }

                if (response.status === 400) {
                    throw new Error(
                        "The selected role or difficulty was not accepted by the server."
                    );
                }

                throw new Error(
                    `Server request failed (${response.status}).`
                );
            }

            const data = await response.json();

            if (thisRequest !== requestNumber) {
                return;
            }

            if (!Array.isArray(data)) {
                throw new Error(
                    "The server returned an unexpected questions format."
                );
            }

            filteredQuestions = data
                .filter(question =>
                    question &&
                    typeof question === "object" &&
                    question.question != null &&
                    String(question.question).trim() !== ""
                )
                .map(normalizeQuestion);

            currentIndex = 0;

            if (filteredQuestions.length === 0) {
                elements.emptyTitle.textContent = "No questions found";

                elements.emptyMessage.textContent =
                    "No questions were found for this role and difficulty. Try another difficulty.";

                showOnlyState("empty");
                return;
            }

            renderCurrentQuestion();

        } catch (error) {
            if (error.name === "AbortError") {
                return;
            }

            if (thisRequest !== requestNumber) {
                return;
            }

            console.error("Interview preparation error:", error);

            elements.errorMessage.textContent =
                error instanceof TypeError
                    ? "Unable to connect to the backend. Make sure Spring Boot is running and the API is accessible."
                    : error.message;

            showOnlyState("error");

        } finally {
            if (thisRequest === requestNumber) {
                isLoading = false;
            }
        }
    }

    /* =========================
       NORMALIZE BACKEND DATA
    ========================= */

    function normalizeQuestion(question) {
        return {
            id: question.id ?? question.questionId ?? null,

            question: String(question.question ?? "").trim(),

            category: String(question.category ?? "").trim() || "General",

            role: String(question.role ?? "").trim(),

            difficulty:
                String(question.difficulty ?? "Not specified").trim() ||
                "Not specified",

            answer: String(question.answer ?? "").trim()
        };
    }

    /* =========================
       SELECTION MESSAGE
    ========================= */

    function showSelectionMessage() {
        elements.emptyTitle.textContent = "Select your role to begin";

        elements.emptyMessage.textContent =
            "Choose your job role above to view interview questions. You can also select a difficulty.";

        showOnlyState("empty");
    }

    /* =========================
       RESET FILTERS
    ========================= */

    function resetFilters() {
        elements.categoryFilter.value = "";
        elements.difficultyFilter.value = "";

        loadQuestions();
    }

    /* =========================
       RENDER QUESTION
    ========================= */

    function renderCurrentQuestion() {
        if (
            filteredQuestions.length === 0 ||
            currentIndex < 0 ||
            currentIndex >= filteredQuestions.length
        ) {
            showOnlyState("empty");
            return;
        }

        const question = filteredQuestions[currentIndex];

        // Display the selected job role when the backend provides it.
        elements.questionCategory.textContent =
            question.role || question.category;

        elements.questionDifficulty.textContent = question.difficulty;

        elements.questionDifficulty.className =
            `difficulty-badge ${getDifficultyClass(question.difficulty)}`;

        elements.questionCounter.textContent =
            `Question ${currentIndex + 1} of ${filteredQuestions.length}`;

        elements.questionNumber.textContent = `Q${currentIndex + 1}`;

        elements.questionText.textContent = question.question;

        const progress =
            ((currentIndex + 1) / filteredQuestions.length) * 100;

        elements.progressBar.style.width = `${progress}%`;

        elements.progressTrack.setAttribute(
            "aria-valuenow",
            String(Math.round(progress))
        );

        elements.answerPanel.hidden = true;

        if (question.answer) {
            elements.answerText.textContent = question.answer;
            elements.answerText.classList.remove("is-empty");
        } else {
            elements.answerText.textContent =
                "No suggested answer has been added for this question yet.";

            elements.answerText.classList.add("is-empty");
        }

        setAnswerButton(false);

        elements.previousButton.disabled = currentIndex === 0;

        elements.nextButton.disabled =
            currentIndex === filteredQuestions.length - 1;

        showOnlyState("question");
    }

    function getDifficultyClass(difficulty) {
        const value = String(difficulty).toLowerCase();

        if (value === "easy" || value === "beginner") {
            return "easy";
        }

        if (value === "medium" || value === "intermediate") {
            return "medium";
        }

        if (value === "hard" || value === "advanced") {
            return "hard";
        }

        return "";
    }

    /* =========================
       SHOW / HIDE ANSWER
    ========================= */

    function toggleAnswer() {
        const question = filteredQuestions[currentIndex];

        if (!question) {
            return;
        }

        const shouldShow = elements.answerPanel.hidden;

        elements.answerPanel.hidden = !shouldShow;

        setAnswerButton(shouldShow);
    }

    function setAnswerButton(isVisible) {
        if (isVisible) {
            elements.toggleAnswerButton.innerHTML =
                '<i class="fa-solid fa-eye-slash"></i> Hide Answer';

            elements.toggleAnswerButton.setAttribute(
                "aria-expanded",
                "true"
            );
        } else {
            elements.toggleAnswerButton.innerHTML =
                '<i class="fa-solid fa-eye"></i> Show Answer';

            elements.toggleAnswerButton.setAttribute(
                "aria-expanded",
                "false"
            );
        }
    }

    /* =========================
       QUESTION NAVIGATION
    ========================= */

    function showPreviousQuestion() {
        if (currentIndex <= 0) {
            return;
        }

        currentIndex--;
        renderCurrentQuestion();
    }

    function showNextQuestion() {
        if (currentIndex >= filteredQuestions.length - 1) {
            return;
        }

        currentIndex++;
        renderCurrentQuestion();
    }

    /* =========================
       VIEW STATES
    ========================= */

    function showOnlyState(state) {
        elements.loadingState.hidden = state !== "loading";
        elements.errorState.hidden = state !== "error";
        elements.emptyState.hidden = state !== "empty";
        elements.questionCard.hidden = state !== "question";
    }
});