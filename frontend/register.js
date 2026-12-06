// REGISTRATION FORM

const registerForm = document.getElementById("registerForm");
const registerMessage = document.getElementById("registerMessage");
const registerButton = document.getElementById("registerButton");
const passwordHint = document.getElementById("passwordHint");

UI.enablePasswordToggles();

// Live password strength hint
document.getElementById("password").addEventListener("input", (event) => {
    const value = event.target.value;
    let score = 0;
    if (value.length >= 8) score++;
    if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++;
    if (/\d/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;

    if (!value) {
        passwordHint.textContent = "Use at least 8 characters.";
    } else {
        passwordHint.textContent =
            `Strength: ${["Weak", "Weak", "Fair", "Good", "Strong"][score]}`;
    }
});

registerForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const role = document.getElementById("role").value;

    UI.setMessage(registerMessage, "");

    if (!fullName || !email || !password || !confirmPassword || !role) {
        UI.setMessage(registerMessage, "All fields are required.", "error");
        return;
    }

    if (password !== confirmPassword) {
        UI.setMessage(registerMessage, "Passwords do not match.", "error");
        return;
    }

    if (password.length < 8) {
        UI.setMessage(
            registerMessage,
            "Password must contain at least 8 characters.",
            "error"
        );
        return;
    }

    registerButton.disabled = true;
    registerButton.textContent = "Creating Account...";

    try {
        const response = await fetch("/api/auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                fullName,
                email,
                password,
                role
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Registration failed.");
        }

        UI.setMessage(
            registerMessage,
            (result.message || "Account created.") + " Redirecting to login...",
            "success"
        );

        setTimeout(() => {
            window.location.href = "login.html";
        }, 1500);

    } catch (error) {
        UI.setMessage(registerMessage, error.message, "error");

    } finally {
        registerButton.disabled = false;
        registerButton.textContent = "Create Account";
    }
});
