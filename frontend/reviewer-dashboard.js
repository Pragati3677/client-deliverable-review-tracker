
// ======================================
// REVIEWER DASHBOARD
// ======================================

// USER AUTHENTICATION
const token = sessionStorage.getItem("userToken");
const role = sessionStorage.getItem("userRole");

// PAGE ELEMENTS
const submissionList = document.getElementById("reviewerSubmissionList");
const reviewerMessage = document.getElementById("reviewerMessage");
const logoutButton = document.getElementById("reviewerLogoutButton");

// FEEDBACK MODAL ELEMENTS
const feedbackModal = document.getElementById("feedbackModal");
const feedbackInput = document.getElementById("feedbackInput");
const feedbackError = document.getElementById("feedbackError");
const submitFeedbackButton = document.getElementById("submitFeedbackButton");
const cancelFeedbackButton = document.getElementById("cancelFeedbackButton");
const closeFeedbackButton = document.getElementById("closeFeedbackButton");

// APPROVAL MODAL ELEMENTS
const approvalModal = document.getElementById("approvalModal");
const confirmApprovalButton = document.getElementById("confirmApprovalButton");
const cancelApprovalButton = document.getElementById("cancelApprovalButton");
const closeApprovalButton = document.getElementById("closeApprovalButton");

// EXTRA ELEMENTS
const reviewerStats = document.getElementById("reviewerStats");
const submissionSearch = document.getElementById("submissionSearch");
const statusFilter = document.getElementById("statusFilter");
const refreshSubmissionsButton = document.getElementById("refreshSubmissionsButton");

let allSubmissions = [];

// SELECTED SUBMISSION IDs
let selectedSubmissionId = null;
let selectedApprovalId = null;

// ======================================
// CHECK REVIEWER AUTHENTICATION
// ======================================

if (!token || role !== "reviewer") {
    window.location.href = "login.html";
}

const reviewerEmail = sessionStorage.getItem("userEmail");
if (reviewerEmail) {
    document.getElementById("reviewerEmailLabel").textContent = reviewerEmail;
}

function handleSessionExpired() {
    UI.clearUserSession();
    window.location.href = "login.html";
}

// ======================================
// LOAD PROJECT SUBMISSIONS
// ======================================

async function loadSubmissions() {
    submissionList.textContent = "Loading submissions...";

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

        allSubmissions = Array.isArray(result.data)
            ? result.data
            : Array.isArray(result.submissions)
                ? result.submissions
                : [];

        renderStats();
        renderSubmissions();

    } catch (error) {
        UI.setMessage(reviewerMessage, error.message, "error");
        submissionList.textContent = "";
    }
}

function renderStats() {
    const count = (status) =>
        allSubmissions.filter((s) => s.status === status).length;

    reviewerStats.replaceChildren(
        UI.statChip("Total", allSubmissions.length),
        UI.statChip("Pending", count("Pending")),
        UI.statChip("Changes Requested", count("Changes Requested")),
        UI.statChip("Approved", count("Approved"))
    );
}

function renderSubmissions() {

    const query = submissionSearch.value.trim().toLowerCase();
    const filter = statusFilter.value;

    const visible = allSubmissions.filter((submission) => {
        const matchesStatus = filter === "all" || submission.status === filter;
        const matchesSearch =
            !query ||
            String(submission.project_title || "").toLowerCase().includes(query) ||
            String(submission.developer_name || "").toLowerCase().includes(query) ||
            String(submission.summary || "").toLowerCase().includes(query);
        return matchesStatus && matchesSearch;
    });

    submissionList.replaceChildren();

    if (allSubmissions.length === 0) {
        submissionList.appendChild(UI.emptyState("No project submissions found."));
        return;
    }

    if (visible.length === 0) {
        submissionList.appendChild(
            UI.emptyState("No submissions match your search or filter.")
        );
        return;
    }

    visible.forEach((submission) => {

        // CREATE SUBMISSION CARD
        const card = document.createElement("div");
        card.className = "reviewer-card";

        // TITLE + STATUS BADGE
        const top = document.createElement("div");
        top.className = "card-top";

        const title = document.createElement("h4");
        title.textContent = submission.project_title;

        top.append(title, UI.badge(submission.status));

        // DEVELOPER (sent by the API for reviewers)
        if (submission.developer_name) {
            const developer = document.createElement("p");
            developer.className = "meta-text";
            developer.textContent = submission.developer_email
                ? `Developer: ${submission.developer_name} (${submission.developer_email})`
                : `Developer: ${submission.developer_name}`;
            card.appendChild(developer);
        }

        // PROJECT SUMMARY
        const summary = document.createElement("p");
        summary.textContent = `Summary: ${submission.summary}`;

        // PROJECT STATUS
        const status = document.createElement("p");
        status.textContent = `Status: ${submission.status}`;

        // GITHUB LINK
        const github = document.createElement("a");
        github.textContent = "Open GitHub Repository";
        github.href = UI.safeUrl(submission.github_url);
        github.target = "_blank";
        github.rel = "noopener noreferrer";

        card.prepend(top);
        card.append(summary, status, github);

        // OPTIONAL DATE (shown only if the API sends one)
        const date = UI.formatDate(submission.created_at);
        if (date) {
            const submitted = document.createElement("p");
            submitted.className = "meta-text";
            submitted.textContent = `Submitted: ${date}`;
            card.appendChild(submitted);
        }

        // DISPLAY EXISTING FEEDBACK
        if (submission.feedback) {
            const feedback = document.createElement("p");
            feedback.className = "feedback-text";
            feedback.textContent = `Feedback: ${submission.feedback}`;
            card.appendChild(feedback);
        }

        // REVIEW ACTIONS
        if (submission.status !== "Approved") {

            const actions = document.createElement("div");
            actions.className = "card-actions";

            // APPROVE BUTTON
            const approveButton = document.createElement("button");
            approveButton.textContent = "Approve";
            approveButton.type = "button";
            approveButton.className = "btn btn-approve";

            approveButton.addEventListener("click", () => {
                openApprovalModal(submission.id);
            });

            // REQUEST CHANGES BUTTON
            const changeButton = document.createElement("button");
            changeButton.textContent = "Request Changes";
            changeButton.type = "button";
            changeButton.className = "btn btn-warning";

            changeButton.addEventListener("click", () => {
                openFeedbackModal(submission.id);
            });

            actions.append(approveButton, changeButton);
            card.appendChild(actions);
        }

        submissionList.appendChild(card);
    });
}

// Search, filter and manual refresh
submissionSearch.addEventListener("input", renderSubmissions);
statusFilter.addEventListener("change", renderSubmissions);
refreshSubmissionsButton.addEventListener("click", loadSubmissions);

// ======================================
// OPEN FEEDBACK MODAL
// ======================================

function openFeedbackModal(submissionId) {
    selectedSubmissionId = submissionId;

    feedbackInput.value = "";
    feedbackError.textContent = "";

    feedbackModal.classList.add("show");
    feedbackModal.setAttribute("aria-hidden", "false");

    feedbackInput.focus();
}

// ======================================
// CLOSE FEEDBACK MODAL
// ======================================

function closeFeedbackModal() {
    feedbackModal.classList.remove("show");
    feedbackModal.setAttribute("aria-hidden", "true");

    feedbackInput.value = "";
    feedbackError.textContent = "";

    selectedSubmissionId = null;
}

cancelFeedbackButton.addEventListener("click", closeFeedbackModal);
closeFeedbackButton.addEventListener("click", closeFeedbackModal);

// Close feedback popup by clicking outside
feedbackModal.addEventListener("click", (event) => {
    if (event.target === feedbackModal) {
        closeFeedbackModal();
    }
});

// ======================================
// SUBMIT FEEDBACK
// ======================================

submitFeedbackButton.addEventListener("click", async () => {

    const feedback = feedbackInput.value.trim();

    if (!feedback) {
        feedbackError.textContent = "Please enter feedback before submitting.";
        feedbackInput.focus();
        return;
    }

    if (!selectedSubmissionId) {
        feedbackError.textContent = "No project selected.";
        return;
    }

    submitFeedbackButton.disabled = true;
    submitFeedbackButton.textContent = "Submitting...";

    const success = await updateSubmission(
        selectedSubmissionId,
        "Changes Requested",
        feedback
    );

    if (success) {
        closeFeedbackModal();
    }

    submitFeedbackButton.disabled = false;
    submitFeedbackButton.textContent = "Submit Feedback";
});

// ======================================
// OPEN APPROVAL MODAL
// ======================================

function openApprovalModal(submissionId) {
    selectedApprovalId = submissionId;

    approvalModal.classList.add("show");
    approvalModal.setAttribute("aria-hidden", "false");

    confirmApprovalButton.focus();
}

// ======================================
// CLOSE APPROVAL MODAL
// ======================================

function closeApprovalModal() {
    approvalModal.classList.remove("show");
    approvalModal.setAttribute("aria-hidden", "true");

    selectedApprovalId = null;
}

cancelApprovalButton.addEventListener("click", closeApprovalModal);
closeApprovalButton.addEventListener("click", closeApprovalModal);

// Close approval popup by clicking outside
approvalModal.addEventListener("click", (event) => {
    if (event.target === approvalModal) {
        closeApprovalModal();
    }
});

// ======================================
// CONFIRM PROJECT APPROVAL
// ======================================

confirmApprovalButton.addEventListener("click", async () => {

    if (!selectedApprovalId) {
        return;
    }

    confirmApprovalButton.disabled = true;
    confirmApprovalButton.textContent = "Approving...";

    const success = await updateSubmission(
        selectedApprovalId,
        "Approved",
        ""
    );

    if (success) {
        closeApprovalModal();
    }

    confirmApprovalButton.disabled = false;
    confirmApprovalButton.textContent = "Yes, Approve";
});

// ======================================
// ESCAPE KEY FOR BOTH POPUPS
// ======================================

document.addEventListener("keydown", (event) => {

    if (event.key === "Escape") {

        if (feedbackModal.classList.contains("show")) {
            closeFeedbackModal();
        }

        if (approvalModal.classList.contains("show")) {
            closeApprovalModal();
        }
    }
});

// ======================================
// UPDATE SUBMISSION REVIEW
// ======================================

async function updateSubmission(id, status, feedback) {

    try {
        const { response, result } = await UI.apiFetch(
            `/api/submissions/${id}/review`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    status,
                    feedback
                })
            },
            handleSessionExpired
        );

        if (!response.ok) {
            throw new Error(result.message || "Review update failed.");
        }

        UI.setMessage(
            reviewerMessage,
            result.message || "Review updated successfully.",
            "success"
        );

        await loadSubmissions();

        return true;

    } catch (error) {

        UI.setMessage(reviewerMessage, error.message, "error");

        return false;
    }
}

// ======================================
// REVIEWER LOGOUT
// ======================================

logoutButton.addEventListener("click", () => {

    UI.clearUserSession();

    window.location.href = "login.html";
});

// ======================================
// INITIALIZE DASHBOARD
// ======================================

if (token && role === "reviewer") {
    loadSubmissions();
}
