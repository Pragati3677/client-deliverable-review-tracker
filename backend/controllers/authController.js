
const db = require("../database/db");
const bcrypt = require("bcrypt");

// REGISTER USER
const registerUser = async (req, res) => {
    try {
        const { fullName, email, password, role } = req.body;

        // 1. Validate required fields
        if (!fullName || !email || !password || !role) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        // 2. Validate name
        if (typeof fullName !== "string" || fullName.trim().length < 2) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid full name."
            });
        }

        // 3. Validate email
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (typeof email !== "string" || !emailPattern.test(email.trim())) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        // 4. Validate password
        if (typeof password !== "string" || password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });
        }

        // 5. Validate role
        if (!["developer", "reviewer"].includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid role selected."
            });
        }

        // 6. Check whether email already exists
        const existingUser = db.prepare(
            "SELECT id FROM users WHERE email = ?"
        ).get(email.trim());

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "This email is already registered."
            });
        }

        // 7. Hash password
        const passwordHash = await bcrypt.hash(password, 12);

        // 8. Reviewer accounts need admin approval
        const accountStatus =
            role === "reviewer" ? "pending" : "active";

        // 9. Save user in database
        const result = db.prepare(`
            INSERT INTO users
            (full_name, email, password_hash, role, account_status)
            VALUES (?, ?, ?, ?, ?)
        `).run(
            fullName.trim(),
            email.trim().toLowerCase(),
            passwordHash,
            role,
            accountStatus
        );

        return res.status(201).json({
            success: true,
            message: role === "reviewer"
                ? "Registration successful. Wait for administrator approval."
                : "Developer registration successful. You can now log in.",
            user: {
                id: result.lastInsertRowid,
                fullName: fullName.trim(),
                email: email.trim().toLowerCase(),
                role,
                accountStatus
            }
        });

    } catch (error) {
        console.error("Registration error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error during registration."
        });
    }
};

// LOGIN USER
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Validate required fields
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        // 2. Find user by email
        const user = db.prepare(
            "SELECT * FROM users WHERE email = ?"
        ).get(email.trim().toLowerCase());

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        // 3. Verify password
        const passwordMatch = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        // 4. Check account status
        if (user.account_status === "pending") {
            return res.status(403).json({
                success: false,
                message: "Your reviewer account is waiting for administrator approval."
            });
        }

        if (user.account_status === "rejected") {
            return res.status(403).json({
                success: false,
                message: "Your account registration has been rejected."
            });
        }

        // 5. Generate login token
        const token = require("jsonwebtoken").sign(
            {
                id: user.id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        // 6. Send successful response
        return res.status(200).json({
            success: true,
            message: "Login successful!",
            token,
            user: {
                id: user.id,
                fullName: user.full_name,
                email: user.email,
                role: user.role,
                accountStatus: user.account_status
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error during login."
        });
    }
};


// ADMIN LOGIN
const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Validate input
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        // 2. Get admin credentials from environment variables
        const adminEmail = process.env.ADMIN_EMAIL;
        const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;

        if (!adminEmail || !adminPasswordHash || !process.env.JWT_SECRET) {
            console.error("Admin credentials or JWT secret are not configured.");

            return res.status(500).json({
                success: false,
                message: "Admin login is not configured."
            });
        }

        // 3. Verify email
        if (email.trim().toLowerCase() !== adminEmail.trim().toLowerCase()) {
            return res.status(401).json({
                success: false,
                message: "Invalid admin email or password."
            });
        }

        // 4. Verify password using bcrypt
        const passwordMatch = await bcrypt.compare(
            password,
            adminPasswordHash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid admin email or password."
            });
        }

        // 5. Generate admin JWT token
        const token = require("jsonwebtoken").sign(
            {
                role: "admin",
                email: adminEmail
            },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        // 6. Return successful response
        return res.status(200).json({
            success: true,
            message: "Admin login successful!",
            token,
            admin: {
                email: adminEmail,
                role: "admin"
            }
        });

    } catch (error) {
        console.error("Admin login error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error during admin login."
        });
    }
};

module.exports = { registerUser, loginUser, adminLogin };
