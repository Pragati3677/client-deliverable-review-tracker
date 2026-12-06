
// ======================================
// DEVELOPER DASHBOARD
// ======================================

// USER AUTHENTICATION
const token = sessionStorage.getItem("userToken");
const role = sessionStorage.getItem("userRole");

// PAGE ELEMENTS
const submissionForm = document.getElementById("submissionForm");
const formMessage = document.getElementById("formMessage");
const submitButton = document.getElementById("submitButton");
const logoutButton = document.getElementById("developerLogoutButton");
const loadButton = document.getElementById("loadMySubmissions");
const submissionsList = document.getElementById("mySubmissionsList");
const developerStats = document.getElementById("developerStats");
const summaryInput = document.getElementById("summary");
const summaryCounter = document.getElementById("summaryCounter");

// ======================================
// CHECK DEVELOPER AUTHENTICATION
// ======================================

if (!token || role !== "developer") {
    window.location.href = "login.html";
}

const userEmail = sessionStorage.getItem("userEmail");
if (userEmail) {
    document.getElementById("developerEmailLabel").textContent = userEmail;
}

function handleSessionExpired() {
    UI.clearUserSession();
    window.location.href = "login.html";
}

// Live character counter
summaryInput.addEventListener("input", () => {
    summaryCounter.textContent = `${summaryInput.value.length} / 1000`;
});

// ======================================
// SUBMIT PROJECT
// ======================================

submissionForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const projectTitle = document.getElementById("projectTitle").value.trim();
    const githubUrl = document.getElementById("githubUrl").value.trim();
    const summary = summaryInput.value.trim();

    UI.setMessage(formMessage, "");

    if (!projectTitle || !githubUrl || !summary) {
        UI.setMessage(formMessage, "Please fill in all fields.", "error");
        return;
    }

    // Must be a real GitHub repository link (same rule as the server)
    try {
        const url = new URL(githubUrl);
        if (
            url.protocol !== "https:" ||
            url.hostname.toLowerCase() !== "github.com" ||
            !/^\/[^/]+\/[^/]+\/?$/.test(url.pathname)
        ) {
            throw new Error("not a repository link");
        }
    } catch (error) {
        UI.setMessage(
            formMessage,
            "Please enter a valid GitHub repository URL (https://github.com/username/repository).",
            "error"
        );
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";

    try {

        const { response, result } = await UI.apiFetch(
            "/api/submissions",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    projectTitle,
                    githubUrl,
                    summary
                })
            },
            handleSessionExpired
        );

        if (!response.ok) {
            throw new Error(result.message || "Project submission failed.");
        }

        UI.setMessage(
            formMessage,
            result.message || "Project submitted successfully!",
            "success"
        );

        submissionForm.reset();
        summaryCounter.textContent = "0 / 1000";

        await loadMySubmissions();

    } catch (error) {

        UI.setMessage(formMessage, error.message, "error");

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = "Submit Project";
    }
});

// ======================================
// LOAD SUBMISSIONS
// ======================================

function renderStats(submissions) {
    const count = (status) =>
        submissions.filter((s) => s.status === status).length;

    developerStats.replaceChildren(
        UI.statChip("Total", submissions.length),
        UI.statChip("Pending", count("Pending")),
        UI.statChip("Approved", count("Approved")),
        UI.statChip("Changes Requested", count("Changes Requested"))
    );
}

async function loadMySubmissions() {

    loadButton.disabled = true;
    loadButton.textContent = "Loading...";

    submissionsList.textContent = "Loading submissions...";

    try {

        const { response, result } = await UI.apiFetch(
            "/api/submissions",
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            },
            handleSessionExpired
        );

        if (!response.ok) {
            throw new Error(result.message || "Unable to load submissions.");
        }

        const allSubmissions = Array.isArray(result.data)
            ? result.data
            : Array.isArray(result.submissions)
                ? result.submissions
                : [];

        // Show only the logged-in developer's own projects
        const currentUserId = String(sessionStorage.getItem("userId"));
        const submissions = allSubmissions.filter((submission) => {
            const owner = [
                submission.developer_id,
                submission.user_id,
                submission.submitted_by,
                submission.developerId
            ].find((value) => value !== undefined && value !== null);

            // If the API says who owns it, it must be this developer
            return owner === undefined || String(owner) === currentUserId;
        });

        submissionsList.replaceChildren();
        renderStats(submissions);

        if (submissions.length === 0) {
            submissionsList.appendChild(
                UI.emptyState("You have not submitted any projects yet.")
            );
            return;
        }

        submissions.forEach((submission) => {

            // SUBMISSION CARD
            const card = document.createElement("div");
            card.className = "submission-item";

            // TITLE + STATUS BADGE
            const top = document.createElement("div");
            top.className = "card-top";

            const title = document.createElement("h3");
            title.textContent = submission.project_title;

            top.append(title, UI.badge(submission.status));

            // PROJECT SUMMARY
            const summary = document.createElement("p");
            summary.textContent = `Summary: ${submission.summary}`;

            // GITHUB LINK
            const github = document.createElement("a");
            github.textContent = "Open GitHub Repository";
            github.href = UI.safeUrl(submission.github_url);
            github.target = "_blank";
            github.rel = "noopener noreferrer";

            // PROJECT STATUS
            const status = document.createElement("p");
            status.textContent = `Status: ${submission.status}`;

            // REVIEWER FEEDBACK
            const feedback = document.createElement("p");
            feedback.className = "feedback-text";
            feedback.textContent =
                `Reviewer Feedback: ${submission.feedback || "No feedback yet."}`;

            card.append(top, summary, github, status, feedback);

            // EXTRA DETAILS (each shown only if the API sends it)
            const details = [
                ["Project ID", submission.id],
                ["Submitted", UI.formatDate(submission.created_at)],
                ["Last updated", UI.formatDate(submission.updated_at)],
                ["Reviewed on", UI.formatDate(submission.reviewed_at)]
            ].filter(([, value]) => value !== undefined && value !== null && value !== "");

            if (details.length > 0) {
                const meta = document.createElement("div");
                meta.className = "meta-grid";

                details.forEach(([label, value]) => {
                    const item = document.createElement("span");
                    const strong = document.createElement("strong");
                    strong.textContent = `${label}: `;
                    item.append(strong, String(value));
                    meta.appendChild(item);
                });

                card.appendChild(meta);
            }

            submissionsList.appendChild(card);
        });

    } catch (error) {

        submissionsList.textContent = error.message;

    } finally {

        loadButton.disabled = false;
        loadButton.textContent = "Refresh Submissions";
    }
}

// ======================================
// REFRESH SUBMISSIONS
// ======================================

loadButton.addEventListener("click", loadMySubmissions);

// ======================================
// DEVELOPER LOGOUT
// ======================================

logoutButton.addEventListener("click", () => {

    UI.clearUserSession();

    window.location.href = "login.html";
});

// ======================================
// INITIALIZE DASHBOARD
// ======================================

if (token && role === "developer") {
    loadMySubmissions();
}
