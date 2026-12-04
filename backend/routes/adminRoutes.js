
const express = require("express");
const router = express.Router();

const { verifyAdmin } = require("../middleware/authMiddleware");

const {
    getReviewerRequests,
    updateReviewerStatus
} = require("../controllers/adminController");

// View reviewer registration requests
router.get("/reviewers", verifyAdmin, getReviewerRequests);

// Approve or reject a reviewer
router.patch(
    "/reviewers/:id/status",
    verifyAdmin,
    updateReviewerStatus
);

module.exports = router;
