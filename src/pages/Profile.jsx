
import React, { useEffect, useState } from "react";
import "../styles/Profile.css";

const Profile = () => {
    const [user, setUser] = useState({});
    const [stats, setStats] = useState({});
    const [achievements, setAchievements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const savedUser = localStorage.getItem("user");

                if (!savedUser) {
                    setError("Please log in to view your profile.");
                    setLoading(false);
                    return;
                }

                const loggedInUser = JSON.parse(savedUser);

                if (!loggedInUser.user_id) {
                    setError("User ID not found. Please log in again.");
                    setLoading(false);
                    return;
                }

                const userId = loggedInUser.user_id;

                // Fetch personal information and learning statistics
                const [profileResponse, progressResponse] = await Promise.all([
                    fetch(`http://localhost:5001/api/auth/profile/${userId}`),
                    fetch(`http://localhost:5001/api/progress/${userId}`)
                ]);

                const profileData = await profileResponse.json();
                const progressData = await progressResponse.json();

                if (!profileResponse.ok) {
                    throw new Error(
                        profileData.message || "Unable to fetch profile"
                    );
                }

                if (!progressResponse.ok) {
                    throw new Error(
                        progressData.message || "Unable to fetch learning statistics"
                    );
                }

                setUser(profileData.user);
                setStats(progressData.summary || {});

                // Fetch existing achievements
                try {
                    const achievementResponse = await fetch(
                        `http://localhost:5001/api/achievements/${userId}`
                    );

                    const achievementData = await achievementResponse.json();

                    if (!achievementResponse.ok) {
                        throw new Error(
                            achievementData.message || "Unable to fetch achievements"
                        );
                    }

                    setAchievements(achievementData.achievements || []);

                } catch (achievementError) {
                    console.error("Achievements error:", achievementError);
                    setAchievements([]);
                }

            } catch (error) {
                console.error("Profile error:", error);
                setError(error.message || "Something went wrong.");
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    if (loading) {
        return <div className="profile-page">Loading profile...</div>;
    }

    if (error) {
        return <div className="profile-page">{error}</div>;
    }

    const userName = user.name || "Student";
    const firstLetter = userName.charAt(0).toUpperCase();

    const unlockedAchievements = achievements.filter(
        achievement => achievement.unlocked
    );

    return (
        <div className="profile-page">

            <div className="profile-heading">
                <h1>My Profile</h1>
                <p>Manage your profile, track your progress and view your achievements.</p>
            </div>

            <div className="profile-banner">
                <div className="profile-avatar">{firstLetter}</div>

                <div className="profile-user-details">
                    <h2>{userName}</h2>
                    <p>{user.email || "Email not available"}</p>
                    <span>Student</span>
                </div>

                <button className="edit-profile-btn">
                    ✏️ Edit Profile
                </button>
            </div>

            <div className="profile-content">

                <div className="profile-card personal-card">
                    <h2>👤 Personal Information</h2>

                    <div className="profile-info">
                        <span>Full Name</span>
                        <strong>{userName}</strong>
                    </div>

                    <div className="profile-info">
                        <span>Email</span>
                        <strong>{user.email || "Not available"}</strong>
                    </div>

                    <div className="profile-info">
                        <span>User ID</span>
                        <strong>{user.user_id}</strong>
                    </div>

                    <div className="profile-info">
                        <span>Role</span>
                        <strong>Student</strong>
                    </div>
                </div>

                <div className="profile-card">
                    <h2>📊 My Learning Stats</h2>

                    <div className="profile-stats">
                        <div className="profile-stat">
                            <h3>{stats.totalCourses ?? 0}</h3>
                            <p>Courses Enrolled</p>
                        </div>

                        <div className="profile-stat">
                            <h3>{stats.completedCourses ?? 0}</h3>
                            <p>Completed</p>
                        </div>

                        <div className="profile-stat">
                            <h3>{stats.learningHours ?? 0}</h3>
                            <p>Learning Hours</p>
                        </div>

                        <div className="profile-stat">
                            <h3>{stats.overallProgress ?? 0}%</h3>
                            <p>Overall Progress</p>
                        </div>
                    </div>
                </div>

                <div className="profile-card">
                    <h2>🏆 My Achievements</h2>

                    <div className="profile-achievements">

                        {unlockedAchievements.length > 0 ? (
                            <div className="profile-achievement-list">
                                {unlockedAchievements.map(achievement => (
                                    <div
                                        className="profile-achievement-item"
                                        key={achievement.id}
                                    >
                                        <div className="profile-achievement-icon">
                                            {achievement.icon}
                                        </div>

                                        <div className="profile-achievement-details">
                                            <strong>{achievement.title}</strong>
                                            <p>{achievement.description}</p>
                                        </div>

                                        <span className="achievement-unlocked">
                                            Unlocked
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p>
                                No badges unlocked yet. Keep learning to earn
                                your first achievement!
                            </p>
                        )}

                    </div>
                </div>

                <div className="profile-card">
                    <h2>⚙️ Account Settings</h2>

                    <div className="profile-setting">
                        Edit Profile <span>→</span>
                    </div>

                    <div className="profile-setting">
                        Change Password <span>→</span>
                    </div>

                    <div className="profile-setting">
                        Notification Preferences <span>→</span>
                    </div>

                    <div className="profile-setting">
                        Privacy Settings <span>→</span>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Profile;
