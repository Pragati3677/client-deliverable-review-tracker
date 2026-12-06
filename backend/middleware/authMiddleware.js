
const jwt = require("jsonwebtoken");
const db = require("../database/db");

// VERIFY ADMIN AUTHENTICATION
function verifyAdmin(req, res, next) {
    try {
        // Get token from Authorization header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Access denied. Admin token is required."
            });
        }

        const token = authHeader.split(" ")[1];

        // Verify token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Check admin role
        if (decoded.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Access denied. Admin permission required."
            });
        }

        // Store verified admin information
        req.admin = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired admin token."
        });
    }
}

// VERIFY DEVELOPER / REVIEWER AUTHENTICATION
function verifyUser(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Access denied. Please log in."
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Only developers and reviewers use these routes
        if (!["developer", "reviewer"].includes(decoded.role)) {
            return res.status(403).json({
                success: false,
                message: "Access denied for this account type."
            });
        }

        // Make sure the account still exists and is still active
        const user = db.prepare(
            "SELECT id, role, account_status FROM users WHERE id = ?"
        ).get(decoded.id);

        if (!user || user.account_status !== "active") {
            return res.status(401).json({
                success: false,
                message: "Your account is no longer active. Please log in again."
            });
        }

        // Trust the database role, not only the token
        req.user = { id: user.id, role: user.role };

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token. Please log in again."
        });
    }
}

// ALLOW ONLY CERTAIN ROLES (use after verifyUser)
function requireRole(...allowedRoles) {
    return function (req, res, next) {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Access denied. ${allowedRoles.join(" or ")} permission required.`
            });
        }
        next();
    };
}

module.exports = { verifyAdmin, verifyUser, requireRole };
