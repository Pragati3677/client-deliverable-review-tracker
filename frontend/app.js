
// ======================================
// DEVELOPER DASHBOARD
// ======================================

// AUTHENTICATION
const token = sessionStorage.getItem("userToken");
const role = sessionStorage.getItem("userRole");

// PAGE ELEMENTS
const submissionForm = document.getElementById("submissionForm");
const formMessage = document.getElementById("formMessage");
const submitButton = document.getElementById("submitButton");
const logoutButton = document.getElementById("developerLogoutButton");
const loadButton = document.getElementById("loadMySubmissions");
const submissionsList = document.getElementById("mySubmissionsList");

// CHECK LOGIN
if (!token || role !== "developer") {
    window.location.href = "login.html";
}

// ======================================
// SUBMIT PROJECT
// ======================================

submissionForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const submissionData = {
        projectTitle: document.getElementById("projectTitle").value.trim(),
        githubUrl: document.getElementById("githubUrl").value.trim(),
        summary: document.getElementById("summary").value.trim()
    };

    formMessage.textContent = "";

    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";

    try {
        const response = await fetch("/api/submissions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(submissionData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Submission failed.");
        }

        formMessage.style.color = "green";
        formMessage.textContent =
            "Project submitted successfully! Status: Pending";

        submissionForm.reset();

        await loadMySubmissions();

    } catch (error) {
        formMessage.style.color = "red";
        formMessage.textContent = error.message;

    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Submit Project";
    }
});

// ======================================
// LOAD MY SUBMISSIONS
// ======================================

async function loadMySubmissions() {

    loadButton.disabled = true;
    loadButton.textContent = "Loading...";

    submissionsList.textContent = "Loading submissions...";

    try {
        const response = await fetch("/api/submissions", {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to load submissions.");
        }

        const submissions = Array.isArray(result.data)
            ? result.data
            : Array.isArray(result.submissions)
                ? result.submissions
                : [];

        submissionsList.replaceChildren();

        if (submissions.length === 0) {
            submissionsList.textContent = "You have not submitted any projects yet.";
            return;
        }

        submissions.forEach((submission) => {

            const card = document.createElement("div");
            card.className = "submission-item";

            const title = document.createElement("h3");
            title.textContent = submission.project_title;

            const summary = document.createElement("p");
            summary.textContent = `Summary: ${submission.summary}`;

            const github = document.createElement("a");
            github.textContent = "Open GitHub Repository";
            github.href = submission.github_url;
            github.target = "_blank";
            github.rel = "noopener noreferrer";

            const status = document.createElement("p");
            status.textContent = `Status: ${submission.status}`;

            const feedback = document.createElement("p");
            feedback.textContent =
                `Reviewer Feedback: ${submission.feedback || "No feedback yet."}`;

            card.append(title, summary, github, status, feedback);

            submissionsList.appendChild(card);
        });

    } catch (error) {
        submissionsList.textContent = error.message;

    } finally {
        loadButton.disabled = false;
        loadButton.textContent = "Refresh Submissions";
    }
}

// REFRESH SUBMISSIONS
loadButton.addEventListener("click", loadMySubmissions);

// ======================================
// DEVELOPER LOGOUT
// ======================================

logoutButton.addEventListener("click", () => {

    sessionStorage.removeItem("userToken");
    sessionStorage.removeItem("userRole");
    sessionStorage.removeItem("userEmail");
    sessionStorage.removeItem("userId");

    window.location.href = "login.html";
});

// ======================================
// INITIALIZE DASHBOARD
// ======================================

if (token && role === "developer") {
    loadMySubmissions();
}
