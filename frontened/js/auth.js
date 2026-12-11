
// ========================================
// Skillvexa Authentication
// Login + Register + Role-Based Redirect
// Forgot Password + Email OTP
// ========================================

const authTitle = document.querySelector("#auth-title");
const authSubtitle = document.querySelector("#auth-subtitle");

const loginFormContainer = document.querySelector(".login-form");
const registerFormContainer = document.querySelector(".register-form");
const forgotFormContainer = document.querySelector("#forgotPasswordSection");
const resetFormContainer = document.querySelector("#resetPasswordSection");

const showRegisterLink = document.querySelector("#showRegister");
const showLoginLink = document.querySelector("#showLogin");

const DASHBOARD_URL = "http://127.0.0.1:5501/pages/dashboard.html";
const ADMIN_PANEL_URL = "http://127.0.0.1:5501/pages/admin.html";

// ========================================
// HELPER FUNCTIONS
// ========================================

function showAuthMessage(elementId, message, type = "error") {
    const element = document.getElementById(elementId);

    if (!element) {
        alert(message);
        return;
    }

    element.textContent = message;
    element.className = "auth-message " + type;
}

function clearAuthMessages() {
    document.querySelectorAll(".auth-message").forEach(function (element) {
        element.textContent = "";
        element.className = "auth-message";
    });
}

function showAuthSection(section) {
    const sections = [
        loginFormContainer,
        registerFormContainer,
        forgotFormContainer,
        resetFormContainer
    ];

    sections.forEach(function (item) {
        if (item) {
            item.style.display = "none";
        }
    });

    if (section) {
        section.style.display = "block";
    }

    clearAuthMessages();
}

function updateAuthHeading(title, subtitle) {
    if (authTitle) {
        authTitle.textContent = title;
    }

    if (authSubtitle) {
        authSubtitle.textContent = subtitle;
    }
}

// ========================================
// STUDENT / ADMIN LOGIN SELECTION
// ========================================

const studentLoginOption = document.querySelector("#studentLoginOption");
const adminLoginOption = document.querySelector("#adminLoginOption");
const selectedLoginRole = document.querySelector("#selectedLoginRole");

function selectLoginRole(role) {
    if (selectedLoginRole) {
        selectedLoginRole.value = role;
    }

    if (studentLoginOption) {
        const isStudent = role === "USER";

        studentLoginOption.classList.toggle("active", isStudent);
        studentLoginOption.setAttribute("aria-pressed", String(isStudent));
    }

    if (adminLoginOption) {
        const isAdmin = role === "ADMIN";

        adminLoginOption.classList.toggle("active", isAdmin);
        adminLoginOption.setAttribute("aria-pressed", String(isAdmin));
    }

    const loginButton = document.querySelector("#loginBtn");

    if (loginButton) {
        loginButton.textContent =
            role === "ADMIN" ? "Admin Login" : "Student Login";
    }

    clearAuthMessages();
}

if (studentLoginOption) {
    studentLoginOption.addEventListener("click", function () {
        selectLoginRole("USER");
    });
}

if (adminLoginOption) {
    adminLoginOption.addEventListener("click", function () {
        selectLoginRole("ADMIN");
    });
}

selectLoginRole("USER");

// ========================================
// SHOW REGISTER FORM
// ========================================

if (showRegisterLink) {
    showRegisterLink.addEventListener("click", function (event) {
        event.preventDefault();

        showAuthSection(registerFormContainer);

        updateAuthHeading(
            "Create Your Account",
            "Start your career journey with Skillvexa."
        );
    });
}

// ========================================
// SHOW LOGIN FORM
// ========================================

if (showLoginLink) {
    showLoginLink.addEventListener("click", function (event) {
        event.preventDefault();

        showAuthSection(loginFormContainer);

        updateAuthHeading(
            "Welcome Back",
            "Your Next Step Starts Here."
        );
    });
}

// ========================================
// SAVE AUTHENTICATION DETAILS
// ========================================

function saveUserSession(response, fallbackEmail, fallbackName = "") {
    if (!response || !response.token || response.id == null) {
        throw new Error("Invalid authentication response from server.");
    }

    const role = String(response.role || "").trim().toUpperCase();

    if (!role) {
        throw new Error(
            "Your account role was not returned by the server."
        );
    }

    localStorage.setItem("token", response.token);
    localStorage.setItem("userId", String(response.id));
    localStorage.setItem("userName", response.name || fallbackName);
    localStorage.setItem("userEmail", response.email || fallbackEmail);
    localStorage.setItem("role", role);

    return role;
}

// ========================================
// REDIRECT BY ROLE
// ========================================

function redirectByRole(role) {
    if (role === "ADMIN") {
        window.location.href = ADMIN_PANEL_URL;
        return;
    }

    if (role === "USER" || role === "STUDENT") {
        window.location.href = DASHBOARD_URL;
        return;
    }

    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("role");

    throw new Error(
        "Your account has an unrecognized role. Please contact the administrator."
    );
}

// ========================================
// LOGIN USER
// ========================================

async function loginUser() {
    const email = document.querySelector("#loginEmail")?.value.trim();
    const password = document.querySelector("#loginPassword")?.value;
    const loginButton = document.querySelector("#loginBtn");

    const selectedRole = selectedLoginRole?.value || "USER";

    if (!email || !password) {
        showAuthMessage(
            "loginMessage",
            "Please enter your email and password."
        );
        return;
    }

    if (loginButton) {
        loginButton.disabled = true;
        loginButton.textContent = "Logging in...";
    }

    try {
        const response = await apiRequest("/auth/login", {
            method: "POST",
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const actualRole = String(response.role || "").trim().toUpperCase();

        // Selected role must match the role returned by the backend.
        if (actualRole !== selectedRole) {
            showAuthMessage(
                "loginMessage",
                selectedRole === "ADMIN"
                    ? "This is not an administrator account. Please select Student Login."
                    : "This is not a student account. Please select Admin Login."
            );
            return;
        }

        saveUserSession(response, email);

        redirectByRole(actualRole);

    } catch (error) {
        console.error("Login Error:", error);

        showAuthMessage(
            "loginMessage",
            error.message || "Login failed. Please check your credentials."
        );
    } finally {
        if (loginButton) {
            loginButton.disabled = false;
            loginButton.textContent =
                (selectedLoginRole?.value || "USER") === "ADMIN"
                    ? "Admin Login"
                    : "Student Login";
        }
    }
}

// ========================================
// REGISTER USER
// ========================================

async function registerUser() {
    const name = document.querySelector("#registerName")?.value.trim();
    const email = document.querySelector("#registerEmail")?.value.trim();
    const password = document.querySelector("#registerPassword")?.value;
    const confirmPassword = document.querySelector("#confirmPassword")?.value;
    const careerGoal = document.querySelector("#careerGoal")?.value;
    const registerButton = document.querySelector("#registerBtn");

    if (!name || !email || !password || !confirmPassword || !careerGoal) {
        showAuthMessage(
            "registerMessage",
            "Please fill in all fields."
        );
        return;
    }

    if (password.length < 8) {
        showAuthMessage(
            "registerMessage",
            "Password must contain at least 8 characters."
        );
        return;
    }

    if (password !== confirmPassword) {
        showAuthMessage(
            "registerMessage",
            "Password and confirm password do not match."
        );
        return;
    }

    if (registerButton) {
        registerButton.disabled = true;
        registerButton.textContent = "Creating Account...";
    }

    try {
        const response = await apiRequest("/auth/register", {
            method: "POST",
            body: JSON.stringify({
                name: name,
                email: email,
                password: password,
                confirmPassword: confirmPassword,
                careerGoal: careerGoal
            })
        });

        const role = String(response.role || "").trim().toUpperCase();

        // A new registration must never grant administrator access.
        if (role === "ADMIN") {
            throw new Error(
                "Unexpected administrator role returned during registration."
            );
        }

        if (role !== "USER" && role !== "STUDENT") {
            throw new Error("The server returned an unrecognized account role.");
        }

        saveUserSession(response, email, name);

        alert("Account created successfully!");

        redirectByRole(role);

    } catch (error) {
        console.error("Registration Error:", error);

        showAuthMessage(
            "registerMessage",
            error.message || "Could not create your account. Please try again."
        );
    } finally {
        if (registerButton) {
            registerButton.disabled = false;
            registerButton.textContent = "Create Account";
        }
    }
}

// ========================================
// FORGOT PASSWORD SCREEN
// ========================================

const forgotPasswordLink = document.querySelector("#forgotPasswordLink");
const backToLoginFromForgot = document.querySelector("#backToLoginFromForgot");
const backToLoginFromReset = document.querySelector("#backToLoginFromReset");

if (forgotPasswordLink) {
    forgotPasswordLink.addEventListener("click", function (event) {
        event.preventDefault();

        const loginEmail = document.querySelector("#loginEmail")?.value.trim();
        const forgotEmail = document.querySelector("#forgotEmail");

        if (forgotEmail && loginEmail) {
            forgotEmail.value = loginEmail;
        }

        showAuthSection(forgotFormContainer);

        updateAuthHeading(
            "Password Recovery",
            "Recover access to your Skillvexa account."
        );
    });
}

function returnToLogin() {
    showAuthSection(loginFormContainer);

    updateAuthHeading(
        "Welcome Back",
        "Your Next Step Starts Here."
    );
}

if (backToLoginFromForgot) {
    backToLoginFromForgot.addEventListener("click", function (event) {
        event.preventDefault();
        returnToLogin();
    });
}

if (backToLoginFromReset) {
    backToLoginFromReset.addEventListener("click", function (event) {
        event.preventDefault();
        returnToLogin();
    });
}

// ========================================
// SEND EMAIL OTP
// POST /auth/forgot-password
// ========================================

const forgotPasswordForm = document.querySelector("#forgotPasswordForm");
const sendOtpButton = document.querySelector("#sendOtpBtn");

if (forgotPasswordForm) {
    forgotPasswordForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const email = document.querySelector("#forgotEmail")?.value.trim();

        if (!email) {
            showAuthMessage(
                "forgotPasswordMessage",
                "Please enter your registered email address."
            );
            return;
        }

        if (sendOtpButton) {
            sendOtpButton.disabled = true;
            sendOtpButton.textContent = "Sending OTP...";
        }

        try {
            const response = await apiRequest("/auth/forgot-password", {
                method: "POST",
                body: JSON.stringify({
                    email: email
                })
            });

            const resetEmail = document.querySelector("#resetEmail");

            if (resetEmail) {
                resetEmail.value = email;
            }

            showAuthSection(resetFormContainer);

            updateAuthHeading(
                "Reset Password",
                "Check your inbox for the verification code."
            );

            showAuthMessage(
                "resetPasswordMessage",
                response.message ||
                    "If an account exists with this email, an OTP may have been sent. Please check your inbox.",
                "info"
            );

        } catch (error) {
            console.error("Send OTP Error:", error);

            showAuthMessage(
                "forgotPasswordMessage",
                error.message || "Unable to send OTP. Please try again."
            );
        } finally {
            if (sendOtpButton) {
                sendOtpButton.disabled = false;
                sendOtpButton.textContent = "Send OTP";
            }
        }
    });
}

// ========================================
// RESET PASSWORD
// POST /auth/reset-password
// ========================================

const resetPasswordForm = document.querySelector("#resetPasswordForm");
const resetPasswordButton = document.querySelector("#resetPasswordBtn");

if (resetPasswordForm) {
    resetPasswordForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const email = document.querySelector("#resetEmail")?.value.trim();
        const otp = document.querySelector("#resetOtp")?.value.trim();
        const newPassword = document.querySelector("#newPassword")?.value;
        const confirmPassword =
            document.querySelector("#confirmNewPassword")?.value;

        if (!email || !otp || !newPassword || !confirmPassword) {
            showAuthMessage(
                "resetPasswordMessage",
                "Please fill in all fields."
            );
            return;
        }

        if (!/^\d{6}$/.test(otp)) {
            showAuthMessage(
                "resetPasswordMessage",
                "Please enter the six-digit OTP sent to your email."
            );
            return;
        }

        if (newPassword.length < 8) {
            showAuthMessage(
                "resetPasswordMessage",
                "Password must contain at least 8 characters."
            );
            return;
        }

        if (newPassword !== confirmPassword) {
            showAuthMessage(
                "resetPasswordMessage",
                "New password and confirm password do not match."
            );
            return;
        }

        if (resetPasswordButton) {
            resetPasswordButton.disabled = true;
            resetPasswordButton.textContent = "Resetting Password...";
        }

        try {
            const response = await apiRequest("/auth/reset-password", {
                method: "POST",
                body: JSON.stringify({
                    email: email,
                    otp: otp,
                    newPassword: newPassword,
                    confirmPassword: confirmPassword
                })
            });

            showAuthMessage(
                "resetPasswordMessage",
                response.message ||
                    "Password reset successfully. Please log in with your new password.",
                "success"
            );

            // Clear sensitive fields after successful reset.
            document.querySelector("#resetOtp").value = "";
            document.querySelector("#newPassword").value = "";
            document.querySelector("#confirmNewPassword").value = "";

            setTimeout(function () {
                const loginEmail = document.querySelector("#loginEmail");

                if (loginEmail) {
                    loginEmail.value = email;
                }

                returnToLogin();
            }, 1800);

        } catch (error) {
            console.error("Reset Password Error:", error);

            showAuthMessage(
                "resetPasswordMessage",
                error.message || "Unable to reset password. Please try again."
            );
        } finally {
            if (resetPasswordButton) {
                resetPasswordButton.disabled = false;
                resetPasswordButton.textContent = "Reset Password";
            }
        }
    });
}

// ========================================
// REMEMBER ME
// ========================================

const rememberedEmail = localStorage.getItem("rememberedEmail");
const loginEmailInput = document.querySelector("#loginEmail");
const rememberMeCheckbox = document.querySelector("#rememberMe");

if (rememberedEmail && loginEmailInput) {
    loginEmailInput.value = rememberedEmail;

    if (rememberMeCheckbox) {
        rememberMeCheckbox.checked = true;
    }
}

if (rememberMeCheckbox && loginEmailInput) {
    rememberMeCheckbox.addEventListener("change", function () {
        if (!rememberMeCheckbox.checked) {
            localStorage.removeItem("rememberedEmail");
        }
    });
}

const loginForm = document.querySelector("#loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function () {
        const email = loginEmailInput?.value.trim();

        if (rememberMeCheckbox?.checked && email) {
            localStorage.setItem("rememberedEmail", email);
        } else {
            localStorage.removeItem("rememberedEmail");
        }
    });
}

