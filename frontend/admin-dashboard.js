const reviewerList = document.getElementById("reviewerList");
const dashboardMessage = document.getElementById("adminDashboardMessage");
const logoutButton = document.getElementById("adminLogoutButton");
const adminStats = document.getElementById("adminStats");
const reviewerSearch = document.getElementById("reviewerSearch");
const reviewerFilters = document.getElementById("reviewerFilters");

const adminToken = sessionStorage.getItem("adminToken");

let allReviewers = [];
let activeFilter = "all";

// Check whether the admin is logged in
if (!adminToken) {
    window.location.href = "admin-login.html";
}

const adminEmail = sessionStorage.getItem("adminEmail");
if (adminEmail) {
    document.getElementById("adminEmailLabel").textContent = `Signed in as ${adminEmail}`;
}

// Session expired -> back to login
function handleAdminSessionExpired() {
    UI.clearAdminSession();
    window.location.href = "admin-login.html";
}

// Load reviewer accounts
async function loadReviewers() {
    reviewerList.textContent = "Loading reviewer accounts...";
    UI.setMessage(dashboardMessage, "");

    try {
        const { response, result } = await UI.apiFetch(
            "/api/admin/reviewers",
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${adminToken}`
                }
            },
            handleAdminSessionExpired
        );

        if (!response.ok) {
            throw new Error(result.message || "Unable to load reviewers.");
        }

        allReviewers = result.data || [];
        renderStats();
        renderReviewers();

    } catch (error) {
        UI.setMessage(dashboardMessage, error.message, "error");
        reviewerList.textContent = "";
    }
}

function renderStats() {
    const count = (status) =>
        allReviewers.filter((r) => r.account_status === status).length;

    adminStats.replaceChildren(
        UI.statChip("Total", allReviewers.length),
        UI.statChip("Pending", count("pending")),
        UI.statChip("Active", count("active")),
        UI.statChip("Rejected", count("rejected"))
    );
}

function renderReviewers() {
    const query = reviewerSearch.value.trim().toLowerCase();

    const visible = allReviewers.filter((reviewer) => {
        const matchesFilter =
            activeFilter === "all" || reviewer.account_status === activeFilter;
        const matchesSearch =
            !query ||
            String(reviewer.full_name || "").toLowerCase().includes(query) ||
            String(reviewer.email || "").toLowerCase().includes(query);
        return matchesFilter && matchesSearch;
    });

    reviewerList.replaceChildren();

    if (allReviewers.length === 0) {
        reviewerList.appendChild(UI.emptyState("No reviewer accounts found."));
        return;
    }

    if (visible.length === 0) {
        reviewerList.appendChild(UI.emptyState("No reviewers match your search or filter."));
        return;
    }

    visible.forEach((reviewer) => {
        const card = document.createElement("div");
        card.className = "reviewer-card";

        const top = document.createElement("div");
        top.className = "card-top";

        const name = document.createElement("h4");
        name.textContent = reviewer.full_name;

        top.append(name, UI.badge(reviewer.account_status));

        const email = document.createElement("p");
        email.textContent = `Email: ${reviewer.email}`;

        const status = document.createElement("p");
        status.textContent = `Status: ${reviewer.account_status}`;

        card.append(top, email, status);

        if (reviewer.account_status === "pending") {
            const actions = document.createElement("div");
            actions.className = "card-actions";

            const approveButton = document.createElement("button");
            approveButton.type = "button";
            approveButton.className = "btn btn-approve";
            approveButton.textContent = "Approve";
            approveButton.addEventListener("click", () => {
                updateReviewerStatus(reviewer.id, "active");
            });

            const rejectButton = document.createElement("button");
            rejectButton.type = "button";
            rejectButton.className = "btn btn-reject";
            rejectButton.textContent = "Reject";
            rejectButton.addEventListener("click", () => {
                updateReviewerStatus(reviewer.id, "rejected");
            });

            actions.append(approveButton, rejectButton);
            card.appendChild(actions);
        }

        reviewerList.appendChild(card);
    });
}

// Approve or reject a reviewer
async function updateReviewerStatus(reviewerId, status) {
    const action = status === "active" ? "approve" : "reject";

    if (!confirm(`Are you sure you want to ${action} this reviewer?`)) {
        return;
    }

    try {
        const { response, result } = await UI.apiFetch(
            `/api/admin/reviewers/${reviewerId}/status`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${adminToken}`
                },
                body: JSON.stringify({ status })
            },
            handleAdminSessionExpired
        );

        if (!response.ok) {
            throw new Error(result.message || "Unable to update reviewer.");
        }

        UI.setMessage(dashboardMessage, `Reviewer ${action}d successfully.`, "success");

        loadReviewers();

    } catch (error) {
        UI.setMessage(dashboardMessage, error.message, "error");
    }
}

// Search + filter events
reviewerSearch.addEventListener("input", renderReviewers);

reviewerFilters.addEventListener("click", (event) => {
    const tab = event.target.closest(".filter-tab");
    if (!tab) return;

    activeFilter = tab.dataset.filter;
    reviewerFilters.querySelectorAll(".filter-tab").forEach((t) =>
        t.classList.toggle("active", t === tab)
    );
    renderReviewers();
});

// Admin logout
logoutButton.addEventListener("click", function () {
    UI.clearAdminSession();

    window.location.href = "admin-login.html";
});

// Load reviewers when the page opens
if (adminToken) {
    loadReviewers();
}
