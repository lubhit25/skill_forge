
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "../styles/SignUp.css";


function SignUp() {

  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [gender, setGender] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim() || !email.trim() || !gender || !password || !confirmPassword) {
      setError("All fields are required!");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("http://localhost:5001/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password: password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "SignUp failed!");
      }

      alert("SignUp successful!");

      navigate("/login");

    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signUp-page">

      <div className="signUp-blur signUp-blur1"></div>
      <div className="signUp-blur signUp-blur2"></div>

      <div className="signUp-container">

        {/* LEFT PANEL */}

        <div className="signUp-left">

          <h1>Join SkillForge 🚀</h1>

          <p>
            Create your account and start building your
            personalized career journey.
          </p>

          <div className="signUp-features">

            <div className="signUp-item">
              <i className="fa-solid fa-graduation-cap"></i>
              <span>Learn new skills</span>
            </div>

            <div className="signUp-item">
              <i className="fa-solid fa-chart-line"></i>
              <span>Track your progress</span>
            </div>

            <div className="signUp-item">
              <i className="fa-solid fa-route"></i>
              <span>Build your career roadmap</span>
            </div>

          </div>

        </div>

        {/* RIGHT PANEL */}

        <div className="signUp-box">

          <h2>Sign Up</h2>

          <form onSubmit={handleSignUp}>

            <div className="signUp-input-box">
              <i className="fa-solid fa-user"></i>

              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="signUp-input-box">
              <i className="fa-solid fa-envelope"></i>

              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="signUp-input-box">
              <i className="fa-solid fa-venus-mars"></i>

              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
              >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="signUp-input-box">
              <i className="fa-solid fa-lock"></i>

              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <i
                className={`fa-solid ${showPassword ? "fa-eye-slash" : "fa-eye"} signUp-eye`}
                onClick={() => setShowPassword(!showPassword)}
              ></i>
            </div>

            <div className="signUp-input-box">
              <i className="fa-solid fa-lock"></i>

              <input
                type={showConfirm ? "text" : "password"}
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />

              <i
                className={`fa-solid ${showConfirm ? "fa-eye-slash" : "fa-eye"} signUp-eye`}
                onClick={() => setShowConfirm(!showConfirm)}
              ></i>
            </div>

            {error && (
              <p className="signUp-error">{error}</p>
            )}

            <button type="submit" disabled={loading}>
              {loading ? "Creating Account..." : "Sign Up"}
            </button>

          </form>

          <div className="signUp-login">
            Already have an account?{" "}
            <Link to="/login">Login</Link>
          </div>

        </div>

      </div>
    </div>
  );
}

export default SignUp;
