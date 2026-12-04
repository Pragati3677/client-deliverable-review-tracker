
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
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

// Add updated_at if it does not exist
const columns = db.pragma("table_info(submissions)");

if (!columns.some(column => column.name === "updated_at")) {
    db.exec(`
        ALTER TABLE submissions
        ADD COLUMN updated_at DATETIME
    `);

    db.exec(`
        UPDATE submissions
        SET updated_at = created_at
        WHERE updated_at IS NULL
    `);
}

console.log("SQLite database connected successfully!");
console.log("Submissions table created successfully!");

module.exports = db;
