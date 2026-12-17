
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "../styles/CourseContent.css";

function CourseContent() {

    const { courseId } = useParams();
    const navigate = useNavigate();

    const [course, setCourse] = useState(null);
    const [lessons, setLessons] = useState([]);

    const lessonIcons = ["📖", "⚙️", "</>", "▤", "±", "🔀", "🔄", "▦", "ƒ", "🧩"];

    useEffect(() => {

        // Fetch course details
        fetch("http://localhost:5001/api/courses")
            .then(res => res.json())
            .then(data => {
                const selectedCourse = data.find(
                    item => item.course_id === Number(courseId)
                );

                setCourse(selectedCourse);
            })
            .catch(error => console.log("Course error:", error));

        // Fetch lessons
        fetch(`http://localhost:5001/api/courses/${courseId}/lessons`)
            .then(res => res.json())
            .then(data => setLessons(data))
            .catch(error => console.log("Lessons error:", error));

    }, [courseId]);

    if (!course) {
        return <p className="course-loading">Loading course...</p>;
    }

    const titleParts = course.course_name.split(" ");

    return (

        <div className="course-content-page">

            {/* COURSE BANNER */}

            <div className="course-banner">

                <div className="course-banner-icon">
                    <span>
                        {course.course_name.toLowerCase().includes("java")
                            ? "☕"
                            : "💻"}
                    </span>
                </div>

                <div className="course-banner-divider"></div>

                <div className="course-banner-content">

                    <h1>
                        {titleParts[0]}{" "}
                        <span>
                            {titleParts.slice(1).join(" ")}
                        </span>
                    </h1>

                    <p>{course.description}</p>

                    <div className="banner-decoration">
                        <span></span>
                        <b>✦</b>
                        <span></span>
                    </div>

                </div>

                <div className="banner-code">
                    &lt;/&gt;
                </div>

                <button
                    className="course-back-button"
                    onClick={() => navigate("/learning")}
                >
                    ← Back to My Learning
                </button>

            </div>


            {/* LESSONS SECTION */}

            <div className="lessons-section">

                <h2 className="lessons-heading">
                    <span></span>
                    Lessons
                </h2>

                <div className="lessons-list">

                    {lessons.length > 0 ? (

                        lessons.map((lesson, index) => (

                            <div
                                className="lesson-card"
                                key={lesson.lesson_id}
                            >

                                {/* Lesson Icon */}

                                <div className="lesson-icon">
                                    {lessonIcons[index % lessonIcons.length]}
                                </div>

                                {/* Lesson Information */}

                                <div className="lesson-info">

                                    <h3>
                                        {lesson.lesson_order}. {lesson.lesson_title}
                                    </h3>

                                    <p>
                                        {lesson.lesson_content}
                                    </p>

                                </div>

                                {/* Start Lesson Button */}

                                <button
                                className="lesson-start-button"
                                onClick={() =>
                                navigate(`/course/${courseId}/lesson/${lesson.lesson_id}`)
                                }
                                >
                                <span>▶</span>
                                    Start Lesson
                                <span>→</span>
                                </button>
                                </div>

                        ))

                    ) : (

                        <p className="no-lessons">
                            No lessons available for this course yet.
                        </p>

                    )}

                </div>

            </div>

        </div>

    );
}

export default CourseContent;
