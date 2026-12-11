document.addEventListener("DOMContentLoaded", async function () {

    // ==================================================
    // AUTHENTICATION
    // ==================================================

    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "../auth.html";
        return;
    }


    // ==================================================
    // PROFILE ELEMENTS
    // ==================================================

    const editProfileButton = document.querySelector("#edit-profile-btn");
    const editProfileSection = document.querySelector("#edit-profile-section");
    const profileEditForm = document.querySelector("#profile-edit-form");
    const cancelProfileEdit = document.querySelector("#cancel-profile-edit");

    const editName = document.querySelector("#edit-name");
    const editEmail = document.querySelector("#edit-email");
    const editPhone = document.querySelector("#edit-phone");
    const editCareerGoal = document.querySelector("#edit-career-goal");


    // ==================================================
    // EDUCATION ELEMENTS
    // ==================================================

    const educationList = document.querySelector("#education-list");
    const addEducationButton = document.querySelector("#add-education-btn");
    const educationFormContainer =
        document.querySelector("#education-form-container");
    const educationForm = document.querySelector("#education-form");
    const cancelEducationButton =
        document.querySelector("#cancel-education-btn");
    const educationFormTitle =
        document.querySelector("#education-form-title");


    // ==================================================
    // SKILLS ELEMENTS
    // ==================================================

    const skillsList = document.querySelector("#skills-list");
    const addSkillButton = document.querySelector("#add-skill-btn");
    const skillFormContainer =
        document.querySelector("#skill-form-container");
    const skillForm = document.querySelector("#skill-form");
    const cancelSkillButton =
        document.querySelector("#cancel-skill-btn");

    const skillNameInput =
        document.querySelector("#skill-name");

    const skillCategoryInput =
        document.querySelector("#skill-category");

    const skillProficiencyInput =
        document.querySelector("#skill-proficiency");

    const skillFormTitle =
        document.querySelector("#skill-form-title");


    // ==================================================
    // SMALL HELPER
    // ==================================================

    function getElementValue(selector) {
        const element = document.querySelector(selector);

        if (!element) {
            return "";
        }

        return element.value || "";
    }


    // ==================================================
    // LOAD EVERYTHING
    // ==================================================

    await loadUserProfile();
    await loadEducation();
    await loadSkills();


    // ==================================================
    // PROFILE BUTTON EVENTS
    // ==================================================

    if (editProfileButton) {

        editProfileButton.addEventListener("click", function () {

            if (!editProfileSection) {
                return;
            }

            editProfileSection.style.display = "block";

            editProfileSection.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

        });

    }


    if (cancelProfileEdit) {

        cancelProfileEdit.addEventListener("click", function () {

            if (editProfileSection) {
                editProfileSection.style.display = "none";
            }

        });

    }


    if (profileEditForm) {

        profileEditForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            await updateProfile();

        });

    }


    // ==================================================
    // EDUCATION BUTTON EVENTS
    // ==================================================

    if (addEducationButton) {

        addEducationButton.addEventListener("click", function () {

            openEducationForm();

        });

    }


    if (cancelEducationButton) {

        cancelEducationButton.addEventListener("click", function () {

            closeEducationForm();

        });

    }


    if (educationForm) {

        educationForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            await saveEducation();

        });

    }


    // ==================================================
    // SKILL BUTTON EVENTS
    // ==================================================

    if (addSkillButton) {

        addSkillButton.addEventListener("click", function () {

            openSkillForm();

        });

    }


    if (cancelSkillButton) {

        cancelSkillButton.addEventListener("click", function () {

            closeSkillForm();

        });

    }


    if (skillForm) {

        skillForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            await saveSkill();

        });

    }


    // ==================================================
    // LOAD USER PROFILE
    // ==================================================

    async function loadUserProfile() {

        try {

            const user = await apiRequest(
                "/users/profile",
                {
                    method: "GET"
                }
            );


            if (!user) {
                throw new Error("User profile data not found.");
            }


            // ------------------------------------------
            // Display Profile
            // ------------------------------------------

            const profileName =
                document.querySelector("#profile-name");

            const profileEmail =
                document.querySelector("#profile-email");

            const profilePhone =
                document.querySelector("#profile-phone");

            const profileCareerGoal =
                document.querySelector("#profile-career-goal");


            if (profileName) {
                profileName.textContent =
                    user.name || "Not available";
            }


            if (profileEmail) {
                profileEmail.textContent =
                    user.email || "Not available";
            }


            if (profilePhone) {
                profilePhone.textContent =
                    user.phone || "Not available";
            }


            if (profileCareerGoal) {
                profileCareerGoal.textContent =
                    user.careerGoal || "Not specified";
            }


            // ------------------------------------------
            // Fill Edit Form
            // ------------------------------------------

            if (editName) {
                editName.value = user.name || "";
            }


            if (editEmail) {
                editEmail.value = user.email || "";
            }


            if (editPhone) {
                editPhone.value = user.phone || "";
            }


            if (editCareerGoal) {
                editCareerGoal.value =
                    user.careerGoal || "";
            }


            // ------------------------------------------
            // Local Storage
            // ------------------------------------------

            if (user.id !== undefined && user.id !== null) {

                localStorage.setItem(
                    "userId",
                    String(user.id)
                );

            }


            localStorage.setItem(
                "userName",
                user.name || ""
            );


            localStorage.setItem(
                "userEmail",
                user.email || ""
            );


            console.log(
                "Profile loaded successfully:",
                user
            );


        } catch (error) {

            console.error(
                "Profile Load Error:",
                error
            );


            if (error && error.message) {

                alert(
                    error.message
                );

            } else {

                alert(
                    "Unable to load profile. Please login again."
                );

            }

        }

    }


    // ==================================================
    // UPDATE PROFILE
    // ==================================================

    async function updateProfile() {

        const name =
            editName
                ? editName.value.trim()
                : "";

        const email =
            editEmail
                ? editEmail.value.trim()
                : "";

        const phone =
            editPhone
                ? editPhone.value.trim()
                : "";

        const careerGoal =
            editCareerGoal
                ? editCareerGoal.value.trim()
                : "";


        if (!name) {

            alert(
                "Please enter your full name."
            );

            return;
        }


        if (!email) {

            alert(
                "Please enter your email address."
            );

            return;
        }


        try {

            const updatedUser =
                await apiRequest(
                    "/users/profile",
                    {
                        method: "PUT",

                        body: JSON.stringify({
                            name: name,
                            email: email,
                            phone: phone,
                            careerGoal: careerGoal
                        })
                    }
                );


            if (!updatedUser) {
                throw new Error(
                    "Profile update failed."
                );
            }


            // ------------------------------------------
            // Update Display
            // ------------------------------------------

            const profileName =
                document.querySelector("#profile-name");

            const profileEmail =
                document.querySelector("#profile-email");

            const profilePhone =
                document.querySelector("#profile-phone");

            const profileCareerGoal =
                document.querySelector("#profile-career-goal");


            if (profileName) {

                profileName.textContent =
                    updatedUser.name ||
                    "Not available";

            }


            if (profileEmail) {

                profileEmail.textContent =
                    updatedUser.email ||
                    "Not available";

            }


            if (profilePhone) {

                profilePhone.textContent =
                    updatedUser.phone ||
                    "Not available";

            }


            if (profileCareerGoal) {

                profileCareerGoal.textContent =
                    updatedUser.careerGoal ||
                    "Not specified";

            }


            // ------------------------------------------
            // Update Local Storage
            // ------------------------------------------

            if (
                updatedUser.id !== undefined &&
                updatedUser.id !== null
            ) {

                localStorage.setItem(
                    "userId",
                    String(updatedUser.id)
                );

            }


            localStorage.setItem(
                "userName",
                updatedUser.name || ""
            );


            localStorage.setItem(
                "userEmail",
                updatedUser.email || ""
            );


            // ------------------------------------------
            // Update Form
            // ------------------------------------------

            if (editName) {
                editName.value =
                    updatedUser.name || "";
            }


            if (editEmail) {
                editEmail.value =
                    updatedUser.email || "";
            }


            if (editPhone) {
                editPhone.value =
                    updatedUser.phone || "";
            }


            if (editCareerGoal) {
                editCareerGoal.value =
                    updatedUser.careerGoal || "";
            }


            alert(
                "Profile updated successfully."
            );


            if (editProfileSection) {

                editProfileSection.style.display =
                    "none";

            }


        } catch (error) {

            console.error(
                "Profile Update Error:",
                error
            );


            alert(
                error.message ||
                "Unable to update profile."
            );

        }

    }


    // ==================================================
    // LOAD EDUCATION
    // ==================================================

    async function loadEducation() {

        if (!educationList) {
            return;
        }


        educationList.innerHTML =
            "<p>Loading education details...</p>";


        try {

            const educationData =
                await apiRequest(
                    "/education",
                    {
                        method: "GET"
                    }
                );


            educationList.innerHTML = "";


            if (
                !Array.isArray(educationData) ||
                educationData.length === 0
            ) {

                showNoEducation();

                return;
            }


            educationData.forEach(function (education) {

                createEducationCard(education);

            });


        } catch (error) {

            console.error(
                "Education Load Error:",
                error
            );


            educationList.innerHTML =
                "<p>Unable to load education details.</p>";

        }

    }


    // ==================================================
    // CREATE EDUCATION CARD
    // ==================================================

    function createEducationCard(education) {

        const card =
            document.createElement("div");

        card.className =
            "education-card";


        const info =
            document.createElement("div");

        info.className =
            "education-info";


        const degree =
            document.createElement("h3");

        degree.textContent =
            education.degree ||
            "Not specified";


        const college =
            document.createElement("p");

        college.innerHTML =
            '<i class="fa-solid fa-building-columns"></i> ';

        college.appendChild(
            document.createTextNode(
                education.collegeName ||
                "Not specified"
            )
        );


        const years =
            document.createElement("p");

        years.innerHTML =
            '<i class="fa-solid fa-calendar"></i> ';

        years.appendChild(
            document.createTextNode(
                (education.startYear || "N/A") +
                " - " +
                (education.endYear || "Present")
            )
        );


        const percentage =
            document.createElement("p");

        percentage.innerHTML =
            '<i class="fa-solid fa-percent"></i> ';


        let percentageText =
            "Not specified";


        if (
            education.percentage !== null &&
            education.percentage !== undefined &&
            education.percentage !== ""
        ) {

            percentageText =
                String(education.percentage) + "%";

        }


        percentage.appendChild(
            document.createTextNode(
                percentageText
            )
        );


        info.appendChild(degree);
        info.appendChild(college);
        info.appendChild(years);
        info.appendChild(percentage);


        // ------------------------------------------
        // Buttons
        // ------------------------------------------

        const actions =
            document.createElement("div");

        actions.className =
            "education-card-actions";


        const editButton =
            document.createElement("button");

        editButton.type =
            "button";

        editButton.className =
            "edit-education-btn";

        editButton.innerHTML =
            '<i class="fa-solid fa-pen"></i> Edit';


        editButton.addEventListener(
            "click",
            async function () {

                await editEducation(
                    education.id
                );

            }
        );


        const deleteButton =
            document.createElement("button");

        deleteButton.type =
            "button";

        deleteButton.className =
            "delete-education-btn";

        deleteButton.innerHTML =
            '<i class="fa-solid fa-trash"></i> Delete';


        deleteButton.addEventListener(
            "click",
            async function () {

                await deleteEducation(
                    education.id
                );

            }
        );


        actions.appendChild(editButton);
        actions.appendChild(deleteButton);


        card.appendChild(info);
        card.appendChild(actions);


        educationList.appendChild(card);

    }


    // ==================================================
    // NO EDUCATION
    // ==================================================

    function showNoEducation() {

        educationList.innerHTML = "";


        const container =
            document.createElement("div");

        container.className =
            "no-education";


        const icon =
            document.createElement("i");

        icon.className =
            "fa-solid fa-graduation-cap";


        const text =
            document.createElement("p");

        text.textContent =
            "No education details added yet.";


        container.appendChild(icon);
        container.appendChild(text);


        educationList.appendChild(container);

    }


    // ==================================================
    // OPEN EDUCATION FORM
    // ==================================================

    function openEducationForm(education = null) {

        if (!educationFormContainer) {
            return;
        }


        educationFormContainer.style.display =
            "block";


        const educationId =
            document.querySelector("#education-id");

        const educationDegree =
            document.querySelector("#education-degree");

        const educationCollege =
            document.querySelector("#education-college");

        const educationStartYear =
            document.querySelector("#education-start-year");

        const educationEndYear =
            document.querySelector("#education-end-year");

        const educationPercentage =
            document.querySelector("#education-percentage");


        if (education) {

            if (educationFormTitle) {

                educationFormTitle.textContent =
                    "Edit Education";

            }


            if (educationId) {
                educationId.value =
                    education.id || "";
            }


            if (educationDegree) {
                educationDegree.value =
                    education.degree || "";
            }


            if (educationCollege) {
                educationCollege.value =
                    education.collegeName || "";
            }


            if (educationStartYear) {
                educationStartYear.value =
                    education.startYear || "";
            }


            if (educationEndYear) {
                educationEndYear.value =
                    education.endYear || "";
            }


            if (educationPercentage) {
                educationPercentage.value =
                    education.percentage ?? "";
            }


        } else {

            if (educationFormTitle) {

                educationFormTitle.textContent =
                    "Add New Education";

            }


            if (educationForm) {
                educationForm.reset();
            }


            if (educationId) {
                educationId.value = "";
            }

        }


        educationFormContainer.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    }


    // ==================================================
    // CLOSE EDUCATION FORM
    // ==================================================

    function closeEducationForm() {

        if (educationFormContainer) {

            educationFormContainer.style.display =
                "none";

        }


        if (educationForm) {
            educationForm.reset();
        }


        const educationId =
            document.querySelector("#education-id");


        if (educationId) {
            educationId.value = "";
        }


        if (educationFormTitle) {

            educationFormTitle.textContent =
                "Add New Education";

        }

    }


    // ==================================================
    // SAVE EDUCATION
    // ==================================================

    async function saveEducation() {

        const educationId =
            getElementValue("#education-id");

        const degree =
            getElementValue("#education-degree").trim();

        const collegeName =
            getElementValue("#education-college").trim();

        const startYear =
            getElementValue("#education-start-year");

        const endYear =
            getElementValue("#education-end-year");

        const percentage =
            getElementValue("#education-percentage");


        if (
            !degree ||
            !collegeName ||
            !startYear
        ) {

            alert(
                "Please fill Degree, College Name and Start Year."
            );

            return;
        }


        const education = {

            degree: degree,

            collegeName: collegeName,

            startYear: Number(startYear),

            endYear:
                endYear !== ""
                    ? Number(endYear)
                    : null,

            percentage:
                percentage !== ""
                    ? Number(percentage)
                    : null

        };


        try {

            let response;


            if (educationId) {

                response =
                    await apiRequest(
                        "/education/" + educationId,
                        {
                            method: "PUT",

                            body:
                                JSON.stringify(
                                    education
                                )
                        }
                    );


                console.log(
                    "Education updated:",
                    response
                );


                alert(
                    "Education updated successfully."
                );


            } else {

                response =
                    await apiRequest(
                        "/education",
                        {
                            method: "POST",

                            body:
                                JSON.stringify(
                                    education
                                )
                        }
                    );


                console.log(
                    "Education added:",
                    response
                );


                alert(
                    "Education added successfully."
                );

            }


            closeEducationForm();

            await loadEducation();


        } catch (error) {

            console.error(
                "Education Save Error:",
                error
            );


            alert(
                error.message ||
                "Unable to save education."
            );

        }

    }


    // ==================================================
    // EDIT EDUCATION
    // ==================================================

    async function editEducation(id) {

        if (
            id === undefined ||
            id === null ||
            id === ""
        ) {

            alert(
                "Invalid education ID."
            );

            return;
        }


        try {

            const educationData =
                await apiRequest(
                    "/education",
                    {
                        method: "GET"
                    }
                );


            if (!Array.isArray(educationData)) {

                throw new Error(
                    "Invalid education data received from server."
                );

            }


            const education =
                educationData.find(
                    function (item) {

                        return String(item.id) ===
                            String(id);

                    }
                );


            if (!education) {

                alert(
                    "Education record not found."
                );

                return;
            }


            openEducationForm(
                education
            );


        } catch (error) {

            console.error(
                "Edit Education Error:",
                error
            );


            alert(
                error.message ||
                "Unable to edit education."
            );

        }

    }


    // ==================================================
    // DELETE EDUCATION
    // ==================================================

    async function deleteEducation(id) {

        const confirmed =
            window.confirm(
                "Are you sure you want to delete this education record?"
            );


        if (!confirmed) {
            return;
        }


        try {

            await apiRequest(
                "/education/" + id,
                {
                    method: "DELETE"
                }
            );


            alert(
                "Education deleted successfully."
            );


            await loadEducation();


        } catch (error) {

            console.error(
                "Delete Education Error:",
                error
            );


            alert(
                error.message ||
                "Unable to delete education."
            );

        }

    }


    // ==================================================
    // LOAD SKILLS
    // ==================================================

    async function loadSkills() {

        if (!skillsList) {
            return;
        }


        skillsList.innerHTML =
            "<p>Loading skills...</p>";


        try {

            const skills =
                await apiRequest(
                    "/skills",
                    {
                        method: "GET"
                    }
                );


            skillsList.innerHTML = "";


            if (
                !Array.isArray(skills) ||
                skills.length === 0
            ) {

                showNoSkills();

                return;
            }


            skills.forEach(function (skill) {

                createSkillCard(skill);

            });


        } catch (error) {

            console.error(
                "Skills Load Error:",
                error
            );


            skillsList.innerHTML =
                "<p>Unable to load skills.</p>";

        }

    }


    // ==================================================
    // CREATE SKILL CARD
    // ==================================================

    function createSkillCard(skill) {

        const card =
            document.createElement("div");

        card.className =
            "skill-card";


        const info =
            document.createElement("div");

        info.className =
            "skill-info";


        const name =
            document.createElement("h3");

        name.textContent =
            skill.skillName ||
            "Unnamed Skill";


        const category =
            document.createElement("span");

        category.textContent =
            skill.category ||
            "General";


        info.appendChild(name);
        info.appendChild(category);


        // ------------------------------------------
        // Proficiency
        // ------------------------------------------

        const proficiency =
            document.createElement("div");

        proficiency.className =
            "proficiency";


        const strong =
            document.createElement("strong");

        strong.textContent =
            "Proficiency: ";


        proficiency.appendChild(strong);


        proficiency.appendChild(
            document.createTextNode(
                skill.proficiency ||
                "Not specified"
            )
        );


        // ------------------------------------------
        // Actions
        // ------------------------------------------

        const actions =
            document.createElement("div");

        actions.className =
            "skill-card-actions";


        const editButton =
            document.createElement("button");

        editButton.type =
            "button";

        editButton.className =
            "edit-skill-btn";

        editButton.innerHTML =
            '<i class="fa-solid fa-pen"></i> Edit';


        editButton.addEventListener(
            "click",
            async function () {

                await editSkill(
                    skill.id
                );

            }
        );


        const deleteButton =
            document.createElement("button");

        deleteButton.type =
            "button";

        deleteButton.className =
            "delete-skill-btn";

        deleteButton.innerHTML =
            '<i class="fa-solid fa-trash"></i> Delete';


        deleteButton.addEventListener(
            "click",
            async function () {

                await deleteSkill(
                    skill.id
                );

            }
        );


        actions.appendChild(editButton);
        actions.appendChild(deleteButton);


        card.appendChild(info);
        card.appendChild(proficiency);
        card.appendChild(actions);


        skillsList.appendChild(card);

    }


    // ==================================================
    // NO SKILLS
    // ==================================================

    function showNoSkills() {

        skillsList.innerHTML = "";


        const container =
            document.createElement("div");

        container.className =
            "no-skills";


        const icon =
            document.createElement("i");

        icon.className =
            "fa-solid fa-code";


        const text =
            document.createElement("p");

        text.textContent =
            "No skills added yet.";


        container.appendChild(icon);
        container.appendChild(text);


        skillsList.appendChild(container);

    }


    // ==================================================
    // OPEN SKILL FORM
    // ==================================================

    function openSkillForm(skill = null) {

        if (!skillFormContainer) {
            return;
        }


        skillFormContainer.style.display =
            "block";


        if (skill) {

            if (skillFormTitle) {

                skillFormTitle.textContent =
                    "Edit Skill";

            }


            if (skillNameInput) {

                skillNameInput.value =
                    skill.skillName || "";

            }


            if (skillCategoryInput) {

                skillCategoryInput.value =
                    skill.category || "";

            }


            if (skillProficiencyInput) {

                skillProficiencyInput.value =
                    skill.proficiency ||
                    "Intermediate";

            }


            if (skillForm) {

                skillForm.dataset.editId =
                    String(skill.id);

            }


        } else {

            if (skillFormTitle) {

                skillFormTitle.textContent =
                    "Add New Skill";

            }


            if (skillForm) {
                skillForm.reset();

                delete skillForm.dataset.editId;
            }


            if (skillProficiencyInput) {

                skillProficiencyInput.value =
                    "Intermediate";

            }

        }


        skillFormContainer.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    }


    // ==================================================
    // CLOSE SKILL FORM
    // ==================================================

    function closeSkillForm() {

        if (skillFormContainer) {

            skillFormContainer.style.display =
                "none";

        }


        if (skillForm) {

            skillForm.reset();

            delete skillForm.dataset.editId;

        }


        if (skillFormTitle) {

            skillFormTitle.textContent =
                "Add New Skill";

        }

    }


    // ==================================================
    // EDIT SKILL
    // ==================================================

    async function editSkill(id) {

        if (
            id === undefined ||
            id === null ||
            id === ""
        ) {

            alert(
                "Invalid skill ID."
            );

            return;
        }


        try {

            const skills =
                await apiRequest(
                    "/skills",
                    {
                        method: "GET"
                    }
                );


            if (!Array.isArray(skills)) {

                throw new Error(
                    "Invalid skills data received from server."
                );

            }


            const skill =
                skills.find(
                    function (item) {

                        return String(item.id) ===
                            String(id);

                    }
                );


            if (!skill) {

                alert(
                    "Skill record not found."
                );

                return;
            }


            openSkillForm(
                skill
            );


        } catch (error) {

            console.error(
                "Edit Skill Error:",
                error
            );


            alert(
                error.message ||
                "Unable to edit skill."
            );

        }

    }


    // ==================================================
    // SAVE / UPDATE SKILL
    // ==================================================

    async function saveSkill() {

        const skillName =
            skillNameInput
                ? skillNameInput.value.trim()
                : "";


        const category =
            skillCategoryInput
                ? skillCategoryInput.value.trim()
                : "";


        const proficiency =
            skillProficiencyInput
                ? skillProficiencyInput.value
                : "";


        if (!skillName) {

            alert(
                "Please enter skill name."
            );

            return;
        }


        if (!category) {

            alert(
                "Please enter skill category."
            );

            return;
        }


        if (!proficiency) {

            alert(
                "Please select proficiency level."
            );

            return;
        }


        const skill = {

            skillName: skillName,

            category: category,

            proficiency: proficiency

        };


        try {

            const editId =
                skillForm
                    ? skillForm.dataset.editId
                    : "";


            if (editId) {

                const response =
                    await apiRequest(
                        "/skills/" + editId,
                        {
                            method: "PUT",

                            body:
                                JSON.stringify(
                                    skill
                                )
                        }
                    );


                console.log(
                    "Skill updated:",
                    response
                );


                alert(
                    "Skill updated successfully."
                );


            } else {

                const response =
                    await apiRequest(
                        "/skills",
                        {
                            method: "POST",

                            body:
                                JSON.stringify(
                                    skill
                                )
                        }
                    );


                console.log(
                    "Skill added:",
                    response
                );


                alert(
                    "Skill added successfully."
                );

            }


            closeSkillForm();

            await loadSkills();


        } catch (error) {

            console.error(
                "Skill Save/Update Error:",
                error
            );


            alert(
                error.message ||
                "Unable to save/update skill."
            );

        }

    }


    // ==================================================
    // DELETE SKILL
    // ==================================================

    async function deleteSkill(id) {

        const confirmed =
            window.confirm(
                "Are you sure you want to delete this skill?"
            );


        if (!confirmed) {
            return;
        }


        try {

            await apiRequest(
                "/skills/" + id,
                {
                    method: "DELETE"
                }
            );


            alert(
                "Skill deleted successfully."
            );


            await loadSkills();


        } catch (error) {

            console.error(
                "Delete Skill Error:",
                error
            );


            alert(
                error.message ||
                "Unable to delete skill."
            );

        }

    }


});