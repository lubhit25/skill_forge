
const express = require("express");
const db = require("./db");

const router = express.Router();

// GET ALL ACHIEVEMENTS FOR A STUDENT
router.get("/:userId", (req, res) => {

    const userId = Number(req.params.userId);

    if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(400).json({
            message: "Invalid user ID"
        });
    }

    // Get completed lessons
    const lessonSql = `
        SELECT COUNT(*) AS totalLessons
        FROM lesson_progress
        WHERE user_id = ?
        AND completed = 1
    `;

    // Get completed courses
    const courseSql = `
        SELECT COUNT(*) AS totalCourses
        FROM enrollments
        WHERE user_id = ?
        AND completed = 1
    `;

    // Get learning activity
    const activitySql = `
        SELECT
            COUNT(*) AS totalSessions,
            COUNT(DISTINCT activity_date) AS activeDays
        FROM learning_activity
        WHERE user_id = ?
    `;

    db.query(lessonSql, [userId], (err, lessonResult) => {

        if (err) {
            console.error(err);
            return res.status(500).json({
                message: "Error fetching lesson progress"
            });
        }

        db.query(courseSql, [userId], (err, courseResult) => {

            if (err) {
                console.error(err);
                return res.status(500).json({
                    message: "Error fetching course progress"
                });
            }

            db.query(activitySql, [userId], (err, activityResult) => {

                if (err) {
                    console.error(err);
                    return res.status(500).json({
                        message: "Error fetching learning activity"
                    });
                }

                const totalLessons =
                    lessonResult[0].totalLessons;

                const totalCourses =
                    courseResult[0].totalCourses;

                const totalSessions =
                    activityResult[0].totalSessions;

                const activeDays =
                    activityResult[0].activeDays;

                const achievements = [
                    {
                        id: 1,
                        title: "First Step",
                        icon: "🌱",
                        description: "Complete your first lesson.",
                        current: totalLessons,
                        target: 1
                    },
                    {
                        id: 2,
                        title: "Bookworm",
                        icon: "📚",
                        description: "Complete 10 lessons.",
                        current: totalLessons,
                        target: 10
                    },
                    {
                        id: 3,
                        title: "On Fire",
                        icon: "🔥",
                        description: "Learn for 7 consecutive days.",
                        current: activeDays,
                        target: 7
                    },
                    {
                        id: 4,
                        title: "Focus Master",
                        icon: "🎯",
                        description: "Complete 5 learning sessions.",
                        current: totalSessions,
                        target: 5
                    },
                    {
                        id: 5,
                        title: "Coding Pro",
                        icon: "💻",
                        description: "Complete your first course.",
                        current: totalCourses,
                        target: 1
                    },
                    {
                        id: 6,
                        title: "Scholar",
                        icon: "🏆",
                        description: "Complete 5 courses.",
                        current: totalCourses,
                        target: 5
                    }
                ];

                const result = achievements.map(item => {

                    const progress = Math.min(
                        Math.round(
                            (item.current / item.target) * 100
                        ),
                        100
                    );

                    return {
                        ...item,
                        progress,
                        unlocked: item.current >= item.target
                    };

                });

                const unlockedCount = result.filter(
                    item => item.unlocked
                ).length;

                res.json({
                    totalAchievements: result.length,
                    unlockedCount,
                    lockedCount: result.length - unlockedCount,
                    achievements: result
                });

            });

        });

    });

});

module.exports = router;
