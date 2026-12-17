
const express = require("express");
const bcrypt = require("bcrypt");
const db = require("./db");

const router = express.Router();

// USER REGISTRATION
router.post("/register", (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({
            message: "Please fill all fields"
        });
    }

    if (password.length < 8) {
        return res.status(400).json({
            message: "Password must be at least 8 characters"
        });
    }

    const checkSql = "SELECT * FROM users WHERE email = ?";

    db.query(checkSql, [email], async (err, result) => {

        if (err) {
            console.error(err);
            return res.status(500).json({
                message: "Database error"
            });
        }

        if (result.length > 0) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        try {
            const hashedPassword = await bcrypt.hash(password, 10);

            const insertSql = `
                INSERT INTO users (name, email, password_hash)
                VALUES (?, ?, ?)
            `;

            db.query(
                insertSql,
                [name, email, hashedPassword],
                (err, insertResult) => {

                    if (err) {
                        console.error(err);

                        return res.status(500).json({
                            message: "Registration failed"
                        });
                    }

                    const newUserId = insertResult.insertId;

                    // AUTOMATICALLY ENROLL USER IN ALL COURSES
                    const enrollmentSql = `
                        INSERT INTO enrollments
                        (user_id, course_id, progress, completed)

                        SELECT ?, course_id, 0, 0
                        FROM courses
                    `;

                    db.query(
                        enrollmentSql,
                        [newUserId],
                        (err, enrollmentResult) => {

                            if (err || enrollmentResult.affectedRows === 0) {

                                console.error("Enrollment error:", err);

                                // Remove newly created user if enrollment fails
                                db.query(
                                    "DELETE FROM users WHERE user_id = ?",
                                    [newUserId]
                                );

                                return res.status(500).json({
                                    message: "Course enrollment failed"
                                });
                            }

                            res.status(201).json({
                                message: "Registration successful!",
                                user_id: newUserId,
                                enrolled_courses: enrollmentResult.affectedRows
                            });
                        }
                    );
                }
            );

        } catch (error) {
            console.error(error);

            res.status(500).json({
                message: "Something went wrong"
            });
        }
    });
});


// USER LOGIN
router.post("/login", (req, res) => {

    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: "Please enter email and password"
        });
    }

    const sql = "SELECT * FROM users WHERE email = ?";

    db.query(sql, [email], async (err, result) => {

        if (err) {
            console.error("LOGIN DATABASE ERROR:", err);

            return res.status(500).json({
                message: "Database error"
            });
        }

        if (result.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        try {
            const user = result[0];

            const match = await bcrypt.compare(
                password,
                user.password_hash
            );

            if (!match) {
                return res.status(401).json({
                    message: "Invalid email or password"
                });
            }

            res.json({
                message: "Login successful!",
                user: {
                    user_id: user.user_id,
                    name: user.name,
                    email: user.email
                }
            });

        } catch (error) {
            console.error(error);

            res.status(500).json({
                message: "Login failed"
            });
        }
    });
});

// GET LOGGED-IN USER PROFILE
router.get("/profile/:userId", (req, res) => {
    const userId = req.params.userId;

    const sql = `
        SELECT user_id, name, email
        FROM users
        WHERE user_id = ?
    `;

    db.query(sql, [userId], (err, result) => {
        if (err) {
            console.error("PROFILE DATABASE ERROR:", err);

            return res.status(500).json({
                message: "Unable to fetch profile"
            });
        }

        if (result.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json({
            message: "Profile fetched successfully",
            user: result[0]
        });
    });
});

module.exports = router;
