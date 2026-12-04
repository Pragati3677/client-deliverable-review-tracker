
const db = require("../database/db");

// 1. GET ALL REVIEWER REQUESTS
function getReviewerRequests(req, res) {
    try {
        const reviewers = db.prepare(`
            SELECT
                id,
                full_name,
                email,
                role,
                account_status,
                created_at
            FROM users
            WHERE role = 'reviewer'
            ORDER BY created_at DESC
        `).all();

        return res.status(200).json({
            success: true,
            count: reviewers.length,
            data: reviewers
        });

    } catch (error) {
        console.error("Fetch reviewer requests error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch reviewer requests."
        });
    }
}


// 2. APPROVE OR REJECT REVIEWER
function updateReviewerStatus(req, res) {
    try {
        const reviewerId = Number(req.params.id);
        const { status } = req.body;

        // Validate reviewer ID
        if (!Number.isInteger(reviewerId) || reviewerId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid reviewer ID."
            });
        }

        // Validate requested status
        if (!["active", "rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be active or rejected."
            });
        }

        // Find reviewer
        const reviewer = db.prepare(`
            SELECT * FROM users
            WHERE id = ? AND role = 'reviewer'
        `).get(reviewerId);

        if (!reviewer) {
            return res.status(404).json({
                success: false,
                message: "Reviewer not found."
            });
        }

        // Only pending requests can be reviewed
        if (reviewer.account_status !== "pending") {
            return res.status(409).json({
                success: false,
                message: "This reviewer request has already been processed."
            });
        }

        // Update reviewer account status
        db.prepare(`
            UPDATE users
            SET account_status = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `).run(status, reviewerId);

        return res.status(200).json({
            success: true,
            message: status === "active"
                ? "Reviewer approved successfully."
                : "Reviewer rejected successfully.",
            data: {
                id: reviewer.id,
                fullName: reviewer.full_name,
                email: reviewer.email,
                role: reviewer.role,
                accountStatus: status
            }
        });

    } catch (error) {
        console.error("Update reviewer status error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update reviewer status."
        });
    }
}


// EXPORT ADMIN FUNCTIONS
module.exports = {
    getReviewerRequests,
    updateReviewerStatus
};
