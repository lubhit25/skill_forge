
import React, { useState } from "react";
import "../styles/Settings.css";

function Settings() {
  const [activeTab, setActiveTab] = useState("Account");

  const settingsMenu = [
    { name: "Account", icon: "👤" },
    { name: "Notifications", icon: "🔔" },
    { name: "Appearance", icon: "🎨" },
    { name: "Security", icon: "🔒" }
  ];

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const renderContent = () => {
    switch (activeTab) {
      case "Account":
        return (
          <div className="settings-content">
            <div className="settings-section-header">
              <h2>Account Information</h2>
              <p>Manage your personal account details.</p>
            </div>

            <div className="settings-card">
              <div className="settings-profile">
                <div className="settings-avatar">
                  {(user.name || "S").charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3>{user.name || "Student"}</h3>
                  <p>{user.email || "No email available"}</p>
                </div>
              </div>

              <div className="settings-divider"></div>

              <div className="settings-field">
                <label>Full Name</label>
                <input
                  type="text"
                  defaultValue={user.name || ""}
                  placeholder="Enter your full name"
                  disabled
                />
              </div>

              <div className="settings-field">
                <label>Email Address</label>
                <input
                  type="email"
                  defaultValue={user.email || ""}
                  placeholder="Enter your email"
                  disabled
                />
              </div>

              <p className="settings-note">
                Profile editing will be added in a later step.
              </p>
            </div>
          </div>
        );

      case "Notifications":
        return (
          <div className="settings-content">
            <div className="settings-section-header">
              <h2>Notifications</h2>
              <p>Choose which notifications you want to receive.</p>
            </div>

            <div className="settings-card">
              {[
                ["Learning Reminders", "Get reminders to continue learning."],
                ["Achievement Alerts", "Stay updated when you earn achievements."],
                ["Weekly Reports", "Receive updates about your learning progress."]
              ].map(([title, description]) => (
                <div className="settings-option" key={title}>
                  <div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </div>
                  <input type="checkbox" defaultChecked />
                </div>
              ))}
            </div>
          </div>
        );

      case "Appearance":
        return (
          <div className="settings-content">
            <div className="settings-section-header">
              <h2>Appearance</h2>
              <p>Customize how SkillForge looks on your screen.</p>
            </div>

            <div className="settings-card">
              <div className="settings-option">
                <div>
                  <h3>Dark Theme</h3>
                  <p>Keep the classic SkillForge dark appearance.</p>
                </div>
                <span className="settings-active-label">Active</span>
              </div>
              <div className="settings-divider"></div>
              <p className="settings-note">
                Additional theme options can be added later.
              </p>
            </div>
          </div>
        );

      case "Security":
        return (
          <div className="settings-content">
            <div className="settings-section-header">
              <h2>Security</h2>
              <p>Manage your account security.</p>
            </div>

            <div className="settings-card">
              <div className="settings-option">
                <div>
                  <h3>Password</h3>
                  <p>Keep your account secure with a strong password.</p>
                </div>
                <button className="settings-secondary-btn" disabled>
                  Change Password
                </button>
              </div>

              <div className="settings-divider"></div>

              <div className="settings-option">
                <div>
                  <h3>Logout</h3>
                  <p>Sign out of your SkillForge account.</p>
                </div>
                <button
                  className="settings-logout-btn"
                  onClick={() => {
                    localStorage.removeItem("user");
                    localStorage.removeItem("rememberMe");
                    window.location.href = "/login";
                  }}
                >
                  Log Out
                </button>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="settings-page">
      <div className="settings-page-header">
        <div>
          <h1>Settings</h1>
          <p>Manage your account and personalize your experience.</p>
        </div>
      </div>

      <div className="settings-layout">
        <div className="settings-navigation">
          <h3>Settings</h3>

          {settingsMenu.map((item) => (
            <button
              key={item.name}
              className={`settings-nav-item ${
                activeTab === item.name ? "active" : ""
              }`}
              onClick={() => setActiveTab(item.name)}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </div>

        <div className="settings-main">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}

export default Settings;
