// ADMIN LOGIN FORM
const adminLoginForm = document.getElementById("adminLoginForm");
const adminLoginMessage = document.getElementById("adminLoginMessage");
const adminLoginButton = document.getElementById("adminLoginButton");

UI.enablePasswordToggles();

// Already logged in as admin? Skip the login page.
if (sessionStorage.getItem("adminToken")) {
    window.location.replace("admin-dashboard.html");
}

adminLoginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("adminEmail").value.trim();
    const password = document.getElementById("adminPassword").value;

    adminLoginButton.disabled = true;
    adminLoginButton.textContent = "Logging in...";

    UI.setMessage(adminLoginMessage, "");

    try {
        const response = await fetch("/api/auth/admin/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Admin login failed.");
        }

        // Store admin token for the current browser tab
        sessionStorage.setItem("adminToken", result.token);
        sessionStorage.setItem("adminEmail", result.admin.email);

        UI.setMessage(adminLoginMessage, "Login successful! Opening dashboard...", "success");

        // Redirect to Admin Dashboard
        window.location.href = "admin-dashboard.html";

    } catch (error) {
        UI.setMessage(adminLoginMessage, error.message, "error");

    } finally {
        adminLoginButton.disabled = false;
        adminLoginButton.textContent = "Login as Admin";
    }
});
