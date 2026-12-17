
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Learning from "./pages/Learning";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import SignUp from "./pages/SignUp";
import Courses from "./pages/Courses";
import CourseContent from "./pages/CourseContent";
import LessonPage from "./pages/LessonPage";
import LearningInsights from "./pages/LearningInsights";
import Achievements from "./pages/Achievements";
import Progress from "./pages/Progress";
import SkillAssessment from "./pages/SkillAssessment";
import Recommendations from "./pages/Recommendations";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";

// Protected Route
function ProtectedRoute({ children }) {
  const user = localStorage.getItem("user");

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function Placeholder({ title }) {
  return (
    <div style={{ padding: "30px", color: "white" }}>
      <h1>{title}</h1>
      <p>This page will be converted into React soon.</p>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Authentication Pages */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />

        {/* Course Content */}
        <Route
          path="/course/:courseId"
          element={
            <ProtectedRoute>
              <CourseContent />
            </ProtectedRoute>
          }
        />

        {/* Lesson Page */}
        <Route
          path="/course/:courseId/lesson/:lessonId"
          element={
            <ProtectedRoute>
              <Layout>
                <LessonPage />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Home / Landing Page */}
<Route
  path="/"
  element={<Home />}
/>

        {/* Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Layout title="Dashboard">
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Explore Courses */}
        <Route
          path="/courses"
          element={
            <ProtectedRoute>
              <Layout title="Explore Courses">
                <Courses />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Learning */}
        <Route
          path="/learning"
          element={
            <ProtectedRoute>
              <Layout title="My Learning">
                <Learning />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Learning Insights */}
        <Route
          path="/learning-insights"
          element={
            <ProtectedRoute>
              <Layout title="Learning Insights">
                <LearningInsights />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Other Pages */}
        <Route
    path="/achievements"
    element={
        <ProtectedRoute>
            <Layout title="Achievements">
                <Achievements />
            </Layout>
        </ProtectedRoute>
    }
/>

       {/* Progress */}
<Route
  path="/progress"
  element={
    <ProtectedRoute>
      <Layout title="Progress">
        <Progress />
      </Layout>
    </ProtectedRoute>
  }
/>

        <Route
  path="/assessment"
  element={
    <ProtectedRoute>
      <Layout title="Skill Assessment">
        <SkillAssessment />
      </Layout>
    </ProtectedRoute>
  }
/>

        <Route
          path="/roadmap"
          element={
            <ProtectedRoute>
              <Layout title="Career Roadmap">
                <Placeholder title="Career Roadmap" />
              </Layout>
            </ProtectedRoute>
          }
        />

      <Route
  path="/recommendations"
  element={
    <ProtectedRoute>
      <Layout title="Recommendations">
        <Recommendations />
      </Layout>
    </ProtectedRoute>
  }
/>
 <Route
  path="/profile"
  element={
    <ProtectedRoute>
      <Layout title="Profile">
        <Profile />
      </Layout>
    </ProtectedRoute>
  }
/>
       <Route
  path="/settings"
  element={
    <ProtectedRoute>
      <Layout>
        <Settings />
      </Layout>
    </ProtectedRoute>
  }
/>

        {/* Unknown Routes */}
        <Route
          path="*"
          element={<Navigate to="/dashboard" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
