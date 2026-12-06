const db = require("../database/db");
const { validateSubmission } = require("../validation");

// Create a new submission
function createSubmission(req, res) {
    const { projectTitle, githubUrl, summary } = req.body;

    const error = validateSubmission({
        projectTitle,
        githubUrl,
        summary
    });

    if (error) {
        return res.status(400).json({
            success: false,
            message: error
        });
    }

    try {
        const statement = db.prepare(`
            INSERT INTO submissions
            (project_title, github_url, summary, developer_id)
            VALUES (?, ?, ?, ?)
        `);

        // The owner always comes from the verified login token
        const result = statement.run(
            projectTitle.trim(),
            githubUrl.trim(),
            summary.trim(),
            req.user.id
        );

        const submission = db.prepare(`
            SELECT * FROM submissions WHERE id = ?
        `).get(result.lastInsertRowid);

        return res.status(201).json({
            success: true,
            message: "Submission created successfully.",
            data: submission
        });

    } catch (error) {
        console.error("Submission error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create submission."
        });
    }
}
// Get submissions
// Developer -> only their own projects. Reviewer -> every project.
function getSubmissions(req, res) {
    try {
        const baseQuery = `
            SELECT
                s.*,
                u.full_name AS developer_name,
                u.email AS developer_email
            FROM submissions s
            LEFT JOIN users u ON u.id = s.developer_id
        `;

        const submissions = req.user.role === "developer"
            ? db.prepare(`
                ${baseQuery}
                WHERE s.developer_id = ?
                ORDER BY s.created_at DESC, s.id DESC
            `).all(req.user.id)
            : db.prepare(`
                ${baseQuery}
                ORDER BY s.created_at DESC, s.id DESC
            `).all();

        return res.status(200).json({
            success: true,
            count: submissions.length,
            data: submissions
        });

    } catch (error) {
        console.error("Fetch submissions error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch submissions."
        });
    }
}
// Review a submission
function reviewSubmission(req, res) {
    const submissionId = Number(req.params.id);
    const { status, feedback } = req.body;

    // Validate ID
    if (!Number.isInteger(submissionId) || submissionId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid submission ID."
        });
    }

    // Validate status
    if (!["Approved", "Changes Requested"].includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Invalid review status."
        });
    }

    // Feedback is compulsory for change requests
    if (
        status === "Changes Requested" &&
        (typeof feedback !== "string" || !feedback.trim())
    ) {
        return res.status(400).json({
            success: false,
            message: "Feedback is required when requesting changes."
        });
    }

    try {
        const submission = db.prepare(
            "SELECT * FROM submissions WHERE id = ?"
        ).get(submissionId);

        if (!submission) {
            return res.status(404).json({
                success: false,
                message: "Submission not found."
            });
        }

        // Update status while preserving previous feedback
if (status === "Changes Requested") {

    // Save new reviewer feedback
    db.prepare(`
        UPDATE submissions
        SET status = ?,
            feedback = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
    `).run(status, feedback.trim(), submissionId);

} else {

    // Approve submission without deleting previous feedback
    db.prepare(`
        UPDATE submissions
        SET status = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
    `).run(status, submissionId);

}

        const updatedSubmission = db.prepare(
            "SELECT * FROM submissions WHERE id = ?"
        ).get(submissionId);

        return res.status(200).json({
            success: true,
            message: "Submission reviewed successfully.",
            data: updatedSubmission
        });

    } catch (error) {
        console.error("Review error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to review submission."
        });
    }
}

module.exports = { 
    createSubmission,
    getSubmissions,
    reviewSubmission
};