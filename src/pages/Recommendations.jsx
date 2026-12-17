
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Recommendations.css";

const API = "http://localhost:5001/api";

function Recommendations() {
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userId = user.user_id || user.id;

  // FETCH COURSES AND USER PROGRESS
  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        setLoading(true);
        setError("");

        if (!userId) {
          setError("Please log in to see your recommendations.");
          return;
        }

        const [courseResponse, enrolledResponse] = await Promise.all([
          fetch(`${API}/courses`),
          fetch(`${API}/courses/enrolled/${userId}`)
        ]);

        if (!courseResponse.ok) {
          throw new Error("Unable to load courses.");
        }

        if (!enrolledResponse.ok) {
          throw new Error("Unable to load your learning progress.");
        }

        const courseData = await courseResponse.json();
        const enrolledData = await enrolledResponse.json();

        setCourses(
          Array.isArray(courseData)
            ? courseData
            : courseData.courses || []
        );

        setEnrolledCourses(
          Array.isArray(enrolledData)
            ? enrolledData
            : enrolledData.courses || enrolledData.enrollments || []
        );

      } catch (err) {
        console.error("Recommendations error:", err);
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, [userId]);

  // HELPER FUNCTIONS
  const getCourseId = (course) =>
    Number(course.course_id || course.id);

  const getCourseName = (course) =>
    course.course_name || course.name || course.title || "Untitled Course";

  const getProgress = (course) =>
    Number(course.progress || 0);

  const isEnrolled = (course) =>
    enrolledCourses.some(
      (item) => getCourseId(item) === getCourseId(course)
    );

  const getCourseIcon = (name) => {
    const lower = name.toLowerCase();

    if (lower.includes("java")) return "☕";
    if (lower.includes("python")) return "🐍";
    if (lower.includes("react")) return "⚛️";
    if (lower.includes("html") || lower.includes("css")) return "🌐";
    if (lower.includes("sql") || lower.includes("database")) return "🗄️";

    return "💻";
  };

  const getCourseDescription = (course) =>
    course.description ||
    "Build practical knowledge and strengthen your technical skills.";

  // LEARNING STATISTICS
  const activeCourses = enrolledCourses.filter(
    (course) => getProgress(course) < 100
  );

  const completedCourses = enrolledCourses.filter(
    (course) => getProgress(course) >= 100
  );

  const averageProgress = enrolledCourses.length
    ? enrolledCourses.reduce(
        (sum, course) => sum + getProgress(course),
        0
      ) / enrolledCourses.length
    : 0;

  // IDENTIFY STUDENT'S LEARNING INTERESTS
  const learningProfile = {
    java: enrolledCourses.some((course) =>
      getCourseName(course).toLowerCase().includes("java")
    ),

    python: enrolledCourses.some((course) =>
      getCourseName(course).toLowerCase().includes("python")
    ),

    web: enrolledCourses.some((course) => {
      const name = getCourseName(course).toLowerCase();

      return (
        name.includes("html") ||
        name.includes("css") ||
        name.includes("react")
      );
    }),

    database: enrolledCourses.some((course) => {
      const name = getCourseName(course).toLowerCase();

      return (
        name.includes("sql") ||
        name.includes("database")
      );
    })
  };

  // RECOMMENDED COURSES
  const recommendedCourses = courses
    .filter((course) => !isEnrolled(course))
    .sort((a, b) => {
      const getScore = (course) => {
        const name = getCourseName(course).toLowerCase();
        let score = 0;

        if (
          learningProfile.java &&
          name.includes("java")
        ) score += 3;

        if (
          learningProfile.python &&
          name.includes("python")
        ) score += 3;

        if (
          learningProfile.web &&
          (
            name.includes("react") ||
            name.includes("html") ||
            name.includes("css")
          )
        ) score += 3;

        if (
          learningProfile.database &&
          (
            name.includes("sql") ||
            name.includes("database")
          )
        ) score += 3;

        return score;
      };

      return getScore(b) - getScore(a);
    })
    .slice(0, 4);

  // SKILL RECOMMENDATIONS
  const skillRecommendations = [];

  if (learningProfile.java) {
    skillRecommendations.push({
      icon: "🧠",
      title: "Data Structures & Algorithms",
      description: "Improve problem solving and programming logic.",
      skills: ["Java", "DSA", "Algorithms"]
    });
  }

  if (learningProfile.web) {
    skillRecommendations.push({
      icon: "🌐",
      title: "JavaScript & Frontend",
      description: "Build interactive and modern web applications.",
      skills: ["JavaScript", "React", "Frontend"]
    });
  }

  if (learningProfile.python) {
    skillRecommendations.push({
      icon: "📊",
      title: "Data Analysis",
      description: "Learn to analyze data and extract useful insights.",
      skills: ["Python", "Pandas", "Visualization"]
    });
  }

  if (learningProfile.database) {
    skillRecommendations.push({
      icon: "🗄️",
      title: "Advanced Database Skills",
      description: "Strengthen your database design and query skills.",
      skills: ["SQL", "MySQL", "Database Design"]
    });
  }

  if (skillRecommendations.length === 0) {
    skillRecommendations.push({
      icon: "💻",
      title: "Programming Fundamentals",
      description: "Start building a strong programming foundation.",
      skills: ["Programming", "Logic", "Problem Solving"]
    });
  }

  // CAREER RECOMMENDATIONS
  const careerPaths = [];

  if (learningProfile.web || learningProfile.database) {
    careerPaths.push({
      icon: "🌐",
      title: "Full Stack Developer",
      description: "Develop frontend, backend and database applications.",
      skills: "HTML • CSS • React • Node.js • SQL"
    });
  }

  if (learningProfile.python || learningProfile.database) {
    careerPaths.push({
      icon: "📊",
      title: "Data Analyst",
      description: "Work with datasets, queries and meaningful insights.",
      skills: "Python • SQL • Statistics • Visualization"
    });
  }

  if (learningProfile.java || learningProfile.python) {
    careerPaths.push({
      icon: "💻",
      title: "Software Developer",
      description: "Design and develop software applications.",
      skills: "Java • DSA • OOP • Problem Solving"
    });
  }

  if (careerPaths.length === 0) {
    careerPaths.push({
      icon: "💻",
      title: "Software Developer",
      description: "Explore programming and software development.",
      skills: "Programming • OOP • DSA"
    });
  }

  // PERSONALIZED LEARNING ROADMAP
  const roadmap = averageProgress < 30
    ? [
        {
          number: "01",
          title: "Build Your Foundation",
          description: "Strengthen the basics of your enrolled courses.",
          icon: "📚"
        },
        {
          number: "02",
          title: "Practice Core Concepts",
          description: "Complete lessons and practice regularly.",
          icon: "🧩"
        },
        {
          number: "03",
          title: "Explore Related Skills",
          description: "Start learning complementary technical skills.",
          icon: "🧠"
        },
        {
          number: "04",
          title: "Build Your First Project",
          description: "Apply what you have learned.",
          icon: "🚀"
        }
      ]
    : averageProgress < 75
    ? [
        {
          number: "01",
          title: "Complete Current Courses",
          description: "Continue making progress in enrolled courses.",
          icon: "📚"
        },
        {
          number: "02",
          title: "Learn Advanced Concepts",
          description: "Move beyond basic programming concepts.",
          icon: "⚙️"
        },
        {
          number: "03",
          title: "Practice Problem Solving",
          description: "Improve your technical and logical abilities.",
          icon: "🧠"
        },
        {
          number: "04",
          title: "Build Practical Projects",
          description: "Create applications using your learned skills.",
          icon: "🚀"
        }
      ]
    : [
        {
          number: "01",
          title: "Complete Your Learning",
          description: "Finish the remaining lessons in your courses.",
          icon: "🏆"
        },
        {
          number: "02",
          title: "Master Advanced Skills",
          description: "Explore more advanced technical concepts.",
          icon: "⚡"
        },
        {
          number: "03",
          title: "Build Your Portfolio",
          description: "Create projects to demonstrate your abilities.",
          icon: "💼"
        },
        {
          number: "04",
          title: "Prepare for Your Career",
          description: "Practice interviews and technical assessments.",
          icon: "🎯"
        }
      ];

  // PROJECT RECOMMENDATIONS
  const projects = [];

  if (learningProfile.java) {
    projects.push({
      icon: "📚",
      title: "Student Management System",
      description: "Manage student records using Java and OOP.",
      level: "Beginner",
      skills: "Java • OOP • MySQL"
    });
  }

  if (learningProfile.web) {
    projects.push({
      icon: "🛒",
      title: "E-Commerce Website",
      description: "Create an interactive online shopping website.",
      level: "Intermediate",
      skills: "HTML • CSS • React"
    });
  }

  if (learningProfile.python) {
    projects.push({
      icon: "📈",
      title: "Data Analysis Dashboard",
      description: "Analyze data and display useful insights.",
      level: "Intermediate",
      skills: "Python • Data Analysis"
    });
  }

  if (learningProfile.database) {
    projects.push({
      icon: "🗄️",
      title: "Database Management App",
      description: "Build an application to manage structured records.",
      level: "Intermediate",
      skills: "SQL • MySQL • Database Design"
    });
  }

  if (projects.length === 0) {
    projects.push({
      icon: "💻",
      title: "Personal Portfolio",
      description: "Create a portfolio to showcase your learning.",
      level: "Beginner",
      skills: "HTML • CSS • JavaScript"
    });
  }

  // NEXT LEARNING STEP
  const nextLearningStep = () => {
    if (activeCourses.length > 0) {
      return `Continue ${getCourseName(activeCourses[0])}`;
    }

    if (completedCourses.length > 0) {
      return "Explore an advanced course";
    }

    return "Start your first learning journey";
  };

  // LOADING SCREEN
  if (loading) {
    return (
      <div className="recommendations-page">
        <div className="recommendations-loading">
          <div className="loading-spinner"></div>
          <p>Preparing your recommendations...</p>
        </div>
      </div>
    );
  }

  // MAIN PAGE
  return (
    <div className="recommendations-page">

      {/* PAGE HEADER */}
      <div className="recommendations-header">
        <div>
          <span className="recommendations-eyebrow">
            YOUR PERSONAL LEARNING GUIDE
          </span>

          <h1>
            Recommendations <span>✦</span>
          </h1>

          <p>
            Discover new skills, explore career paths and find your next step.
          </p>
        </div>

        <div className="recommendation-header-icon">✧</div>
      </div>

      {error && (
        <div className="recommendation-error">
          {error}
        </div>
      )}

      {/* HERO BANNER */}
      <section className="recommendation-hero">
        <div className="hero-content">
          <span className="hero-label">
            ✦ PERSONALIZED FOR YOU
          </span>

          <h2>Ready to level up your skills?</h2>

          <p>
            Your next opportunity starts with learning something new.
            Explore courses and build skills for your future career.
          </p>

          <button
            className="recommendation-primary-btn"
            onClick={() => navigate("/courses")}
          >
            Explore Courses <span>→</span>
          </button>
        </div>

        <div className="hero-decoration">
          <div className="hero-circle circle-one"></div>
          <div className="hero-circle circle-two"></div>
          <div className="hero-emoji">🚀</div>
          <span className="hero-star star-one">✦</span>
          <span className="hero-star star-two">✧</span>
        </div>
      </section>

      {/* LEARNING SUMMARY */}
      <section className="recommendation-stats">

        <div className="recommendation-stat-card">
          <div className="stat-icon purple">📚</div>
          <div>
            <h3>{enrolledCourses.length}</h3>
            <p>Enrolled Courses</p>
          </div>
        </div>

        <div className="recommendation-stat-card">
          <div className="stat-icon blue">🎯</div>
          <div>
            <h3>{activeCourses.length}</h3>
            <p>In Progress</p>
          </div>
        </div>

        <div className="recommendation-stat-card">
          <div className="stat-icon green">🏆</div>
          <div>
            <h3>{completedCourses.length}</h3>
            <p>Completed</p>
          </div>
        </div>

        <div className="recommendation-stat-card">
          <div className="stat-icon orange">✨</div>
          <div>
            <h3>{recommendedCourses.length}</h3>
            <p>New Suggestions</p>
          </div>
        </div>

      </section>

      {/* RECOMMENDED COURSES */}
      <section className="recommendation-section">

        <div className="section-heading">
          <div>
            <span className="section-eyebrow">
              HANDPICKED FOR YOU
            </span>

            <h2>Recommended Courses</h2>

            <p>
              Explore courses you haven't enrolled in yet.
            </p>
          </div>

          <button
            className="section-link"
            onClick={() => navigate("/courses")}
          >
            View All <span>→</span>
          </button>
        </div>

        {recommendedCourses.length > 0 ? (
          <div className="recommended-course-grid">

            {recommendedCourses.map((course) => (
              <div
                className="recommended-course-card"
                key={getCourseId(course)}
              >
                <div className="course-card-top">
                  <div className="course-card-icon">
                    {getCourseIcon(getCourseName(course))}
                  </div>

                  <span className="recommended-tag">
                    Recommended
                  </span>
                </div>

                <h3>{getCourseName(course)}</h3>

                <p>{getCourseDescription(course)}</p>

                <div className="course-card-meta">
                  <span>
                    📖 {course.total_lessons || course.lessons || "Learn"} lessons
                  </span>

                  <span>✦ Beginner friendly</span>
                </div>

                <button
                  className="course-explore-btn"
                  onClick={() => navigate("/courses")}
                >
                  Explore Course <span>→</span>
                </button>
              </div>
            ))}

          </div>
        ) : (
          <div className="recommendation-empty">
            <span>🎉</span>
            <h3>You've explored all available courses!</h3>
            <p>Check back later for more learning opportunities.</p>
          </div>
        )}

      </section>

      {/* SKILLS TO LEARN */}
      <section className="recommendation-section">

        <div className="section-heading">
          <div>
            <span className="section-eyebrow">
              GROW YOUR KNOWLEDGE
            </span>

            <h2>Skills You Should Learn</h2>

            <p>
              Skills suggested based on your enrolled courses.
            </p>
          </div>
        </div>

        <div className="skill-recommendation-grid">

          {skillRecommendations.map((skill) => (
            <div
              className="skill-recommendation-card"
              key={skill.title}
            >
              <div className="skill-icon">
                {skill.icon}
              </div>

              <div className="skill-card-content">
                <h3>{skill.title}</h3>

                <p>{skill.description}</p>

                <div className="skill-tags">
                  {skill.skills.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
              </div>

              <span className="skill-arrow">↗</span>
            </div>
          ))}

        </div>
      </section>

      {/* CAREER RECOMMENDATIONS */}
      <section className="recommendation-section">

        <div className="section-heading">
          <div>
            <span className="section-eyebrow">
              THINK ABOUT YOUR FUTURE
            </span>

            <h2>Career Recommendations</h2>

            <p>
              Explore career paths related to your learning interests.
            </p>
          </div>
        </div>

        <div className="career-recommendation-grid">

          {careerPaths.map((career) => (
            <div
              className="career-recommendation-card"
              key={career.title}
            >
              <div className="career-icon">
                {career.icon}
              </div>

              <h3>{career.title}</h3>

              <p>{career.description}</p>

              <div className="career-skills">
                <span>KEY SKILLS</span>
                <p>{career.skills}</p>
              </div>

              <button
                onClick={() => navigate("/roadmap")}
                className="career-explore-btn"
              >
                Explore Roadmap →
              </button>
            </div>
          ))}

        </div>
      </section>

      {/* LEARNING ROADMAP */}
      <section className="recommendation-section">

        <div className="section-heading">
          <div>
            <span className="section-eyebrow">
              YOUR PATH TO SUCCESS
            </span>

            <h2>Suggested Learning Roadmap</h2>

            <p>
              Your roadmap changes according to your learning progress.
            </p>
          </div>

          <button
            className="section-link"
            onClick={() => navigate("/roadmap")}
          >
            View Roadmap →
          </button>
        </div>

        <div className="recommendation-roadmap">

          {roadmap.map((step, index) => (
            <div
              className="roadmap-step"
              key={step.number}
            >
              <div className="roadmap-step-number">
                {step.number}
              </div>

              <div className="roadmap-step-icon">
                {step.icon}
              </div>

              <div className="roadmap-step-content">
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>

              <div className="roadmap-step-status">
                {index === 0 ? "START HERE" : "UP NEXT"}
              </div>
            </div>
          ))}

        </div>
      </section>

      {/* PROJECT RECOMMENDATIONS */}
      <section className="recommendation-section">

        <div className="section-heading">
          <div>
            <span className="section-eyebrow">
              LEARN BY BUILDING
            </span>

            <h2>Recommended Projects</h2>

            <p>
              Projects suggested according to your enrolled subjects.
            </p>
          </div>
        </div>

        <div className="project-recommendation-grid">

          {projects.map((project) => (
            <div
              className="project-recommendation-card"
              key={project.title}
            >
              <div className="project-icon">
                {project.icon}
              </div>

              <span className="project-level">
                {project.level}
              </span>

              <h3>{project.title}</h3>

              <p>{project.description}</p>

              <div className="project-skills">
                {project.skills}
              </div>
            </div>
          ))}

        </div>
      </section>

      {/* BOTTOM BANNER */}
      <section className="recommendation-bottom-banner">

        <div>
          <span>✦ KEEP MOVING FORWARD</span>

          <h2>{nextLearningStep()}</h2>

          <p>
            Every new skill brings you one step closer to your goals.
          </p>
        </div>

        <button
          onClick={() => navigate("/learning")}
          className="recommendation-primary-btn"
        >
          Go to My Learning →
        </button>

      </section>

    </div>
  );
}

export default Recommendations;
