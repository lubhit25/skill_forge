
import React, { useState, useEffect, useRef } from "react";
import Chart from "chart.js/auto";
import "../styles/LearningInsightsPage.css";

const API = "http://localhost:5001";

function LearningInsights() {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedDays, setSelectedDays] = useState(30);

    const completionCanvas = useRef(null);
    const progressCanvas = useRef(null);

    const completionChart = useRef(null);
    const progressChart = useRef(null);

    const [currentTime, setCurrentTime] = useState(new Date());

    const user = JSON.parse(
        localStorage.getItem("user") || "null"
    );

    const userId = user?.user_id || user?.id;

    // FETCH ENROLLED COURSES
    const fetchInsights = async () => {
        if (!userId) {
            setError("Please login to view your learning insights.");
            setLoading(false);
            return;
        }

        try {
            setError("");

            const response = await fetch(
                `${API}/api/courses/enrolled/${userId}`
            );

            if (!response.ok) {
                throw new Error("Unable to fetch enrolled courses.");
            }

            const result = await response.json();

            if (!Array.isArray(result)) {
                throw new Error("Invalid course data received.");
            }

            setCourses(result);

        } catch (err) {
            console.error("Learning Insights Error:", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInsights();
    }, [userId]);

    // LIVE CLOCK
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    // COURSE STATISTICS
    const enrolled = courses.length;

    const completedCourses = courses.filter(course =>
        Number(course.completed) === 1 ||
        Number(course.progress) >= 100
    );

    const inProgressCourses = courses.filter(course =>
        Number(course.completed) !== 1 &&
        Number(course.progress) > 0 &&
        Number(course.progress) < 100
    );

    const notStartedCourses = courses.filter(course =>
        Number(course.completed) !== 1 &&
        Number(course.progress) === 0
    );

    const completed = completedCourses.length;
    const inProgress = inProgressCourses.length;
    const notStarted = notStartedCourses.length;

    const averageProgress = enrolled > 0
        ? Math.round(
            courses.reduce(
                (total, course) =>
                    total + Math.min(
                        100,
                        Math.max(0, Number(course.progress) || 0)
                    ),
                0
            ) / enrolled
        )
        : 0;

    // CHARTS
    useEffect(() => {
        if (loading || error) return;

        // DESTROY OLD CHARTS
        completionChart.current?.destroy();
        progressChart.current?.destroy();

        // COMPLETION DONUT
        if (completionCanvas.current) {
            completionChart.current = new Chart(
                completionCanvas.current,
                {
                    type: "doughnut",
                    data: {
                        labels: [
                            "Completed",
                            "In Progress",
                            "Not Started"
                        ],
                        datasets: [{
                            data: [
                                completed,
                                inProgress,
                                notStarted
                            ],
                            backgroundColor: [
                                "#35d6c0",
                                "#b7ed63",
                                "#9978ee"
                            ],
                            borderWidth: 0,
                            hoverOffset: 5
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        cutout: "70%",
                        plugins: {
                            legend: {
                                display: false
                            }
                        }
                    }
                }
            );
        }

        // PROGRESS BY ENROLLED COURSE
        if (progressCanvas.current) {
            progressChart.current = new Chart(
                progressCanvas.current,
                {
                    type: "bar",
                    data: {
                        labels: courses.map(
                            course => course.course_name
                        ),
                        datasets: [{
                            label: "Progress",
                            data: courses.map(
                                course => Number(course.progress) || 0
                            ),
                            backgroundColor: "#9176ed",
                            borderRadius: 5,
                            barThickness: 16
                        }]
                    },
                    options: {
                        indexAxis: "y",
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: {
                                display: false
                            }
                        },
                        scales: {
                            x: {
                                beginAtZero: true,
                                max: 100,
                                ticks: {
                                    color: "#7f91af",
                                    callback: value => value + "%"
                                },
                                grid: {
                                    color: "rgba(130,150,180,0.08)"
                                }
                            },
                            y: {
                                ticks: {
                                    color: "#a6b4ca",
                                    font: {
                                        size: 10
                                    }
                                },
                                grid: {
                                    display: false
                                }
                            }
                        }
                    }
                }
            );
        }

        return () => {
            completionChart.current?.destroy();
            progressChart.current?.destroy();
        };

    }, [
        loading,
        error,
        courses,
        completed,
        inProgress,
        notStarted
    ]);

    // REFRESH
    const handleRefresh = () => {
        setLoading(true);
        fetchInsights();
    };

    const formatClock = currentTime.toLocaleTimeString(
        "en-IN",
        {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit"
        }
    );

    if (loading) {
        return (
            <div className="insights-loading">
                Loading your learning insights...
            </div>
        );
    }

    if (error) {
        return (
            <div className="insights-error">
                <p>{error}</p>
                <button onClick={handleRefresh}>
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="learning-insights">

            {/* HEADER */}
            <header className="insights-header">
                <div>
                    <h1>Learning Insights</h1>
                    <p>Live • {formatClock}</p>
                </div>

                <div className="insights-header-right">
                    <div className="period-selector">
                        <i className="fa-regular fa-calendar"></i>

                        <select
                            value={selectedDays}
                            onChange={e =>
                                setSelectedDays(Number(e.target.value))
                            }
                        >
                            <option value="7">Last 7 Days</option>
                            <option value="30">Last 30 Days</option>
                            <option value="90">Last 90 Days</option>
                        </select>
                    </div>

                    <button
                        className="refresh-button"
                        onClick={handleRefresh}
                        title="Refresh data"
                    >
                        <i className="fa-solid fa-rotate"></i>
                    </button>
                </div>
            </header>

            {/* STAT CARDS */}
            <section className="stats-grid">

                <StatCard
                    icon="fa-book"
                    color="purple"
                    number={enrolled}
                    title="Courses Enrolled"
                />

                <StatCard
                    icon="fa-circle-check"
                    color="green"
                    number={completed}
                    title="Courses Completed"
                />

                <StatCard
                    icon="fa-clock"
                    color="blue"
                    number="—"
                    title="Learning Time"
                />

                <StatCard
                    icon="fa-chart-simple"
                    color="pink"
                    number={`${averageProgress}%`}
                    title="Avg. Progress"
                />

            </section>

            {/* FIRST CHART ROW */}
            <section className="charts-row">

                <article className="panel progress-panel">
                    <div className="panel-header">
                        <div>
                            <h2>Course Progress</h2>
                            <p>
                                Progress of your enrolled courses.
                            </p>
                        </div>
                    </div>

                    <div className="chart-container">
                        {enrolled > 0 ? (
                            <canvas ref={progressCanvas}></canvas>
                        ) : (
                            <EmptyMessage text="You haven't enrolled in any courses yet." />
                        )}
                    </div>
                </article>

                <article className="panel completion-panel">
                    <div className="panel-header">
                        <div>
                            <h2>Course Completion</h2>
                            <p>Current course status.</p>
                        </div>
                    </div>

                    <div className="completion-content">

                        <div className="donut-container">
                            <canvas ref={completionCanvas}></canvas>

                            <div className="donut-center">
                                <strong>{completed}</strong>
                                <span>Completed</span>
                            </div>
                        </div>

                        <div className="completion-legend">

                            <LegendRow
                                label="Completed"
                                number={completed}
                                color="completed"
                            />

                            <LegendRow
                                label="In Progress"
                                number={inProgress}
                                color="progress"
                            />

                            <LegendRow
                                label="Not Started"
                                number={notStarted}
                                color="not-started"
                            />

                        </div>
                    </div>
                </article>

            </section>

            {/* SECOND ROW */}
            <section className="charts-row bottom-row">

                <article className="panel enrolled-panel">
                    <div className="panel-header">
                        <div>
                            <h2>Your Enrolled Courses</h2>
                            <p>
                                Courses associated with your account.
                            </p>
                        </div>
                    </div>

                    <div className="enrolled-course-list">

                        {courses.length === 0 ? (
                            <EmptyMessage text="No enrolled courses found." />
                        ) : (
                            courses.map(course => (
                                <div
                                    className="enrolled-course"
                                    key={course.course_id}
                                >
                                    <div className="course-info">
                                        <strong>
                                            {course.course_name}
                                        </strong>

                                        <span>
                                            {Number(course.progress) || 0}% completed
                                        </span>
                                    </div>

                                    <div className="progress-track">
                                        <div
                                            className="progress-fill"
                                            style={{
                                                width: `${Math.min(
                                                    100,
                                                    Math.max(
                                                        0,
                                                        Number(course.progress) || 0
                                                    )
                                                )}%`
                                            }}
                                        ></div>
                                    </div>

                                    <span className="course-status">
                                        {Number(course.completed) === 1 ||
                                        Number(course.progress) >= 100
                                            ? "Completed"
                                            : Number(course.progress) > 0
                                                ? "In Progress"
                                                : "Not Started"}
                                    </span>
                                </div>
                            ))
                        )}

                    </div>
                </article>

                <article className="panel activity-panel">
                    <div className="panel-header">
                        <div>
                            <h2>Learning Activity</h2>
                            <p>
                                Daily learning activity.
                            </p>
                        </div>
                    </div>

                    <div className="activity-placeholder">
                        <i className="fa-regular fa-clock"></i>
                        <h3>Activity tracking</h3>
                        <p>
                            Learning time and daily consistency will
                            appear here once study activity is recorded
                            in the database.
                        </p>
                    </div>
                </article>

            </section>

            {/* STATUS */}
            <div className="data-status">
                <div>
                    <span className="live-dot"></span>
                    <span>
                        Enrolled course data connected
                    </span>
                </div>

                <span>
                    Showing {enrolled} enrolled courses
                </span>
            </div>

            <footer className="insights-footer">
                <span>© 2026 SkillForge</span>
                <span>Learn. Build. Grow.</span>
            </footer>

        </div>
    );
}


// STAT CARD
function StatCard({ icon, color, number, title }) {
    return (
        <article className="stat-card">
            <div className="stat-top">
                <div className={`stat-icon ${color}`}>
                    <i className={`fa-solid ${icon}`}></i>
                </div>
            </div>

            <div className="stat-number">{number}</div>
            <div className="stat-title">{title}</div>
        </article>
    );
}


// COMPLETION LEGEND
function LegendRow({ label, number, color }) {
    return (
        <div className="legend-row">
            <span>
                <i className={`dot ${color}`}></i>
                {label}
            </span>
            <strong>{number}</strong>
        </div>
    );
}


// EMPTY MESSAGE
function EmptyMessage({ text }) {
    return (
        <div className="empty-message">
            {text}
        </div>
    );
}

export default LearningInsights;
