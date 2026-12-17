
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "../styles/LessonPage.css";

function LessonPage() {

    const { courseId, lessonId } = useParams();
    const navigate = useNavigate();

    const [lesson, setLesson] = useState(null);
    const [loading, setLoading] = useState(true);
    const [completed, setCompleted] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");

    useEffect(() => {

        fetch(`http://localhost:5001/api/courses/${courseId}/lessons`)
            .then(res => res.json())
            .then(data => {

                const selectedLesson = data.find(
                    item => item.lesson_id === Number(lessonId)
                );

                setLesson(selectedLesson);
                setLoading(false);

            })
            .catch(error => {
                console.log(error);
                setLoading(false);
            });

    }, [courseId, lessonId]);


    // MARK LESSON AS COMPLETED
    const handleCompleteLesson = async () => {

        try {

            const user = JSON.parse(localStorage.getItem("user"));

            const userId = user?.user_id || user?.id;

            if (!userId) {
                setMessage("Please login again.");
                return;
            }

            setSaving(true);
            setMessage("");

            const response = await fetch(
                "http://localhost:5001/api/courses/complete-lesson",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        userId: userId,
                        courseId: Number(courseId),
                        lessonId: Number(lessonId)
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Something went wrong");
            }

            setCompleted(true);
            setMessage("Lesson completed successfully! 🎉");

        } catch (error) {

            console.log(error);
            setMessage(error.message);

        } finally {

            setSaving(false);

        }
    };


    if (loading) {
        return <p>Loading lesson...</p>;
    }

    if (!lesson) {
        return <p>Lesson not found.</p>;
    }


    return (

        <div className="lesson-page">

            <button
                className="lesson-back-btn"
                onClick={() => navigate(`/course/${courseId}`)}
            >
                ← Back to Lessons
            </button>

            <div className="lesson-content-card">

                <h1>
                    {lesson.lesson_order}. {lesson.lesson_title}
                </h1>

                <div className="lesson-divider"></div>

                <div className="lesson-text">
                    {lesson.lesson_content}
                </div>

                <button
                    className="complete-lesson-btn"
                    onClick={handleCompleteLesson}
                    disabled={completed || saving}
                >
                    {completed
                        ? "✓ Completed"
                        : saving
                            ? "Saving..."
                            : "✓ Mark as Completed"}
                </button>

                {message && (
                    <p className="completion-message">
                        {message}
                    </p>
                )}

            </div>

        </div>

    );
}

export default LessonPage;
