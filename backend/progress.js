
const express = require("express");
const db = require("./db");

const router = express.Router();

// =====================================
// GET COMPLETE PROGRESS FOR A STUDENT
// =====================================
router.get("/:userId", (req, res) => {

    const userId = Number(req.params.userId);

    if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(400).json({
            message: "Invalid student ID"
        });
    }

    // 1. Check student exists
    db.query(
        "SELECT user_id FROM users WHERE user_id = ?",
        [userId],
        (err, users) => {

            if (err) {
                console.log(err);
                return res.status(500).json({
                    message: "Database error"
                });
            }

            if (users.length === 0) {
                return res.status(404).json({
                    message: "Student not found"
                });
            }

            // 2. Get overall statistics
            const summaryQuery = `
                SELECT
                    COUNT(*) AS totalCourses,
                    COALESCE(SUM(e.completed), 0) AS completedCourses,
                    COALESCE(SUM(c.total_lessons), 0) AS totalLessons,
                    COALESCE(SUM(lp.completedLessons), 0)
                        AS completedLessons,
                    COALESCE(SUM(la.totalMinutes), 0)
                        AS totalMinutes

                FROM enrollments e

                JOIN courses c
                    ON e.course_id = c.course_id

                LEFT JOIN (
                    SELECT
                        user_id,
                        course_id,
                        COUNT(*) AS completedLessons
                    FROM lesson_progress
                    WHERE completed = 1
                    GROUP BY user_id, course_id
                ) lp
                    ON lp.user_id = e.user_id
                    AND lp.course_id = e.course_id

                LEFT JOIN (
                    SELECT
                        user_id,
                        course_id,
                        SUM(minutes_spent) AS totalMinutes
                    FROM learning_activity
                    GROUP BY user_id, course_id
                ) la
                    ON la.user_id = e.user_id
                    AND la.course_id = e.course_id

                WHERE e.user_id = ?
            `;

            db.query(
                summaryQuery,
                [userId],
                (err, summaryResult) => {

                    if (err) {
                        console.log(err);
                        return res.status(500).json({
                            message: "Unable to calculate overall progress"
                        });
                    }

                    const summary = summaryResult[0];

                    const totalLessons =
                        Number(summary.totalLessons) || 0;

                    const completedLessons =
                        Number(summary.completedLessons) || 0;

                    const totalMinutes =
                        Number(summary.totalMinutes) || 0;

                    const overallProgress = totalLessons > 0
                        ? Math.round(
                            (completedLessons / totalLessons) * 100
                        )
                        : 0;

                    // 3. Get course-wise progress
                    const coursesQuery = `
                        SELECT
                            e.course_id,
                            c.course_name,
                            c.category,
                            c.total_lessons,
                            e.progress,
                            e.completed,

                            COUNT(
                                CASE
                                    WHEN lp.completed = 1
                                    THEN lp.lesson_id
                                END
                            ) AS completedLessons

                        FROM enrollments e

                        JOIN courses c
                            ON e.course_id = c.course_id

                        LEFT JOIN lesson_progress lp
                            ON lp.user_id = e.user_id
                            AND lp.course_id = e.course_id

                        WHERE e.user_id = ?

                        GROUP BY
                            e.course_id,
                            c.course_name,
                            c.category,
                            c.total_lessons,
                            e.progress,
                            e.completed

                        ORDER BY e.enrollment_id DESC
                    `;

                    db.query(
                        coursesQuery,
                        [userId],
                        (err, courses) => {

                            if (err) {
                                console.log(err);
                                return res.status(500).json({
                                    message: "Unable to fetch course progress"
                                });
                            }

                            // 4. Get last 7 days of learning activity
                            const weeklyQuery = `
                                SELECT
                                    DATE_FORMAT(activity_date, '%Y-%m-%d')
                                        AS activityDate,
                                    SUM(lessons_completed)
                                        AS lessonsCompleted,
                                    SUM(minutes_spent)
                                        AS minutesSpent

                                FROM learning_activity

                                WHERE user_id = ?
                                AND activity_date >=
                                    DATE_SUB(CURDATE(), INTERVAL 6 DAY)

                                GROUP BY activity_date
                                ORDER BY activity_date ASC
                            `;

                            db.query(
                                weeklyQuery,
                                [userId],
                                (err, weeklyActivity) => {

                                    if (err) {
                                        console.log(err);
                                        return res.status(500).json({
                                            message: "Unable to fetch weekly activity"
                                        });
                                    }

                                    // 5. Get recent learning activity
                                    const recentQuery = `
                                        SELECT
                                            la.course_id,
                                            c.course_name,
                                            la.lessons_completed,
                                            la.minutes_spent,
                                            la.activity_date

                                        FROM learning_activity la

                                        JOIN courses c
                                            ON la.course_id = c.course_id

                                        WHERE la.user_id = ?
                                        ORDER BY la.activity_date DESC

                                   

                                        LIMIT 8
                                    `;

                                    db.query(
                                        recentQuery,
                                        [userId],
                                        (err, recentActivity) => {

                                            if (err) {
                                                console.log(err);
                                                return res.status(500).json({
                                                    message: "Unable to fetch recent activity"
                                                });
                                            }

                                            // 6. Send complete progress data
                                            res.json({

                                                summary: {
                                                    totalCourses:
                                                        Number(summary.totalCourses) || 0,

                                                    completedCourses:
                                                        Number(summary.completedCourses) || 0,

                                                    totalLessons,

                                                    completedLessons,

                                                    overallProgress,

                                                    totalMinutes,

                                                    learningHours:
                                                        Math.round(
                                                            (totalMinutes / 60) * 10
                                                        ) / 10
                                                },

                                                courses,

                                                weeklyActivity,

                                                recentActivity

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
});

module.exports = router;
