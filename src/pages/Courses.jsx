
import { useState, useEffect } from "react";
import "../styles/Courses.css";

function Courses() {

  const [courses, setCourses] = useState([]);
  const [enrolledIds, setEnrolledIds] = useState([]);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [enrollingId, setEnrollingId] = useState(null);
  const [unenrollingId, setUnenrollingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Get logged-in student
  const getUserId = () => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      return user.user_id || user.id || null;
    } catch {
      return null;
    }
  };

  const userId = getUserId();

  // Course icons and colors
  const courseDetails = {
    "Java Programming": { icon: "♨", color: "java" },
    "Python": { icon: "🐍", color: "python" },
    "React.js": { icon: "⚛", color: "react" },
    "HTML & CSS": { icon: "▣", color: "html" },
    "SQL & Database": { icon: "▤", color: "sql" }
  };

  // Fetch all courses and student's enrollments
  useEffect(() => {

    const fetchCourses = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "http://localhost:5001/api/courses"
        );

        if (!response.ok) {
          throw new Error("Unable to fetch courses");
        }

        const data = await response.json();
        setCourses(data);

        if (userId) {
          const enrolledResponse = await fetch(
            `http://localhost:5001/api/courses/enrolled/${userId}`
          );

          if (!enrolledResponse.ok) {
            throw new Error("Unable to fetch your enrollments");
          }

          const enrolledData = await enrolledResponse.json();

          setEnrolledIds(
            enrolledData.map(course => Number(course.course_id))
          );
        } else {
          setEnrolledIds([]);
        }

      } catch (err) {
        console.log("Courses Error:", err);
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();

  }, [userId]);

  // Enroll student
  const handleEnroll = async (courseId) => {

    if (!userId) {
      setMessage("Please log in to enroll in a course.");
      return;
    }

    try {
      setEnrollingId(courseId);
      setMessage("");
      setError("");

      const response = await fetch(
        "http://localhost:5001/api/courses/enroll",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            user_id: Number(userId),
            course_id: Number(courseId)
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 409) {
          setEnrolledIds(prev =>
            [...new Set([...prev, Number(courseId)])]
          );
          setMessage("You are already enrolled in this course.");
          return;
        }

        throw new Error(data.message || "Enrollment failed.");
      }

      setEnrolledIds(prev => [...prev, Number(courseId)]);

      setMessage(
        "Successfully enrolled! You can find this course in My Learning."
      );

    } catch (err) {
      console.log("Enrollment Error:", err);
      setError(err.message || "Unable to enroll. Please try again.");
    } finally {
      setEnrollingId(null);
    }
  };

  // Unenroll student
  const handleUnenroll = async (courseId) => {

    if (!userId) {
      setMessage("Please log in first.");
      return;
    }

    const confirmUnenroll = window.confirm(
      "Are you sure you want to unenroll from this course? Your saved lesson progress will also be deleted."
    );

    if (!confirmUnenroll) {
      return;
    }

    try {
      setUnenrollingId(courseId);
      setMessage("");
      setError("");

      const response = await fetch(
        "http://localhost:5001/api/courses/unenroll",
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            userId: Number(userId),
            courseId: Number(courseId)
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unenrollment failed.");
      }

      setEnrolledIds(prev =>
        prev.filter(id => id !== Number(courseId))
      );

      setMessage(
        "Successfully unenrolled! You can enroll again anytime."
      );

    } catch (err) {
      console.log("Unenrollment Error:", err);
      setError(err.message || "Unable to unenroll. Please try again.");
    } finally {
      setUnenrollingId(null);
    }
  };

  // Search and category filters
  const filteredCourses = courses.filter((course) => {

    const matchesSearch =
      course.course_name.toLowerCase().includes(search.toLowerCase()) ||
      (course.description || "").toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      activeFilter === "All" ||
      course.category === activeFilter;

    return matchesSearch && matchesCategory;
  });

  const categories = [
    "All",
    ...new Set(courses.map(course => course.category).filter(Boolean))
  ];

  return (

    <div className="courses-page">

      {/* Header */}
      <div className="courses-header">

        <div>
          <span className="courses-eyebrow">
            ✦ EXPAND YOUR SKILLS
          </span>

          <h1>
            Explore <span>Courses</span>
          </h1>

          <p>
            Discover new skills, learn at your own pace,
            and build your future.
          </p>
        </div>

        <div className="courses-header-count">
          <span>{courses.length}</span>
          <small>Available Courses</small>
        </div>

      </div>

      {/* Search */}
      <div className="courses-toolbar">

        <div className="courses-search">
          <span>⌕</span>

          <input
            type="text"
            placeholder="Search courses..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

      </div>

      {/* Category filters */}
      <div className="courses-filters">

        {categories.map(category => (

          <button
            key={category}
            className={
              activeFilter === category ? "course-filter-active" : ""
            }
            onClick={() => setActiveFilter(category)}
          >
            {category === "All" ? "All Courses" : category}
          </button>

        ))}

      </div>

      {/* Messages */}
      {message && (
        <div className="courses-message success-message">
          {message}
        </div>
      )}

      {error && (
        <div className="courses-message error-message">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="courses-empty">
          Loading courses...
        </div>
      )}

      {/* Course cards */}
      {!loading && !error && (

        <div className="courses-grid">

          {filteredCourses.map(course => {

            const details = courseDetails[course.course_name] || {
              icon: "📚",
              color: "default"
            };

            const isEnrolled = enrolledIds.includes(
              Number(course.course_id)
            );

            return (

              <div className="explore-course-card" key={course.course_id}>

                <div className="explore-card-top">

                  <div className={`explore-course-icon ${details.color}`}>
                    {details.icon}
                  </div>

                  <span className="explore-course-category">
                    {course.category}
                  </span>

                </div>

                <h2>{course.course_name}</h2>

                <p className="explore-course-description">
                  {course.description}
                </p>

                <div className="explore-course-meta">
                  <span>▤ &nbsp;{course.total_lessons} Lessons</span>
                  <span>◷ &nbsp;Self-paced</span>
                </div>

                <div className="explore-card-footer">

                  {isEnrolled ? (

                    <div className="enrolled-actions">

                      <button
                        className="explore-enrolled-button"
                        disabled
                      >
                        ✓ Enrolled
                      </button>

                      <button
                        className="explore-enroll-button"
                        onClick={() => handleUnenroll(course.course_id)}
                        disabled={
                          unenrollingId !== null ||
                          enrollingId !== null
                        }
                      >
                        {unenrollingId === course.course_id
                          ? "Unenrolling..."
                          : "Unenroll"}
                      </button>

                    </div>

                  ) : (

                    <button
                      className="explore-enroll-button"
                      onClick={() => handleEnroll(course.course_id)}
                      disabled={
                        enrollingId !== null ||
                        unenrollingId !== null
                      }
                    >
                      {enrollingId === course.course_id
                        ? "Enrolling..."
                        : "Enroll Now →"}
                    </button>

                  )}

                </div>

              </div>

            );

          })}

          {filteredCourses.length === 0 && (
            <div className="courses-empty">
              No courses found. Try another search.
            </div>
          )}

        </div>

      )}

    </div>

  );

}

export default Courses;
