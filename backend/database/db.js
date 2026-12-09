
const Database = require("better-sqlite3");
const path = require("path");

// Database file location
// Use Render persistent disk when DB_PATH is configured.
// Otherwise, use the local database file.
const dbPath = process.env.DB_PATH || path.join(__dirname, "submissions.db");

// Connect to SQLite
const db = new Database(dbPath);

// Database configuration
db.pragma("busy_timeout = 5000");
db.pragma("foreign_keys = ON");

// ========================================
// 1. CREATE SUBMISSIONS TABLE
// ========================================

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
        developer_id INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
`);

// Add updated_at column if it does not exist
const columns = db.pragma("table_info(submissions)");

if (!columns.some(column => column.name === "updated_at")) {
    db.exec(`
        ALTER TABLE submissions
        ADD COLUMN updated_at DATETIME;
    `);

    db.exec(`
        UPDATE submissions
        SET updated_at = created_at
        WHERE updated_at IS NULL;
    `);
}

// Add developer_id column (project owner) to older databases
if (!db.pragma("table_info(submissions)").some(column => column.name === "developer_id")) {
    db.exec(`
        ALTER TABLE submissions
        ADD COLUMN developer_id INTEGER;
    `);
}

db.exec(`
    CREATE INDEX IF NOT EXISTS idx_submissions_developer
    ON submissions (developer_id);
`);

// ========================================
// 2. CREATE USERS TABLE
// ========================================

db.exec(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE COLLATE NOCASE,
        password_hash TEXT NOT NULL,

        role TEXT NOT NULL
            CHECK (role IN ('developer', 'reviewer')),

        account_status TEXT NOT NULL DEFAULT 'active'
            CHECK (
                account_status IN (
                    'pending',
                    'active',
                    'rejected'
                )
            ),

        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
`);

console.log("SQLite database connected successfully!");
console.log("Submissions table created successfully!");
console.log("Users table created successfully!");

module.exports = db;
