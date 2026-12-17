
const express = require("express");
const router = express.Router();
const db = require("./db");

// GET ALL ASSESSMENTS
router.get("/", (req, res) => {
    const sql = `
        SELECT
            a.assessment_id,
            a.title,
            a.category,
            a.icon,
            a.duration_minutes,
            COUNT(q.question_id) AS total_questions
        FROM assessments a
        LEFT JOIN assessment_questions q
            ON a.assessment_id = q.assessment_id
        GROUP BY a.assessment_id
        ORDER BY a.assessment_id
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({
                message: "Failed to fetch assessments"
            });
        }

        res.json(results);
    });
});


// GET QUESTIONS FOR AN ASSESSMENT
router.get("/:assessmentId/questions", (req, res) => {
    const assessmentId = Number(req.params.assessmentId);

    if (!Number.isInteger(assessmentId) || assessmentId <= 0) {
        return res.status(400).json({
            message: "Invalid assessment ID"
        });
    }

    const sql = `
        SELECT
            question_id,
            question_text,
            option_a,
            option_b,
            option_c,
            option_d,
            difficulty
        FROM assessment_questions
        WHERE assessment_id = ?
        ORDER BY question_id
    `;

    db.query(sql, [assessmentId], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({
                message: "Failed to fetch questions"
            });
        }

        const questions = results.map(q => ({
            question_id: q.question_id,
            question: q.question_text,
            options: [
                q.option_a,
                q.option_b,
                q.option_c,
                q.option_d
            ],
            difficulty: q.difficulty
        }));

        res.json(questions);
    });
});


// SUBMIT ASSESSMENT
router.post("/submit", (req, res) => {
    const { userId, assessmentId, answers } = req.body;

    if (
        !Number.isInteger(Number(userId)) ||
        Number(userId) <= 0 ||
        !Number.isInteger(Number(assessmentId)) ||
        Number(assessmentId) <= 0 ||
        !Array.isArray(answers)
    ) {
        return res.status(400).json({
            message: "Invalid assessment submission"
        });
    }

    const sql = `
        SELECT question_id, correct_option
        FROM assessment_questions
        WHERE assessment_id = ?
    `;

    db.query(sql, [assessmentId], (err, questions) => {
        if (err) {
            console.error(err);
            return res.status(500).json({
                message: "Failed to evaluate assessment"
            });
        }

        if (questions.length === 0) {
            return res.status(404).json({
                message: "Assessment questions not found"
            });
        }

        const answerMap = new Map();

        for (const answer of answers) {
            const questionId = Number(answer.questionId);
            const selectedOption = answer.selectedOption;

            if (
                !Number.isInteger(questionId) ||
                ![0, 1, 2, 3].includes(selectedOption) ||
                answerMap.has(questionId)
            ) {
                return res.status(400).json({
                    message: "Invalid or duplicate answer"
                });
            }

            answerMap.set(questionId, selectedOption);
        }

        const validQuestionIds = new Set(
            questions.map(q => q.question_id)
        );

        for (const questionId of answerMap.keys()) {
            if (!validQuestionIds.has(questionId)) {
                return res.status(400).json({
                    message: "Answer contains an invalid question"
                });
            }
        }

        const total = questions.length;
        let attempted = 0;
        let correct = 0;

        const evaluatedAnswers = questions.map(q => {
            const selectedOption =
                answerMap.has(q.question_id)
                    ? answerMap.get(q.question_id)
                    : null;

            const isCorrect =
                selectedOption !== null &&
                selectedOption === q.correct_option;

            if (selectedOption !== null) attempted++;
            if (isCorrect) correct++;

            return {
                questionId: q.question_id,
                selectedOption,
                isCorrect
            };
        });

        const percentage = Number(
            ((correct / total) * 100).toFixed(2)
        );

        db.getConnection((connectionError, connection) => {
            if (connectionError) {
                console.error(connectionError);
                return res.status(500).json({
                    message: "Database connection failed"
                });
            }

            connection.beginTransaction(transactionError => {
                if (transactionError) {
                    connection.release();
                    return res.status(500).json({
                        message: "Could not start transaction"
                    });
                }

                const rollback = (error) => {
                    console.error(error);

                    connection.rollback(() => {
                        connection.release();

                        res.status(500).json({
                            message: "Failed to save assessment result"
                        });
                    });
                };

                const insertAttempt = `
                    INSERT INTO assessment_attempts
                    (user_id, assessment_id, total_questions,
                     attempted_questions, correct_answers,
                     score_percentage)
                    VALUES (?, ?, ?, ?, ?, ?)
                `;

                connection.query(
                    insertAttempt,
                    [
                        Number(userId),
                        Number(assessmentId),
                        total,
                        attempted,
                        correct,
                        percentage
                    ],
                    (insertError, result) => {
                        if (insertError) return rollback(insertError);

                        const attemptId = result.insertId;

                        const insertAnswer = `
                            INSERT INTO assessment_answers
                            (attempt_id, question_id, selected_option, is_correct)
                            VALUES (?, ?, ?, ?)
                        `;

                        const saveNext = (index) => {
                            if (index >= evaluatedAnswers.length) {
                                return connection.commit(commitError => {
                                    if (commitError) return rollback(commitError);

                                    connection.release();

                                    return res.json({
                                        message: "Assessment submitted successfully",
                                        attemptId,
                                        totalQuestions: total,
                                        attemptedQuestions: attempted,
                                        correctAnswers: correct,
                                        scorePercentage: percentage
                                    });
                                });
                            }

                            const answer = evaluatedAnswers[index];

                            connection.query(
                                insertAnswer,
                                [
                                    attemptId,
                                    answer.questionId,
                                    answer.selectedOption,
                                    answer.isCorrect
                                ],
                                insertError => {
                                    if (insertError) return rollback(insertError);

                                    saveNext(index + 1);
                                }
                            );
                        };

                        saveNext(0);
                    }
                );
            });
        });
    });
});


// GET USER ASSESSMENT HISTORY
router.get("/results/:userId", (req, res) => {
    const userId = Number(req.params.userId);

    if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(400).json({
            message: "Invalid user ID"
        });
    }

    const sql = `
        SELECT
            aa.attempt_id,
            aa.assessment_id,
            a.title,
            aa.total_questions,
            aa.attempted_questions,
            aa.correct_answers,
            aa.score_percentage,
            aa.submitted_at
        FROM assessment_attempts aa
        JOIN assessments a
            ON aa.assessment_id = a.assessment_id
        WHERE aa.user_id = ?
        ORDER BY aa.submitted_at DESC
    `;

    db.query(sql, [userId], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({
                message: "Failed to fetch assessment history"
            });
        }

        res.json(results);
    });
});

module.exports = router;
