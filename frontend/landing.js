// ======================================
// LANDING PAGE
// Shows the right buttons for guests and logged-in users.
// ======================================

const landingToken = sessionStorage.getItem("userToken");
const landingRole = sessionStorage.getItem("userRole");
const landingEmail = sessionStorage.getItem("userEmail");

const dashboardPages = {
    developer: "developer-dashboard.html",
    reviewer: "reviewer-dashboard.html"
};

const dashboardUrl = dashboardPages[landingRole];

if (landingToken && dashboardUrl) {
    document.getElementById("navGuest").hidden = true;
    document.getElementById("heroGuest").hidden = true;
    document.getElementById("navUser").hidden = false;
    document.getElementById("heroUser").hidden = false;

    document.getElementById("navDashboardLink").href = dashboardUrl;
    document.getElementById("heroDashboardLink").href = dashboardUrl;

    if (landingEmail) {
        document.getElementById("welcomeNote").textContent =
            `Signed in as ${landingEmail} (${landingRole})`;
    }

    document.getElementById("landingLogoutButton").addEventListener("click", () => {
        UI.clearUserSession();
        window.location.reload();
    });
}

// Footer year
document.getElementById("footerYear").textContent = new Date().getFullYear();
