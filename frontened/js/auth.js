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

const DASHBOARD_URL = "/pages/dashboard.html";
const ADMIN_PANEL_URL = "/pages/admin.html";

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
    document.querySelectorAll(".auth-message").forEach(element => {
        element.textContent = "";
        element.className = "auth-message";
    });
}

function showAuthSection(section) {
    [
        loginFormContainer,
        registerFormContainer,
        forgotFormContainer,
        resetFormContainer
    ].forEach(item => {
        if (item) item.style.display = "none";
    });

    if (section) section.style.display = "block";

    clearAuthMessages();
}

function updateAuthHeading(title, subtitle) {
    if (authTitle) authTitle.textContent = title;
    if (authSubtitle) authSubtitle.textContent = subtitle;
}

// ========================================
// LOGIN ROLE SELECTION
// ========================================

const studentLoginOption = document.querySelector("#studentLoginOption");
const adminLoginOption = document.querySelector("#adminLoginOption");
const selectedLoginRole = document.querySelector("#selectedLoginRole");

function selectLoginRole(role) {
    if (selectedLoginRole) selectedLoginRole.value = role;

    if (studentLoginOption) {
        studentLoginOption.classList.toggle("active", role === "USER");
        studentLoginOption.setAttribute("aria-pressed", String(role === "USER"));
    }

    if (adminLoginOption) {
        adminLoginOption.classList.toggle("active", role === "ADMIN");
        adminLoginOption.setAttribute("aria-pressed", String(role === "ADMIN"));
    }

    const loginButton = document.querySelector("#loginBtn");

    if (loginButton) {
        loginButton.textContent =
            role === "ADMIN" ? "Admin Login" : "Student Login";
    }

    clearAuthMessages();
}

studentLoginOption?.addEventListener("click", () => selectLoginRole("USER"));
adminLoginOption?.addEventListener("click", () => selectLoginRole("ADMIN"));

selectLoginRole("USER");

// ========================================
// SHOW REGISTER / LOGIN
// ========================================

showRegisterLink?.addEventListener("click", event => {
    event.preventDefault();

    showAuthSection(registerFormContainer);

    updateAuthHeading(
        "Create Your Account",
        "Start your career journey with Skillvexa."
    );
});

showLoginLink?.addEventListener("click", event => {
    event.preventDefault();

    showAuthSection(loginFormContainer);

    updateAuthHeading(
        "Welcome Back",
        "Your Next Step Starts Here."
    );
});

// ========================================
// SAVE SESSION
// ========================================

function saveUserSession(response, fallbackEmail, fallbackName = "") {
    if (!response || !response.token || response.id == null) {
        throw new Error("Invalid authentication response from server.");
    }

    const role = String(response.role || "").trim().toUpperCase();

    if (!role) {
        throw new Error("Account role was not returned by the server.");
    }

    localStorage.setItem("token", response.token);
    localStorage.setItem("userId", String(response.id));
    localStorage.setItem("userName", response.name || fallbackName);
    localStorage.setItem("userEmail", response.email || fallbackEmail);
    localStorage.setItem("role", role);

    return role;
}

// ========================================
// ROLE-BASED REDIRECT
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

    throw new Error("Unrecognized account role.");
}

// ========================================
// LOGIN
// ========================================

async function loginUser(event) {
    event?.preventDefault();

    const email = document.querySelector("#loginEmail")?.value.trim();
    const password = document.querySelector("#loginPassword")?.value;
    const loginButton = document.querySelector("#loginBtn");

    const selectedRole = selectedLoginRole?.value || "USER";

    if (!email || !password) {
        showAuthMessage("loginMessage", "Please enter your email and password.");
        return;
    }

    if (loginButton) {
        loginButton.disabled = true;
        loginButton.textContent = "Logging in...";
    }

    try {
        const response = await apiRequest("/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password })
        });

        const actualRole = String(response.role || "").trim().toUpperCase();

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
                selectedLoginRole?.value === "ADMIN"
                    ? "Admin Login"
                    : "Student Login";
        }
    }
}

// ========================================
// REGISTER
// Successful registration returns to LOGIN
// ========================================

async function registerUser(event) {
    event?.preventDefault();

    const name = document.querySelector("#registerName")?.value.trim();
    const email = document.querySelector("#registerEmail")?.value.trim();
    const password = document.querySelector("#registerPassword")?.value;
    const confirmPassword = document.querySelector("#confirmPassword")?.value;
    const careerGoal = document.querySelector("#careerGoal")?.value;

    const registerButton = document.querySelector("#registerBtn");

    if (!name || !email || !password || !confirmPassword || !careerGoal) {
        showAuthMessage("registerMessage", "Please fill in all fields.");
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
                name,
                email,
                password,
                confirmPassword,
                careerGoal
            })
        });

        // Registration must not automatically log in the user.
        if (!response || response.id == null) {
            throw new Error("Account creation response was incomplete.");
        }

        // Clear any previous session.
        [
            "token",
            "userId",
            "userName",
            "userEmail",
            "role"
        ].forEach(key => localStorage.removeItem(key));

        // Open login form.
        showAuthSection(loginFormContainer);

        updateAuthHeading(
            "Welcome Back",
            "Your account has been created. Please log in to continue."
        );

        const loginEmail = document.querySelector("#loginEmail");

        if (loginEmail) loginEmail.value = email;

        const loginPassword = document.querySelector("#loginPassword");

        if (loginPassword) loginPassword.value = "";

        showAuthMessage(
            "loginMessage",
            "Account created successfully! Please log in with your password.",
            "success"
        );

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
// FORGOT PASSWORD
// ========================================

const forgotPasswordLink = document.querySelector("#forgotPasswordLink");
const backToLoginFromForgot = document.querySelector("#backToLoginFromForgot");
const backToLoginFromReset = document.querySelector("#backToLoginFromReset");

function returnToLogin() {
    showAuthSection(loginFormContainer);

    updateAuthHeading(
        "Welcome Back",
        "Your Next Step Starts Here."
    );
}

forgotPasswordLink?.addEventListener("click", event => {
    event.preventDefault();

    const loginEmail = document.querySelector("#loginEmail")?.value.trim();
    const forgotEmail = document.querySelector("#forgotEmail");

    if (forgotEmail && loginEmail) forgotEmail.value = loginEmail;

    showAuthSection(forgotFormContainer);

    updateAuthHeading(
        "Password Recovery",
        "Recover access to your Skillvexa account."
    );
});

backToLoginFromForgot?.addEventListener("click", event => {
    event.preventDefault();
    returnToLogin();
});

backToLoginFromReset?.addEventListener("click", event => {
    event.preventDefault();
    returnToLogin();
});

// ========================================
// SEND OTP
// ========================================

const forgotPasswordForm = document.querySelector("#forgotPasswordForm");
const sendOtpButton = document.querySelector("#sendOtpBtn");

forgotPasswordForm?.addEventListener("submit", async event => {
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
            body: JSON.stringify({ email })
        });

        const resetEmail = document.querySelector("#resetEmail");
        if (resetEmail) resetEmail.value = email;

        showAuthSection(resetFormContainer);

        updateAuthHeading(
            "Reset Password",
            "Check your inbox for the verification code."
        );

        showAuthMessage(
            "resetPasswordMessage",
            response.message || "Please check your email for the OTP.",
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

// ========================================
// RESET PASSWORD
// ========================================

const resetPasswordForm = document.querySelector("#resetPasswordForm");
const resetPasswordButton = document.querySelector("#resetPasswordBtn");

resetPasswordForm?.addEventListener("submit", async event => {
    event.preventDefault();

    const email = document.querySelector("#resetEmail")?.value.trim();
    const otp = document.querySelector("#resetOtp")?.value.trim();
    const newPassword = document.querySelector("#newPassword")?.value;
    const confirmPassword =
        document.querySelector("#confirmNewPassword")?.value;

    if (!email || !otp || !newPassword || !confirmPassword) {
        showAuthMessage("resetPasswordMessage", "Please fill in all fields.");
        return;
    }

    if (!/^\d{6}$/.test(otp)) {
        showAuthMessage(
            "resetPasswordMessage",
            "Please enter the six-digit OTP."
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
                email,
                otp,
                newPassword,
                confirmPassword
            })
        });

        showAuthMessage(
            "resetPasswordMessage",
            response.message || "Password reset successfully. Please log in.",
            "success"
        );

        document.querySelector("#resetOtp").value = "";
        document.querySelector("#newPassword").value = "";
        document.querySelector("#confirmNewPassword").value = "";

        setTimeout(() => {
            const loginEmail = document.querySelector("#loginEmail");
            if (loginEmail) loginEmail.value = email;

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

// ========================================
// REMEMBER ME
// ========================================

const rememberedEmail = localStorage.getItem("rememberedEmail");
const loginEmailInput = document.querySelector("#loginEmail");
const rememberMeCheckbox = document.querySelector("#rememberMe");

if (rememberedEmail && loginEmailInput) {
    loginEmailInput.value = rememberedEmail;

    if (rememberMeCheckbox) rememberMeCheckbox.checked = true;
}

rememberMeCheckbox?.addEventListener("change", function () {
    if (!this.checked) {
        localStorage.removeItem("rememberedEmail");
    }
});

// ========================================
// FORM SUBMISSION HANDLERS
// ========================================

const loginForm = document.querySelector("#loginForm");
const registerForm = document.querySelector("#registerForm");

loginForm?.addEventListener("submit", function (event) {
    event.preventDefault();

    const email = loginEmailInput?.value.trim();

    if (rememberMeCheckbox?.checked && email) {
        localStorage.setItem("rememberedEmail", email);
    } else {
        localStorage.removeItem("rememberedEmail");
    }

    loginUser(event);
});

registerForm?.addEventListener("submit", function (event) {
    event.preventDefault();
    registerUser(event);
});