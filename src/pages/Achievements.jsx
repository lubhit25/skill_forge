
import React, { useEffect, useState } from "react";
import "../styles/Achievements.css";

function Achievements() {
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAchievements = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("user"));

        if (!user?.user_id) {
          throw new Error("User information not found.");
        }

        const response = await fetch(
          `http://localhost:5001/api/achievements/${user.user_id}`
        );

        if (!response.ok) {
          throw new Error("Unable to load achievements.");
        }

        const data = await response.json();
        setAchievements(data.achievements || []);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAchievements();
  }, []);

  if (loading) {
    return <div className="achievements-page">Loading achievements...</div>;
  }

  if (error) {
    return <div className="achievements-page">{error}</div>;
  }

  const unlockedCount = achievements.filter(
    (item) => item.unlocked
  ).length;

  return (
    <div className="achievements-page">

      <div className="achievements-header">
        <h1>Achievements</h1>
        <p>Celebrate your learning milestones and accomplishments.</p>
      </div>

      <div className="achievement-summary">
        <div>
          <h2>{unlockedCount}</h2>
          <p>Unlocked Badges</p>
        </div>

        <div>
          <h2>{achievements.length}</h2>
          <p>Total Badges</p>
        </div>
      </div>

      <div className="achievement-grid">
        {achievements.map((item) => (
          <div
            className={`achievement-card ${
              item.unlocked ? "unlocked" : "locked"
            }`}
            key={item.id}
          >
            <div className="achievement-icon">
              {item.icon}
            </div>

            <h3>{item.title}</h3>
            <p>{item.description}</p>

            <div className="achievement-progress">
              <div
                className="achievement-progress-fill"
                style={{ width: `${item.progress || 0}%` }}
              />
            </div>

            <span>
              {item.unlocked
                ? "Unlocked"
                : `${item.current || 0} / ${item.target || 0}`}
            </span>
          </div>
        ))}
      </div>

    </div>
  );
}

export default Achievements;
