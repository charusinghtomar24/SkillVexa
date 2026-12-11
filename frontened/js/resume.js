const userId = localStorage.getItem("userId");

let selectedFile = null;
let selectedResumeId = null;


// ===============================
// DOM ELEMENTS
// ===============================

const resumeFile =
    document.getElementById("resumeFile");

const dropArea =
    document.getElementById("dropArea");

const selectedFileBox =
    document.getElementById("selectedFile");

const selectedFileName =
    document.getElementById("selectedFileName");

const uploadBtn =
    document.getElementById("uploadBtn");

const cancelFileBtn =
    document.getElementById("cancelFileBtn");

const resumeList =
    document.getElementById("resumeList");

const analysisSection =
    document.getElementById("analysisSection");

const targetRole =
    document.getElementById("targetRole");

const jobDescription =
    document.getElementById("jobDescription");

const analyzeBtn =
    document.getElementById("analyzeBtn");

const analysisLoading =
    document.getElementById("analysisLoading");

const analysisResult =
    document.getElementById("analysisResult");

const analysisHistory =
    document.getElementById("analysisHistory");


// ===============================
// INITIAL LOAD
// ===============================

document.addEventListener(
    "DOMContentLoaded",
    () => {
        loadResumes();
        loadAnalysisHistory();
    }
);


// ===============================
// FILE SELECTION
// ===============================

resumeFile.addEventListener(
    "change",
    (event) => {

        const file =
            event.target.files[0];

        if (!file) {
            return;
        }

        handleSelectedFile(file);
    }
);


function handleSelectedFile(file) {

    if (
        file.type !== "application/pdf"
        && !file.name.toLowerCase().endsWith(".pdf")
    ) {

        alert("Please select a PDF file.");

        resumeFile.value = "";

        return;
    }

    selectedFile = file;

    selectedFileName.textContent =
        file.name;

    selectedFileBox.style.display =
        "flex";
}


// ===============================
// CANCEL SELECTED FILE
// ===============================

cancelFileBtn.addEventListener(
    "click",
    cancelSelectedFile
);


function cancelSelectedFile() {

    selectedFile = null;

    resumeFile.value = "";

    selectedFileName.textContent = "";

    selectedFileBox.style.display =
        "none";
}


// ===============================
// DRAG & DROP
// ===============================

dropArea.addEventListener(
    "dragover",
    (event) => {

        event.preventDefault();

        dropArea.classList.add(
            "drag-over"
        );
    }
);


dropArea.addEventListener(
    "dragleave",
    () => {

        dropArea.classList.remove(
            "drag-over"
        );
    }
);


dropArea.addEventListener(
    "drop",
    (event) => {

        event.preventDefault();

        dropArea.classList.remove(
            "drag-over"
        );

        const file =
            event.dataTransfer.files[0];

        if (!file) {
            return;
        }

        handleSelectedFile(file);
    }
);


// ===============================
// UPLOAD RESUME
// ===============================

uploadBtn.addEventListener(
    "click",
    uploadResume
);


async function uploadResume() {

    if (!selectedFile) {

        alert(
            "Please select a resume first."
        );

        return;
    }

    if (!userId) {

        alert(
            "User session not found. Please login again."
        );

        return;
    }

    uploadBtn.disabled = true;

    uploadBtn.textContent =
        "Uploading...";


    try {

        const formData =
            new FormData();

        formData.append(
            "userId",
            userId
        );

        formData.append(
            "file",
            selectedFile
        );

        const token =
            localStorage.getItem("token");


        const response =
            await fetch(
                "https://skillvexa-6am8.onrender.com/resumes/upload",
                {
                    method: "POST",

                    headers: {
                        Authorization:
                            `Bearer ${token}`
                    },

                    body: formData
                }
            );


        if (!response.ok) {

            throw new Error(
                "Resume upload failed."
            );
        }


        await response.json();


        alert(
            "Resume uploaded successfully."
        );


        selectedFile = null;

        resumeFile.value = "";

        selectedFileName.textContent = "";

        selectedFileBox.style.display =
            "none";


        await loadResumes();

    } catch (error) {

        console.error(error);

        alert(
            error.message
            || "Something went wrong while uploading the resume."
        );

    } finally {

        uploadBtn.disabled = false;

        uploadBtn.textContent =
            "Upload Resume";
    }
}


// ===============================
// LOAD RESUMES
// ===============================

async function loadResumes() {

    if (!userId) {
        return;
    }


    try {

        const resumes =
            await apiRequest(
                `/resumes/user/${userId}`
            );


        resumeList.innerHTML =
            "";


        if (
            !resumes
            || resumes.length === 0
        ) {

            resumeList.innerHTML =
                `<p class="empty-message">
                    No resumes uploaded yet.
                </p>`;

            return;
        }


        resumes.forEach(
            (resume) => {

                const resumeCard =
                    document.createElement(
                        "div"
                    );


                resumeCard.className =
                    "resume-item";


                resumeCard.innerHTML = `

                    <div class="resume-info">

                        <h3>
                            ${escapeHtml(
                                resume.fileName
                            )}
                        </h3>

                        <p>
                            Uploaded:
                            ${
                                resume.uploadedAt
                                    ? formatDate(
                                        resume.uploadedAt
                                    )
                                    : "N/A"
                            }
                        </p>

                    </div>


                    <div class="resume-actions">

                        <button
                            class="view-btn"
                            onclick="viewResume(
                                ${resume.id}
                            )"
                        >
                            View
                        </button>


                        <button
                            class="secondary-btn"
                            onclick="selectResume(
                                ${resume.id}
                            )"
                        >
                            Analyze
                        </button>


                        <button
                            class="delete-btn"
                            onclick="deleteResume(
                                ${resume.id}
                            )"
                        >
                            Delete
                        </button>

                    </div>
                `;


                resumeList.appendChild(
                    resumeCard
                );
            }
        );

    } catch (error) {

        console.error(
            "Error loading resumes:",
            error
        );
    }
}


// ===============================
// VIEW RESUME
// ===============================

function viewResume(resumeId) {

    const token =
        localStorage.getItem("token");


    const url =
        `https://skillvexa-6am8.onrender.com/resumes/view/${resumeId}`;


    fetch(
        url,
        {
            method: "GET",

            headers: {
                Authorization:
                    `Bearer ${token}`
            }
        }
    )
    .then(
        response => {

            if (!response.ok) {

                throw new Error(
                    "Unable to open resume."
                );
            }

            return response.blob();
        }
    )
    .then(
        blob => {

            const fileURL =
                URL.createObjectURL(blob);


            const newWindow =
                window.open(
                    fileURL,
                    "_blank"
                );


            if (!newWindow) {

                throw new Error(
                    "Please allow pop-ups for NOVA."
                );
            }
        }
    )
    .catch(
        error => {

            console.error(
                "View resume error:",
                error
            );

            alert(
                error.message
                || "Unable to open resume."
            );
        }
    );
}


// ===============================
// SELECT RESUME FOR ANALYSIS
// ===============================

function selectResume(resumeId) {

    selectedResumeId =
        resumeId;


    analysisSection.style.display =
        "block";


    analysisResult.style.display =
        "none";


    targetRole.value = "";

    jobDescription.value = "";


    analysisSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });


    targetRole.focus();
}


// ===============================
// ANALYZE RESUME
// ===============================

analyzeBtn.addEventListener(
    "click",
    analyzeResume
);


async function analyzeResume() {

    if (!selectedResumeId) {

        alert(
            "Please select a resume first."
        );

        return;
    }


    const role =
        targetRole.value.trim();


    const jd =
        jobDescription.value.trim();


    if (!role) {

        alert(
            "Please enter your target job role."
        );

        targetRole.focus();

        return;
    }


    analyzeBtn.disabled = true;

    analyzeBtn.textContent =
        "Analyzing...";


    analysisLoading.style.display =
        "flex";


    analysisResult.style.display =
        "none";


    try {

        let endpoint =
            `/analyze/resume`
            + `?path=${encodeURIComponent(
                await getResumePath(
                    selectedResumeId
                )
            )}`
            + `&resumeId=${selectedResumeId}`
            + `&userId=${userId}`
            + `&targetRole=${encodeURIComponent(
                role
            )}`;


        if (jd) {

            endpoint +=
                `&jobDescription=${encodeURIComponent(
                    jd
                )}`;
        }


        const analysis =
            await apiRequest(
                endpoint
            );


        displayAnalysis(
            analysis
        );


        await loadAnalysisHistory();

    } catch (error) {

        console.error(
            "Resume analysis error:",
            error
        );

        alert(
            error.message
            || "Resume analysis failed."
        );

    } finally {

        analysisLoading.style.display =
            "none";


        analyzeBtn.disabled = false;

        analyzeBtn.textContent =
            "Analyze Resume";
    }
}


// ===============================
// GET RESUME PATH
// ===============================

async function getResumePath(
    resumeId
) {

    const resumes =
        await apiRequest(
            `/resumes/user/${userId}`
        );


    const resume =
        resumes.find(
            item =>
                item.id === resumeId
        );


    if (!resume) {

        throw new Error(
            "Resume not found."
        );
    }


    return resume.filePath;
}


// ===============================
// DISPLAY ANALYSIS
// ===============================

function displayAnalysis(
    analysis
) {

    analysisResult.style.display =
        "block";


    document.getElementById(
        "matchScore"
    ).textContent =
        `${analysis.matchScore || 0}%`;


    document.getElementById(
        "resultRole"
    ).textContent =
        analysis.targetRole
        || "-";


    document.getElementById(
        "matchedSkills"
    ).textContent =
        analysis.matchedSkills
        || "No matching skills found.";


    document.getElementById(
        "missingSkills"
    ).textContent =
        analysis.missingSkills
        || "No missing skills.";


    document.getElementById(
        "strengths"
    ).textContent =
        analysis.strengths
        || "-";


    document.getElementById(
        "suggestions"
    ).textContent =
        analysis.suggestions
        || "-";


    analysisResult.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


// ===============================
// ANALYSIS HISTORY
// ===============================

async function loadAnalysisHistory() {

    if (!userId) {
        return;
    }


    try {

        const history =
            await apiRequest(
                `/resume-analysis/user/${userId}`
            );


        analysisHistory.innerHTML =
            "";


        if (
            !history
            || history.length === 0
        ) {

            analysisHistory.innerHTML =
                `<p class="empty-message">
                    No analysis history available.
                </p>`;

            return;
        }


        history
            .slice()
            .reverse()
            .forEach(
                (analysis) => {

                    const item =
                        document.createElement(
                            "div"
                        );


                    item.className =
                        "history-item";


                    item.innerHTML = `

                        <div
                            class="history-summary"
                            style="cursor: pointer;"
                        >

                            <div>

                                <h3>
                                    ${escapeHtml(
                                        analysis.targetRole
                                        || "Unknown Role"
                                    )}
                                </h3>

                                <p>
                                    Match Score:
                                    <strong>
                                        ${
                                            analysis.matchScore
                                            || 0
                                        }%
                                    </strong>
                                </p>

                                <small>
                                    ${
                                        analysis.createdAt
                                            ? formatDate(
                                                analysis.createdAt
                                            )
                                            : "Date unavailable"
                                    }
                                </small>

                            </div>


                            <span
                                class="history-toggle"
                            >
                                View More
                            </span>

                        </div>


                        <div
                            class="history-details"
                            style="display: none;"
                        >

                            <div class="history-detail-card">

                                <h4>
                                    Match Score
                                </h4>

                                <p>
                                    ${
                                        analysis.matchScore
                                        || 0
                                    }%
                                </p>

                            </div>


                            <div class="history-detail-card">

                                <h4>
                                    Target Role
                                </h4>

                                <p>
                                    ${escapeHtml(
                                        analysis.targetRole
                                        || "-"
                                    )}
                                </p>

                            </div>


                            <div class="history-detail-card">

                                <h4>
                                    Matched Skills
                                </h4>

                                <p>
                                    ${
                                        escapeHtml(
                                            analysis.matchedSkills
                                            || "No matching skills found."
                                        )
                                    }
                                </p>

                            </div>


                            <div class="history-detail-card">

                                <h4>
                                    Missing Skills
                                </h4>

                                <p>
                                    ${
                                        escapeHtml(
                                            analysis.missingSkills
                                            || "No missing skills."
                                        )
                                    }
                                </p>

                            </div>


                            <div class="history-detail-card">

                                <h4>
                                    Strengths
                                </h4>

                                <p>
                                    ${
                                        escapeHtml(
                                            analysis.strengths
                                            || "-"
                                        )
                                    }
                                </p>

                            </div>


                            <div class="history-detail-card">

                                <h4>
                                    Suggestions
                                </h4>

                                <p>
                                    ${
                                        escapeHtml(
                                            analysis.suggestions
                                            || "-"
                                        )
                                    }
                                </p>

                            </div>


                            ${
                                analysis.jobDescription
                                    ? `
                                        <div class="history-detail-card">

                                            <h4>
                                                Job Description
                                            </h4>

                                            <p>
                                                ${escapeHtml(
                                                    analysis.jobDescription
                                                )}
                                            </p>

                                        </div>
                                    `
                                    : ""
                            }

                        </div>

                    `;


                    const summary =
                        item.querySelector(
                            ".history-summary"
                        );


                    const details =
                        item.querySelector(
                            ".history-details"
                        );


                    const toggle =
                        item.querySelector(
                            ".history-toggle"
                        );


                    summary.addEventListener(
                        "click",
                        () => {

                            const isOpen =
                                details.style.display
                                !== "none";


                            if (isOpen) {

                                details.style.display =
                                    "none";

                                toggle.textContent =
                                    "View More";

                            } else {

                                details.style.display =
                                    "block";

                                toggle.textContent =
                                    "View Less";
                            }
                        }
                    );


                    analysisHistory.appendChild(
                        item
                    );
                }
            );

    } catch (error) {

        console.error(
            "Error loading analysis history:",
            error
        );
    }
}


// ===============================
// DELETE RESUME
// ===============================

async function deleteResume(
    resumeId
) {

    const confirmed =
        confirm(
            "Are you sure you want to delete this resume?"
        );


    if (!confirmed) {
        return;
    }


    try {

        await apiRequest(
            `/resumes/${resumeId}`,
            {
                method: "DELETE"
            }
        );


        if (
            selectedResumeId === resumeId
        ) {

            selectedResumeId = null;

            analysisSection.style.display =
                "none";

            analysisResult.style.display =
                "none";
        }


        await loadResumes();

    } catch (error) {

        console.error(
            "Delete resume error:",
            error
        );


        alert(
            error.message
            || "Unable to delete resume."
        );
    }
}


// ===============================
// HELPERS
// ===============================

function formatDate(
    dateValue
) {

    const date =
        new Date(dateValue);


    if (isNaN(date.getTime())) {
        return "N/A";
    }


    return date.toLocaleString(
        "en-IN",
        {
            day: "2-digit",
            month: "short",
            year: "numeric",

            hour: "2-digit",
            minute: "2-digit"
        }
    );
}


function escapeHtml(
    value
) {

    if (
        value === null
        || value === undefined
    ) {
        return "";
    }


    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}