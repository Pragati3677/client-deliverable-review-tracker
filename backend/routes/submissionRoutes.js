const express = require("express");
const router = express.Router();

const {
    createSubmission,
    getSubmissions
} = require("../controllers/submissionController");

// Create a new submission
router.post("/", createSubmission);

// Get all submissions
router.get("/", getSubmissions);

module.exports = router;