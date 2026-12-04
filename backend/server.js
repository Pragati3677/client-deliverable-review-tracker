require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const adminRoutes = require("./routes/adminRoutes");

// Import SQLite database
const db = require("./database/db");
const submissionRoutes = require("./routes/submissionRoutes");
const authRoutes = require("./routes/authRoutes");



// Initialize Express
const app = express();


// Middleware
app.use(cors());
app.use(express.json());


// Serve frontend files
app.use(express.static(path.join(__dirname, "../frontend")));
app.use("/api/submissions", submissionRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);

// Health check API
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Client Deliverable Review Tracker API is running!"
    });
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
