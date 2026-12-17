
import React, { useEffect, useState } from "react";
import "../styles/Progress.css";

const API = "http://localhost:5001/api/progress";

function getLoggedInUserId() {
    try {
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        return Number(user.user_id || user.userId || user.id);
    } catch {
        return 0;
    }
}

function Progress() {

    const [userId] = useState(getLoggedInUserId);
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        const fetchProgress = async () => {

            if (!userId || userId <= 0) {
                setError("Unable to identify logged-in student.");
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError("");

                const response = await fetch(`${API}/${userId}`);

                if (!response.ok) {
                    throw new Error("Unable to fetch learning progress.");
                }

                const result = await response.json();
                setData(result);

            } catch (err) {
                console.error("Progress API Error:", err);
                setError(err.message || "Something went wrong.");
            } finally {
                setLoading(false);
            }
        };

        fetchProgress();

    }, [userId]);

    if (loading) {
        return (
            <div className="progress-page">
                <div className="progress-message">
                    Loading your learning progress...
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="progress-page">
                <div className="progress-message progress-error">
                    {error}
                </div>
            </div>
        );
    }

    const summary = data.summary;
    const courses = data.courses || [];
    const weeklyActivity = data.weeklyActivity || [];
    const recentActivity = data.recentActivity || [];

    // Prepare last 7 days for the weekly chart
    const weeklyData = Array.from({ length: 7 }, (_, index) => {

        const date = new Date();
        date.setDate(date.getDate() - (6 - index));

        const dateKey = [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0")
        ].join("-");

        const activity = weeklyActivity.find(
            item => {
                const activityDate = new Date(item.activityDate);
                const key = [
                    activityDate.getUTCFullYear(),
                    String(activityDate.getUTCMonth() + 1).padStart(2, "0"),
                    String(activityDate.getUTCDate()).padStart(2, "0")
                ].join("-");

                return key === dateKey;
            }
        );

        return {
            day: date.toLocaleDateString("en-US", {
                weekday: "short"
            }),
            lessons: Number(activity?.lessonsCompleted) || 0,
            minutes: Number(activity?.minutesSpent) || 0
        };
    });

    const maxLessons = Math.max(
        1,
        ...weeklyData.map(day => day.lessons)
    );

    const formatDate = (value) => {
        if (!value) return "Date unavailable";

        const date = new Date(value);

        return Number.isNaN(date.getTime())
            ? "Date unavailable"
            : date.toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric"
            });
    };

    const formatTime = (minutes) => {
        const hours = Math.floor(minutes / 60);
        const remainingMinutes = minutes % 60;

        if (hours === 0) return `${remainingMinutes} min`;

        return `${hours}h ${remainingMinutes}m`;
    };

    return (

        <div className="progress-page">

            {/* PAGE HEADER */}
            <div className="progress-header">
                <div>
                    <h1>My Progress</h1>
                    <p>
                        Track your learning journey and celebrate
                        every milestone.
                    </p>
                </div>

                <div className="progress-header-icon">
                    <span>📈</span>
                </div>
            </div>


            {/* STATISTICS CARDS */}
            <div className="progress-stats">

                <div className="progress-stat-card">
                    <div className="stat-icon purple-icon">📚</div>
                    <p>Courses Enrolled</p>
                    <h2>{summary.totalCourses}</h2>
                    <span>Active learning courses</span>
                </div>

                <div className="progress-stat-card">
                    <div className="stat-icon green-icon">🏆</div>
                    <p>Courses Completed</p>
                    <h2>{summary.completedCourses}</h2>
                    <span>Successfully finished</span>
                </div>

                <div className="progress-stat-card">
                    <div className="stat-icon blue-icon">📖</div>
                    <p>Lessons Completed</p>
                    <h2>{summary.completedLessons}</h2>
                    <span>Out of {summary.totalLessons} lessons</span>
                </div>

                <div className="progress-stat-card">
                    <div className="stat-icon orange-icon">⏱️</div>
                    <p>Learning Time</p>
                    <h2>{summary.learningHours}h</h2>
                    <span>Total time spent learning</span>
                </div>

            </div>


            {/* OVERALL PROGRESS */}
            <div className="progress-overview">

                <div className="section-heading">
                    <div>
                        <h2>Overall Learning Progress</h2>
                        <p>Your combined progress across all courses.</p>
                    </div>
                    <span className="overall-percentage">
                        {summary.overallProgress}%
                    </span>
                </div>

                <div className="overall-progress-track">
                    <div
                        className="overall-progress-fill"
                        style={{
                            width: `${summary.overallProgress}%`
                        }}
                    ></div>
                </div>

                <div className="overall-progress-footer">
                    <span>
                        {summary.completedLessons} lessons completed
                    </span>
                    <span>
                        {summary.totalLessons} total lessons
                    </span>
                </div>

            </div>


            {/* COURSE WISE PROGRESS */}
            <div className="course-progress-section">

                <div className="section-heading">
                    <div>
                        <h2>Course-wise Progress</h2>
                        <p>Monitor your progress in each course.</p>
                    </div>
                </div>

                {courses.length === 0 ? (

                    <div className="progress-empty">
                        <span>📚</span>
                        <h3>No enrolled courses yet</h3>
                        <p>Enroll in a course to start tracking progress.</p>
                    </div>

                ) : (

                    <div className="course-progress-grid">

                        {courses.map(course => {

                            const percentage = Number(course.progress) || 0;

                            return (

                                <div
                                    className="course-progress-card"
                                    key={course.course_id}
                                >

                                    <div className="course-card-top">
                                        <div>
                                            <span className="course-category">
                                                {course.category}
                                            </span>

                                            <h3>{course.course_name}</h3>
                                        </div>

                                        <span className={
                                            course.completed
                                                ? "course-status completed-status"
                                                : "course-status"
                                        }>
                                            {course.completed
                                                ? "Completed"
                                                : "In Progress"}
                                        </span>
                                    </div>

                                    <div className="course-progress-info">
                                        <span>
                                            {Number(course.completedLessons) || 0}
                                            {" / "}
                                            {course.total_lessons} lessons
                                        </span>

                                        <strong>{percentage}%</strong>
                                    </div>

                                    <div className="course-progress-track">
                                        <div
                                            className="course-progress-fill"
                                            style={{
                                                width: `${Math.min(100, Math.max(0, percentage))}%`
                                            }}
                                        ></div>
                                    </div>

                                </div>
                            );
                        })}

                    </div>
                )}

            </div>


            {/* WEEKLY ACTIVITY */}
            <div className="weekly-activity-section">

                <div className="section-heading">
                    <div>
                        <h2>Weekly Learning Activity</h2>
                        <p>Lessons completed during the last 7 days.</p>
                    </div>
                    <span className="weekly-label">Last 7 Days</span>
                </div>

                <div className="weekly-chart">

                    {weeklyData.map((day, index) => {

                        const height = day.lessons > 0
                            ? Math.max(8, (day.lessons / maxLessons) * 150)
                            : 5;

                        return (

                            <div className="chart-column" key={index}>

                                <div className="chart-bar-area">

                                    <span className="chart-value">
                                        {day.lessons}
                                    </span>

                                    <div
                                        className={
                                            day.lessons > 0
                                                ? "chart-bar active-bar"
                                                : "chart-bar"
                                        }
                                        style={{
                                            height: `${height}px`
                                        }}
                                        title={`${day.lessons} lessons, ${day.minutes} minutes`}
                                    ></div>

                                </div>

                                <span className="chart-day">
                                    {day.day}
                                </span>

                            </div>
                        );
                    })}

                </div>

                {weeklyActivity.length === 0 && (
                    <p className="chart-empty">
                        No learning activity recorded this week yet.
                    </p>
                )}

            </div>


            {/* RECENT ACTIVITY */}
            <div className="recent-activity-section">

                <div className="section-heading">
                    <div>
                        <h2>Recent Learning Activity</h2>
                        <p>Your latest learning sessions.</p>
                    </div>
                </div>

                {recentActivity.length === 0 ? (

                    <div className="progress-empty recent-empty">
                        <span>🕒</span>
                        <h3>No recent activity</h3>
                        <p>
                            Your completed lesson activity will appear here.
                        </p>
                    </div>

                ) : (

                    <div className="recent-activity-list">

                        {recentActivity.map((activity, index) => (

                            <div
                                className="recent-activity-item"
                                key={`${activity.course_id}-${index}`}
                            >

                                <div className="recent-activity-icon">
                                    📘
                                </div>

                                <div className="recent-activity-details">
                                    <h3>{activity.course_name}</h3>

                                    <p>
                                        {activity.lessons_completed} lessons
                                        completed
                                    </p>
                                </div>

                                <div className="recent-activity-time">
                                    <strong>
                                        {formatTime(
                                            Number(activity.minutes_spent) || 0
                                        )}
                                    </strong>

                                    <span>
                                        {formatDate(activity.activity_date)}
                                    </span>
                                </div>

                            </div>

                        ))}

                    </div>
                )}

            </div>

        </div>
    );
}

export default Progress;
