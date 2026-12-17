
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [message, setMessage] = useState("");

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch(
        "http://localhost:5001/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ email, password })
        }
      );

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("user", JSON.stringify(data.user));

        if (remember) {
          localStorage.setItem("rememberMe", "true");
        }

        navigate("/dashboard");
      } else {
        setMessage(data.message || "Invalid email or password");
      }

    } catch (error) {
      setMessage("Unable to connect to server");
    }
  };

  return (
    <div className="login-page">

      <div className="blur blur1"></div>
      <div className="blur blur2"></div>

      <div className="login-container">

        <div className="left">

          <h1>Welcome Back 👋</h1>

          <p>
            Continue your learning journey and track your Career Readiness
            with SkillForge.
          </p>

          <div className="features">

            <div className="item">
              <i className="fa-solid fa-road"></i>
              <span>Personalized Roadmaps</span>
            </div>

            <div className="item">
              <i className="fa-solid fa-chart-line"></i>
              <span>Career Readiness Score</span>
            </div>

            <div className="item">
              <i className="fa-solid fa-trophy"></i>
              <span>Achievements & Badges</span>
            </div>

          </div>

        </div>

        <div className="login-box">

          <h2>Login</h2>

          <p>Access your SkillForge dashboard</p>

          <form onSubmit={handleLogin}>

            <div className="input-box">
              <i className="fa-solid fa-envelope"></i>

              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="input-box">
              <i className="fa-solid fa-lock"></i>

              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="options">

              <label>
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                Remember Me
              </label>

              <Link to="/forgot">Forgot Password?</Link>

            </div>

            <button type="submit">
              Login
            </button>

            {message && (
              <p className="login-message">{message}</p>
            )}

          </form>

          <div className="or">OR</div>

          <button className="google" type="button">
            <i className="fa-brands fa-google"></i>
            Continue with Google
          </button>

          <div className="signup">
            Don't have an account?
            <Link to="/signup">Sign Up</Link>
          </div>

        </div>

      </div>

    </div>
  );
}

export default Login;
