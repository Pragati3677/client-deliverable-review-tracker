
const Database = require("better-sqlite3");
const path = require("path");

// Database file location
const dbPath = path.join(__dirname, "submissions.db");

// Connect to SQLite
const db = new Database(dbPath);

// Enable foreign keys
db.pragma("foreign_keys = ON");

// Create submissions table
db.exec(`
    CREATE TABLE IF NOT EXISTS submissions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        project_title TEXT NOT NULL,
        github_url TEXT NOT NULL,
        summary TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'Pending'
            CHECK (
                status IN (
                    'Pending',
                    'Approved',
                    'Changes Requested'
                )
            ),
        feedback TEXT DEFAULT '',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

console.log("SQLite database connected successfully!");
console.log("Submissions table created successfully!");

module.exports = db;
