
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(() => {
    return JSON.parse(localStorage.getItem("user")) || null;
  });

  const [time, setTime] = useState(new Date());

  const [courses, setCourses] = useState([]);
  const [stats, setStats] = useState({
    totalCourses: 0,
    completedCourses: 0,
    totalMinutes: 0,
    overallProgress: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Get logged-in user ID
  const userId = user?.user_id || user?.id;

  // Live clock
  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!userId) {
        setError("User information not found. Please login again.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const [coursesResponse, progressResponse] = await Promise.all([
          fetch(`http://localhost:5001/api/courses/enrolled/${userId}`),
          fetch(`http://localhost:5001/api/progress/${userId}`)
        ]);

        if (!coursesResponse.ok || !progressResponse.ok) {
          throw new Error("Unable to fetch dashboard data.");
        }

        const coursesData = await coursesResponse.json();
        const progressData = await progressResponse.json();

        // Enrolled courses
        setCourses(Array.isArray(coursesData) ? coursesData : []);

        // Progress summary
        const summary = progressData.summary || progressData;

        setStats({
          totalCourses: summary.totalCourses || 0,
          completedCourses: summary.completedCourses || 0,
          totalMinutes: summary.totalMinutes || 0,
          overallProgress: summary.overallProgress || 0
        });

      } catch (err) {
        console.error("Dashboard Error:", err);
        setError("Unable to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [userId]);

  // Format learning time
  const formatLearningTime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    return `${hours}H ${remainingMinutes}m`;
  };

  // Course icon and color
  const getCourseStyle = (category, name) => {
    const value = `${category || ""} ${name || ""}`.toLowerCase();

    if (value.includes("react")) {
      return { icon: "⚛️", color: "react" };
    }

    if (value.includes("node")) {
      return { icon: "⬡", color: "node" };
    }

    if (value.includes("database") || value.includes("sql")) {
      return { icon: "▤", color: "database" };
    }

    if (value.includes("python")) {
      return { icon: "🐍", color: "node" };
    }

    if (value.includes("java")) {
      return { icon: "☕", color: "react" };
    }

    return { icon: "📘", color: "database" };
  };

  return (
    <div className="dashboard-container">

      {/* WELCOME SECTION */}

      <section className="welcome-section">

        <h1>
          Good Morning, {user?.name || "Student"} 👋
        </h1>

        <p>
          Keep going! You're doing great on your learning journey.
        </p>

        <div className="dashboard-time">
          ◷ &nbsp;
          {time.toLocaleTimeString("en-IN")}
        </div>

      </section>


      {/* MAIN DASHBOARD GRID */}

      <div className="dashboard-main-grid">

        <div className="dashboard-left">

          {/* STATISTICS */}

          <section className="stats-grid">

            <div className="stat-card">
              <div>
                <h2>{stats.totalCourses}</h2>
                <p>Courses Enrolled</p>
              </div>
              <span className="stat-icon purple">▣</span>
            </div>

            <div className="stat-card">
              <div>
                <h2>{stats.completedCourses}</h2>
                <p>Courses Completed</p>
              </div>
              <span className="stat-icon cyan">✓</span>
            </div>

            <div className="stat-card">
              <div>
                <h2>{formatLearningTime(stats.totalMinutes)}</h2>
                <p>Learning Time</p>
              </div>
              <span className="stat-icon blue">◷</span>
            </div>

            <div className="stat-card">
              <div>
                <h2>{stats.overallProgress}%</h2>
                <p>Avg. Progress</p>
              </div>
              <span className="stat-icon pink">⌁</span>
            </div>

          </section>


          {/* CONTINUE LEARNING */}

          <section className="continue-section">

            <div className="section-heading">
              <div>
                <h2>Continue Learning</h2>
                <p>Pick up where you left off</p>
              </div>

              <a href="/learning">View all →</a>
            </div>


            {loading ? (

              <p>Loading your courses...</p>

            ) : error ? (

              <p>{error}</p>

            ) : courses.length === 0 ? (

              <div className="empty-courses">
                <h3>No enrolled courses yet!</h3>
                <p>Explore courses and start your learning journey.</p>
                <button
                  className="continue-button"
                  onClick={() => navigate("/learning")}
                >
                  Explore Courses →
                </button>
              </div>

            ) : (

              <div className="course-grid">

                {courses.slice(0, 3).map((course) => {

                  const courseStyle = getCourseStyle(
                    course.category,
                    course.course_name
                  );

                  const progress = Math.min(
                    100,
                    Math.max(0, Number(course.progress) || 0)
                  );

                  return (

                    <div
                      className="course-card"
                      key={course.course_id}
                    >

                      <div className="course-top">

                        <div className={`course-icon ${courseStyle.color}`}>
                          {courseStyle.icon}
                        </div>

                        <span>{course.category}</span>

                      </div>

                      <h3>{course.course_name}</h3>

                      <p className="course-description">
                        {course.description}
                      </p>

                      <div className="course-details">

                        <span>
                          ◉ &nbsp;{course.total_lessons} lessons
                        </span>

                        <span>{progress}%</span>

                      </div>

                      <div className="progress-track">

                        <div
                          className="progress-fill"
                          style={{ width: `${progress}%` }}
                        ></div>

                      </div>

                      <button
                        className="continue-button"
                        onClick={() =>
                          navigate(`/course/${course.course_id}`)
                        }
                      >
                        Continue &nbsp; →
                      </button>

                    </div>

                  );

                })}

              </div>

            )}

          </section>


          {/* RECOMMENDATIONS */}

          <section className="recommendation-card">

            <h2>Recommended for You</h2>

            <p className="recommendation-subtitle">
              Skills to help you move forward
            </p>

            <div className="recommendation-item">

              <div className="recommendation-icon">
                &lt;/&gt;
              </div>

              <div>
                <h3>JavaScript Fundamentals</h3>
                <p>
                  Strengthen your core web development skills
                </p>
              </div>

              <a href="/recommendations">Explore →</a>

            </div>

          </section>

        </div>


        {/* RIGHT SIDE PANEL */}

        <aside className="dashboard-right">


          {/* SKILLFORGE SCORE */}

          <section className="score-card">

            <div className="right-card-heading">
              <h3>Your SkillForge Score</h3>
              <span title="Your overall learning score">ⓘ</span>
            </div>

            <div className="score-circle">

              <svg viewBox="0 0 180 180">

                <defs>
                  <linearGradient id="scoreGradient">
                    <stop offset="0%" stopColor="#7954FF" />
                    <stop offset="100%" stopColor="#35C9F5" />
                  </linearGradient>
                </defs>

                <circle
                  className="score-background"
                  cx="90"
                  cy="90"
                  r="72"
                />

                <circle
                  className="score-progress"
                  cx="90"
                  cy="90"
                  r="72"
                />

              </svg>

              <div className="score-number">
                <h2>0</h2>
                <p>/1000</p>
              </div>

            </div>

            <p className="score-growth">Your learning journey starts here!</p>

          </section>


          {/* TODAY'S GOAL */}

          <section className="goal-card">

            <div className="right-card-heading">
              <h3>Today's Goal</h3>
              <span>•••</span>
            </div>

            <div className="goal-info">
              <div>
                <strong>42</strong>
                <span>/ 60 mins</span>
              </div>

              <span>70%</span>
            </div>

            <div className="progress-track goal-track">
              <div className="goal-progress"></div>
            </div>

            <p className="goal-message">
              ⚡ &nbsp;Just 18 more minutes to reach your goal!
            </p>

          </section>


          {/* LEARNING STREAK */}

          <section className="streak-card">

            <div className="streak-icon">🔥</div>

            <div>
              <h3>Learning Streak</h3>
              <p><strong>5 days</strong> in a row. Keep it up!</p>
            </div>

          </section>

        </aside>

      </div>


      {/* FOOTER */}

      <footer className="dashboard-footer">
        <span>© 2026 SkillForge</span>
        <span>Learn today. Lead tomorrow.</span>
      </footer>

    </div>
  );
}

export default Dashboard;
