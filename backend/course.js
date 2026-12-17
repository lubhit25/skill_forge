
const express = require("express");
const db = require("./db");

const router = express.Router();

// =====================================
// TEMPORARY TEST ROUTE
// =====================================
router.get("/check", (req, res) => {
    res.send("COURSE ROUTER IS WORKING");
});

// =====================================
// 1. GET ALL COURSES
// =====================================
router.get("/", (req, res) => {

    const sql = `
        SELECT course_id, course_name, category,
               description, total_lessons
        FROM courses
    `;

    db.query(sql, (err, result) => {

        if (err) {
            console.log(err);
            return res.status(500).json({
                message: "Unable to fetch courses"
            });
        }

        res.json(result);
    });
});

// =====================================
// 2. ENROLL STUDENT IN A COURSE
// =====================================
router.post("/enroll", (req, res) => {

    const { user_id, course_id } = req.body;

    if (
        !Number.isInteger(Number(user_id)) ||
        !Number.isInteger(Number(course_id)) ||
        Number(user_id) <= 0 ||
        Number(course_id) <= 0
    ) {
        return res.status(400).json({
            message: "Valid user_id and course_id are required"
        });
    }

    db.query(
        "SELECT user_id FROM users WHERE user_id = ?",
        [user_id],
        (err, users) => {

            if (err) {
                return res.status(500).json({
                    message: "Database error"
                });
            }

            if (users.length === 0) {
                return res.status(404).json({
                    message: "Student not found"
                });
            }

            db.query(
                "SELECT course_id FROM courses WHERE course_id = ?",
                [course_id],
                (err, courses) => {

                    if (err) {
                        return res.status(500).json({
                            message: "Database error"
                        });
                    }

                    if (courses.length === 0) {
                        return res.status(404).json({
                            message: "Course not found"
                        });
                    }

                    db.query(
                        `SELECT enrollment_id
                         FROM enrollments
                         WHERE user_id = ? AND course_id = ?`,
                        [user_id, course_id],
                        (err, existing) => {

                            if (err) {
                                return res.status(500).json({
                                    message: "Database error"
                                });
                            }

                            if (existing.length > 0) {
                                return res.status(409).json({
                                    message: "You are already enrolled in this course"
                                });
                            }

                            const sql = `
                                INSERT INTO enrollments
                                (user_id, course_id, progress, completed)
                                VALUES (?, ?, 0, 0)
                            `;

                            db.query(
                                sql,
                                [user_id, course_id],
                                (err, result) => {

                                    if (err) {
                                        console.log(err);
                                        return res.status(500).json({
                                            message: "Enrollment failed"
                                        });
                                    }

                                    res.status(201).json({
                                        message: "Successfully enrolled!",
                                        enrollment_id: result.insertId,
                                        user_id,
                                        course_id,
                                        progress: 0,
                                        completed: 0
                                    });
                                }
                            );
                        }
                    );
                }
            );
        }
    );
});

// =====================================
// 3. GET COURSES ENROLLED BY A STUDENT
// =====================================
router.get("/enrolled/:userId", (req, res) => {

    const userId = req.params.userId;

    if (
        !Number.isInteger(Number(userId)) ||
        Number(userId) <= 0
    ) {
        return res.status(400).json({
            message: "Invalid student ID"
        });
    }

    const sql = `
        SELECT
            e.enrollment_id,
            e.user_id,
            e.course_id,
            e.progress,
            e.completed,
            c.course_name,
            c.category,
            c.description,
            c.total_lessons
        FROM enrollments e
        JOIN courses c ON e.course_id = c.course_id
        WHERE e.user_id = ?
    `;

    db.query(sql, [userId], (err, result) => {

        if (err) {
            console.log(err);
            return res.status(500).json({
                message: "Unable to fetch enrolled courses"
            });
        }

        res.json(result);
    });
});

// =====================================
// 4. GET LESSONS BY COURSE ID
// =====================================
router.get("/:courseId/lessons", (req, res) => {

    const courseId = req.params.courseId;

    const sql = `
        SELECT * FROM lessons
        WHERE course_id = ?
        ORDER BY lesson_order ASC
    `;

    db.query(sql, [courseId], (err, results) => {

        if (err) {
            console.log(err);
            return res.status(500).json({
                message: "Unable to fetch lessons"
            });
        }

        res.json(results);
    });
});

// =====================================
// 5. GET COMPLETED LESSONS FOR A STUDENT
// =====================================
router.get("/:courseId/completed-lessons/:userId", (req, res) => {

    const { courseId, userId } = req.params;

    if (
        !Number.isInteger(Number(courseId)) ||
        !Number.isInteger(Number(userId)) ||
        Number(courseId) <= 0 ||
        Number(userId) <= 0
    ) {
        return res.status(400).json({
            message: "Invalid course ID or user ID"
        });
    }

    const sql = `
        SELECT lesson_id
        FROM lesson_progress
        WHERE user_id = ?
        AND course_id = ?
        AND completed = 1
    `;

    db.query(sql, [userId, courseId], (err, results) => {

        if (err) {
            console.log(err);
            return res.status(500).json({
                message: "Unable to fetch completed lessons"
            });
        }

        res.json(results);
    });
});

// =====================================
// 6. MARK LESSON AS COMPLETED
// =====================================
router.post("/complete-lesson", (req, res) => {

    const {
        userId,
        courseId,
        lessonId,
        activeSeconds = 0
    } = req.body;

    if (
        !Number.isInteger(Number(userId)) ||
        !Number.isInteger(Number(courseId)) ||
        !Number.isInteger(Number(lessonId)) ||
        Number(userId) <= 0 ||
        Number(courseId) <= 0 ||
        Number(lessonId) <= 0
    ) {
        return res.status(400).json({
            message: "Valid User ID, Course ID and Lesson ID are required"
        });
    }

    // Check enrollment
    const enrollmentQuery = `
        SELECT enrollment_id
        FROM enrollments
        WHERE user_id = ? AND course_id = ?
    `;

    db.query(
        enrollmentQuery,
        [userId, courseId],
        (err, enrollment) => {

            if (err) {
                return res.status(500).json({
                    message: "Database error"
                });
            }

            if (enrollment.length === 0) {
                return res.status(404).json({
                    message: "Course enrollment not found"
                });
            }

            // Check that lesson belongs to this course
            const lessonQuery = `
                SELECT lesson_id
                FROM lessons
                WHERE lesson_id = ? AND course_id = ?
            `;

            db.query(
                lessonQuery,
                [lessonId, courseId],
                (err, lesson) => {

                    if (err) {
                        return res.status(500).json({
                            message: "Unable to verify lesson"
                        });
                    }

                    if (lesson.length === 0) {
                        return res.status(404).json({
                            message: "Lesson not found in this course"
                        });
                    }

                    // Insert completed lesson
                    const insertQuery = `
                        INSERT IGNORE INTO lesson_progress
                        (user_id, course_id, lesson_id, completed)
                        VALUES (?, ?, ?, 1)
                    `;

                    db.query(
                        insertQuery,
                        [userId, courseId, lessonId],
                        (err, insertResult) => {

                            if (err) {
                                return res.status(500).json({
                                    message: "Unable to save lesson completion"
                                });
                            }

                            // Prevent duplicate completion
                            if (insertResult.affectedRows === 0) {
                                return res.json({
                                    message: "Lesson already completed!",
                                    alreadyCompleted: true
                                });
                            }

                            // Count completed lessons
                            const progressQuery = `
                                SELECT COUNT(*) AS completedLessons
                                FROM lesson_progress
                                WHERE user_id = ?
                                AND course_id = ?
                                AND completed = 1
                            `;

                            db.query(
                                progressQuery,
                                [userId, courseId],
                                (err, result) => {

                                    if (err) {
                                        return res.status(500).json({
                                            message: "Unable to calculate progress"
                                        });
                                    }

                                    const completedLessons =
                                        result[0].completedLessons;

                                    // Get total lessons
                                    const courseQuery = `
                                        SELECT total_lessons
                                        FROM courses
                                        WHERE course_id = ?
                                    `;

                                    db.query(
                                        courseQuery,
                                        [courseId],
                                        (err, courseData) => {

                                            if (err || courseData.length === 0) {
                                                return res.status(500).json({
                                                    message: "Unable to fetch course details"
                                                });
                                            }

                                            const totalLessons =
                                                courseData[0].total_lessons;

                                            if (
                                                !totalLessons ||
                                                totalLessons <= 0
                                            ) {
                                                return res.status(400).json({
                                                    message: "Invalid total lessons"
                                                });
                                            }

                                            const progress = Math.min(
                                                100,
                                                Math.round(
                                                    (completedLessons / totalLessons) * 100
                                                )
                                            );

                                            const isCompleted =
                                                completedLessons >= totalLessons ? 1 : 0;

                                            // Update enrollment progress
                                            const updateQuery = `
                                                UPDATE enrollments
                                                SET progress = ?, completed = ?
                                                WHERE user_id = ? AND course_id = ?
                                            `;

                                            db.query(
                                                updateQuery,
                                                [
                                                    progress,
                                                    isCompleted,
                                                    userId,
                                                    courseId
                                                ],
                                                (err) => {

                                                    if (err) {
                                                        return res.status(500).json({
                                                            message: "Unable to update progress"
                                                        });
                                                    }

                                                    // Calculate active learning minutes
                                                    const minutesSpent = Math.round(
                                                        Math.max(
                                                            0,
                                                            Number(activeSeconds) || 0
                                                        ) / 60
                                                    );

                                                    // Save daily learning activity
                                                    const activityQuery = `
                                                        INSERT INTO learning_activity
                                                        (user_id, course_id,
                                                        minutes_spent,
                                                        lessons_completed,
                                                        activity_date)
                                                        VALUES (?, ?, ?, 1, CURDATE())
                                                    `;

                                                    db.query(
                                                        activityQuery,
                                                        [
                                                            userId,
                                                            courseId,
                                                            minutesSpent
                                                        ],
                                                        (activityError) => {

                                                            if (activityError) {
                                                                console.log(
                                                                    "Activity tracking error:",
                                                                    activityError
                                                                );

                                                                return res.status(500).json({
                                                                    message: "Progress saved, but activity tracking failed."
                                                                });
                                                            }

                                                            res.json({
                                                                message: "Lesson completed successfully!",
                                                                completedLessons,
                                                                totalLessons,
                                                                progress,
                                                                completed: isCompleted,
                                                                minutesSpent
                                                            });
                                                        }
                                                    );
                                                }
                                            );
                                        }
                                    );
                                }
                            );
                        }
                    );
                }
            );
        }
    );
});

// =====================================
// 7. UNENROLL STUDENT FROM A COURSE
// =====================================
router.delete("/unenroll", (req, res) => {

    const { userId, courseId } = req.body;

    if (
        !Number.isInteger(Number(userId)) ||
        !Number.isInteger(Number(courseId)) ||
        Number(userId) <= 0 ||
        Number(courseId) <= 0
    ) {
        return res.status(400).json({
            message: "Valid user ID and course ID are required"
        });
    }

    // Remove saved lesson progress
    const deleteProgress = `
        DELETE FROM lesson_progress
        WHERE user_id = ? AND course_id = ?
    `;

    db.query(deleteProgress, [userId, courseId], (err) => {

        if (err) {
            console.log(err);
            return res.status(500).json({
                message: "Unable to remove lesson progress"
            });
        }

        // Remove course enrollment
        const deleteEnrollment = `
            DELETE FROM enrollments
            WHERE user_id = ? AND course_id = ?
        `;

        db.query(
            deleteEnrollment,
            [userId, courseId],
            (err, result) => {

                if (err) {
                    console.log(err);
                    return res.status(500).json({
                        message: "Unable to unenroll from course"
                    });
                }

                if (result.affectedRows === 0) {
                    return res.status(404).json({
                        message: "Course enrollment not found"
                    });
                }

                res.json({
                    message: "Successfully unenrolled from course!"
                });
            }
        );
    });
});

// =====================================
// EXPORT ROUTER
// =====================================
module.exports = router;
