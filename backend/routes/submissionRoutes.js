const express = require("express");
const router = express.Router();

const {
    createSubmission,
    getSubmissions,
    reviewSubmission
} = require("../controllers/submissionController");

// API 1: Create submission
router.post("/", createSubmission);

// API 2: Get all submissions
router.get("/", getSubmissions);

// API 3: Review submission
router.patch("/:id/review", reviewSubmission);

module.exports = router;