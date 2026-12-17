
import { NavLink } from "react-router-dom";
import "../styles/Sidebar.css";

function Sidebar() {
  return (
    <aside className="sidebar">

      <div className="brand">
        🎓 SkillForge
      </div>

      <nav className="sidebar-nav">

        <NavLink to="/dashboard">🏠 Dashboard</NavLink>
        {/* <NavLink to="/roadmap">🗺️ Career Roadmap</NavLink> */}
        <NavLink to="/courses">📖 Explore Courses</NavLink>
        <NavLink to="/learning">📚 My Learning</NavLink>
        <NavLink to="/learning-insights">📊 Learning Insights</NavLink>
        <NavLink to="/achievements">🏆 Achievements</NavLink>
        <NavLink to="/progress">📈 Progress</NavLink>
        <NavLink to="/assessment">🧠 Skill Assessment</NavLink>
        <NavLink to="/recommendations">✨ Recommendations</NavLink>
        <NavLink to="/profile">👤 Profile</NavLink>
        <NavLink to="/settings">⚙️ Settings</NavLink>

      </nav>

      <div className="sidebar-bottom">
        <NavLink to="/login">↪ Logout</NavLink>
      </div>

    </aside>
  );
}

export default Sidebar;

