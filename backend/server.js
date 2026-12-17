console.log("🔥 THIS SERVER.JS FILE IS RUNNING 🔥");

const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./db");
const authRoutes = require("./auth");
const courseRoutes = require("./course");
const achievementRoutes = require("./achievement");
const progressRoutes = require("./progress");
const assessmentRoutes = require("./assessment");

const app = express();
//Middleware
app.use(cors());
app.use(express.json());
//temporary test route
app.get("/test", (req, res) => {
    res.send("TEST ROUTE WORKING");
});

app.get("/", (req, res) => {
    res.send("SkillForge Backend is Running!");
});

app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/achievements", achievementRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/assessment", assessmentRoutes);

app.get("/api/users", (req, res) => {
    db.query(
        "SELECT user_id, name, email FROM users",
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: "Error fetching users"
                });
            }

            res.json(result);
        }
    );
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
