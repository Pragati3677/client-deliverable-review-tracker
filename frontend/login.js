// DEVELOPER AND REVIEWER LOGIN

const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const loginButton = document.getElementById("loginButton");

UI.enablePasswordToggles();

// Already logged in? Go straight to the right dashboard.
(function redirectIfLoggedIn() {
    const savedToken = sessionStorage.getItem("userToken");
    const savedRole = sessionStorage.getItem("userRole");

    if (savedToken && savedRole === "developer") {
        window.location.replace("developer-dashboard.html");
    } else if (savedToken && savedRole === "reviewer") {
        window.location.replace("reviewer-dashboard.html");
    }
})();

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    UI.setMessage(loginMessage, "");
    loginButton.disabled = true;
    loginButton.textContent = "Logging in...";

    try {
        const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Login failed.");
        }

        const user = result.user;
        const role = user?.role;

        if (!result.token || !["developer", "reviewer"].includes(role)) {
            throw new Error("Invalid login response.");
        }

        sessionStorage.setItem("userToken", result.token);
        sessionStorage.setItem("userRole", role);
        sessionStorage.setItem("userEmail", user.email);
        sessionStorage.setItem("userId", user.id);

        UI.setMessage(loginMessage, "Login successful! Opening your dashboard...", "success");

        setTimeout(() => {
            if (role === "developer") {
                window.location.href = "developer-dashboard.html";
            } else if (role === "reviewer") {
                window.location.href = "reviewer-dashboard.html";
            }
        }, 1000);

    } catch (error) {
        UI.setMessage(loginMessage, error.message, "error");

    } finally {
        loginButton.disabled = false;
        loginButton.textContent = "Login";
    }
});
