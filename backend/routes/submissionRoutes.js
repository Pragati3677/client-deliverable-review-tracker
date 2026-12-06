const express = require("express");
const router = express.Router();

const { verifyUser, requireRole } = require("../middleware/authMiddleware");

const {
    createSubmission,
    getSubmissions,
    reviewSubmission
} = require("../controllers/submissionController");

// API 1: Create submission (developers only)
router.post("/", verifyUser, requireRole("developer"), createSubmission);

// API 2: Get submissions
// Developers get only their own projects, reviewers get all projects
router.get("/", verifyUser, getSubmissions);

// API 3: Review submission (reviewers only)
router.patch("/:id/review", verifyUser, requireRole("reviewer"), reviewSubmission);

module.exports = router;
