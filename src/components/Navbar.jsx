
import "../styles/Navbar.css";

function Navbar({ title }) {

  // Get logged-in user from localStorage
  const user = JSON.parse(localStorage.getItem("user") || "null");

  // Get user's name
  const userName = user?.name || "Student";

  // Get first letter of user's name
  const firstLetter = userName.trim().charAt(0).toUpperCase();

  return (
    <header className="navbar">

      <h2>{title}</h2>

      <div className="navbar-right">

        <input
          type="text"
          placeholder="Search courses..."
          className="navbar-search"
        />

        <button className="notification-btn">
          🔔
        </button>

        <div className="user-info">
          <div className="user-avatar">{firstLetter}</div>
          <span>{userName}</span>
        </div>

      </div>

    </header>
  );
}

export default Navbar;

