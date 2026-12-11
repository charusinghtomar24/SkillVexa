"use strict";

document.addEventListener("DOMContentLoaded", initializeSettings);

async function initializeSettings() {
    console.log("Settings page initialized.");

    if (typeof apiRequest !== "function") {
        console.error(
            "apiRequest is unavailable. Check whether api.js loads before settings.js."
        );

        showMessage(
            "deleteAccountMessage",
            "Application setup error. Please refresh the page.",
            "error"
        );
        return;
    }

    if (typeof requireLogin === "function" && !requireLogin()) {
        return;
    }

    setupAccountSettings();
    setupPasswordChange();
    setupNotificationPreferences();
    setupAccountDeletion();

    await Promise.allSettled([
        loadAccountSettings(),
        loadNotificationPreferences()
    ]);
}

/* =====================================================
   COMMON HELPERS
===================================================== */

function getElement(id) {
    return document.getElementById(id);
}

function showMessage(elementId, message, type = "success") {
    const element = getElement(elementId);

    if (!element) {
        console.warn(`Message element not found: ${elementId}`);
        window.alert(message);
        return;
    }

    element.textContent = message;
    element.style.display = "block";

    element.classList.remove("success", "error");
    element.classList.add(type);
}

function setButtonLoading(button, loading, loadingText = "Please wait...") {
    if (!button) return;

    if (loading) {
        if (!button.dataset.originalText) {
            button.dataset.originalText = button.textContent;
        }

        button.disabled = true;
        button.textContent = loadingText;
    } else {
        button.disabled = false;

        if (button.dataset.originalText) {
            button.textContent = button.dataset.originalText;
            delete button.dataset.originalText;
        }
    }
}

function getErrorMessage(error, fallbackMessage) {
    return error?.message || fallbackMessage;
}

/* =====================================================
   REDIRECT AFTER ACCOUNT DELETION
===================================================== */

function redirectToLogin() {
    localStorage.removeItem("token");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("skillvexaAccountSettings");
    localStorage.removeItem("skillvexaNotificationPreferences");

    // Updated: the authentication page is auth.html.
    // This relative path assumes auth.html is one folder above settings.html.
    window.location.replace("../auth.html");
}

/* =====================================================
   ACCOUNT SETTINGS
===================================================== */

function setupAccountSettings() {
    const form = getElement("accountSettingsForm");

    if (!form || form.dataset.initialized === "true") return;

    form.dataset.initialized = "true";

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const nameInput = getElement("fullName");
        const emailInput = getElement("email");
        const saveButton = form.querySelector('button[type="submit"]');

        const name = nameInput?.value.trim();
        const email = emailInput?.value.trim();

        if (!name) {
            showMessage("accountMessage", "Full name is required.", "error");
            return;
        }

        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showMessage(
                "accountMessage",
                "Enter a valid email address.",
                "error"
            );
            return;
        }

        setButtonLoading(saveButton, true, "Saving...");

        try {
            const updatedUser = await apiRequest("/users/profile", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: name,
                    email: email || null
                })
            });

            if (updatedUser) {
                if (nameInput) {
                    nameInput.value = updatedUser.name || "";
                }

                if (emailInput) {
                    emailInput.value = updatedUser.email || "";
                }

                localStorage.setItem(
                    "skillvexaAccountSettings",
                    JSON.stringify(updatedUser)
                );

                if (updatedUser.email) {
                    localStorage.setItem("userEmail", updatedUser.email);
                }
            }

            showMessage(
                "accountMessage",
                "Account settings updated successfully."
            );
        } catch (error) {
            console.error("Account update failed:", error);

            showMessage(
                "accountMessage",
                getErrorMessage(
                    error,
                    "Unable to update account settings."
                ),
                "error"
            );
        } finally {
            setButtonLoading(saveButton, false);
        }
    });
}

async function loadAccountSettings() {
    try {
        const user = await apiRequest("/users/profile");

        if (!user) return;

        const nameInput = getElement("fullName");
        const emailInput = getElement("email");

        if (nameInput) {
            nameInput.value = user.name || "";
        }

        if (emailInput) {
            emailInput.value = user.email || "";
        }

        if (user.email) {
            localStorage.setItem("userEmail", user.email);
        }

        localStorage.setItem(
            "skillvexaAccountSettings",
            JSON.stringify(user)
        );
    } catch (error) {
        console.error("Unable to load account settings:", error);

        showMessage(
            "accountMessage",
            getErrorMessage(
                error,
                "Unable to load account settings."
            ),
            "error"
        );
    }
}

/* =====================================================
   CHANGE PASSWORD
===================================================== */

function setupPasswordChange() {
    const form = getElement("changePasswordForm");

    if (!form || form.dataset.initialized === "true") return;

    form.dataset.initialized = "true";

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const currentPassword =
            getElement("currentPassword")?.value || "";

        const newPassword =
            getElement("newPassword")?.value || "";

        const confirmPassword =
            getElement("confirmPassword")?.value || "";

        const submitButton = form.querySelector('button[type="submit"]');

        if (!currentPassword || !newPassword || !confirmPassword) {
            showMessage(
                "passwordMessage",
                "Fill in all password fields.",
                "error"
            );
            return;
        }

        if (newPassword.length < 8) {
            showMessage(
                "passwordMessage",
                "New password must contain at least 8 characters.",
                "error"
            );
            return;
        }

        if (newPassword !== confirmPassword) {
            showMessage(
                "passwordMessage",
                "The new passwords do not match.",
                "error"
            );
            return;
        }

        if (currentPassword === newPassword) {
            showMessage(
                "passwordMessage",
                "Your new password must differ from your current password.",
                "error"
            );
            return;
        }

        setButtonLoading(submitButton, true, "Updating...");

        try {
            await apiRequest("/auth/change-password", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    currentPassword: currentPassword,
                    newPassword: newPassword
                })
            });

            form.reset();

            showMessage(
                "passwordMessage",
                "Password changed successfully."
            );
        } catch (error) {
            console.error("Password change failed:", error);

            showMessage(
                "passwordMessage",
                getErrorMessage(
                    error,
                    "Unable to change password."
                ),
                "error"
            );
        } finally {
            setButtonLoading(submitButton, false);
        }
    });
}

/* =====================================================
   NOTIFICATION PREFERENCES
===================================================== */

function setupNotificationPreferences() {
    const form = getElement("notificationPreferencesForm");

    if (!form || form.dataset.initialized === "true") return;

    form.dataset.initialized = "true";

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const saveButton = form.querySelector('button[type="submit"]');

        const preferences = {
            roadmapNotifications:
                getElement("roadmapNotifications")?.checked ?? true,

            interviewNotifications:
                getElement("interviewNotifications")?.checked ?? true,

            platformNotifications:
                getElement("platformNotifications")?.checked ?? true
        };

        setButtonLoading(saveButton, true, "Saving...");

        try {
            const saved = await apiRequest(
                "/users/notification-preferences",
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(preferences)
                }
            );

            const finalPreferences = saved || preferences;

            applyNotificationPreferences(finalPreferences);

            localStorage.setItem(
                "skillvexaNotificationPreferences",
                JSON.stringify(finalPreferences)
            );

            showMessage(
                "notificationMessage",
                "Notification preferences saved successfully."
            );
        } catch (error) {
            console.error(
                "Saving notification preferences failed:",
                error
            );

            showMessage(
                "notificationMessage",
                getErrorMessage(
                    error,
                    "Unable to save preferences."
                ),
                "error"
            );
        } finally {
            setButtonLoading(saveButton, false);
        }
    });
}

async function loadNotificationPreferences() {
    try {
        const preferences = await apiRequest(
            "/users/notification-preferences"
        );

        if (preferences) {
            applyNotificationPreferences(preferences);

            localStorage.setItem(
                "skillvexaNotificationPreferences",
                JSON.stringify(preferences)
            );
        }
    } catch (error) {
        console.error(
            "Unable to load notification preferences:",
            error
        );

        try {
            const cached = localStorage.getItem(
                "skillvexaNotificationPreferences"
            );

            if (cached) {
                applyNotificationPreferences(JSON.parse(cached));
            }
        } catch (cacheError) {
            console.error(
                "Unable to read cached preferences:",
                cacheError
            );
        }

        showMessage(
            "notificationMessage",
            getErrorMessage(
                error,
                "Unable to load notification preferences."
            ),
            "error"
        );
    }
}

function applyNotificationPreferences(preferences) {
    const roadmap = getElement("roadmapNotifications");
    const interview = getElement("interviewNotifications");
    const platform = getElement("platformNotifications");

    if (
        roadmap &&
        typeof preferences.roadmapNotifications === "boolean"
    ) {
        roadmap.checked = preferences.roadmapNotifications;
    }

    if (
        interview &&
        typeof preferences.interviewNotifications === "boolean"
    ) {
        interview.checked = preferences.interviewNotifications;
    }

    if (
        platform &&
        typeof preferences.platformNotifications === "boolean"
    ) {
        platform.checked = preferences.platformNotifications;
    }
}

/* =====================================================
   DELETE ACCOUNT
===================================================== */

function setupAccountDeletion() {
    const button = getElement("deleteAccountBtn");

    if (!button) {
        console.error(
            'Delete Account button not found. Check the HTML id: "deleteAccountBtn".'
        );
        return;
    }

    if (button.dataset.initialized === "true") return;

    button.dataset.initialized = "true";

    if (button.tagName === "BUTTON") {
        button.type = "button";
    }

    console.log("Delete Account button listener attached.");

    button.addEventListener("click", async (event) => {
        event.preventDefault();

        console.log("Delete Account button clicked.");

        if (button.disabled) return;

        const confirmation = window.confirm(
            "Are you sure you want to permanently delete your Skillvexa account?\n\n" +
            "Your account and related data may be permanently deleted."
        );

        if (!confirmation) return;

        const finalConfirmation = window.confirm(
            "Final confirmation: do you really want to permanently delete your account?"
        );

        if (!finalConfirmation) return;

        setButtonLoading(button, true, "Deleting account...");

        try {
            await apiRequest("/users/account", {
                method: "DELETE"
            });

            // Redirect and clear cached authentication only after API success.
            redirectToLogin();
        } catch (error) {
            console.error("Account deletion failed:", error);

            showMessage(
                "deleteAccountMessage",
                getErrorMessage(
                    error,
                    "Unable to delete your account. Please try again."
                ),
                "error"
            );

            setButtonLoading(button, false);
        }
    });
}