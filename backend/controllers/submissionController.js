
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
            (project_title, github_url, summary)
            VALUES (?, ?, ?)
        `);

        const result = statement.run(
            projectTitle.trim(),
            githubUrl.trim(),
            summary.trim()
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
// Get all submissions
function getSubmissions(req, res) {
    try {
        const submissions = db.prepare(`
            SELECT *
            FROM submissions
            ORDER BY created_at DESC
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

module.exports = { 
    createSubmission,
    getSubmissions
};
