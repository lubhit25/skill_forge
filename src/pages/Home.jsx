
import React from "react";
import { Link } from "react-router-dom";
import "../styles/Home.css";

const careerTracks = [
  { icon: "fa-code", name: "Frontend", skills: "HTML • CSS • React" },
  { icon: "fa-server", name: "Backend", skills: "Node • Express • SQL" },
  { icon: "fa-robot", name: "AI / ML", skills: "Python • TensorFlow" },
  { icon: "fa-shield-halved", name: "Cyber", skills: "Linux • Security" },
  { icon: "fa-chart-line", name: "Data", skills: "SQL • Power BI" }
];

const menuColumns = [
  {
    title: "Frontend",
    links: ["HTML", "CSS", "JavaScript", "React", "Next.js"]
  },
  {
    title: "Backend",
    links: ["Java", "Node.js", "Express", "Spring Boot", "MySQL"]
  },
  {
    title: "AI / ML",
    links: ["Python", "Machine Learning", "Deep Learning", "Data Science", "TensorFlow"]
  },
  {
    title: "Cyber Security",
    links: ["Linux", "Networking", "Ethical Hacking", "Pen Testing", "Security Tools"]
  }
];

const features = [
  ["fa-chart-line", "Career Readiness Score", "Know how close you are to becoming job-ready."],
  ["fa-brain", "AI Skill Gap Analysis", "Find missing technologies instantly."],
  ["fa-road", "Learning Roadmaps", "Learn technologies in the perfect order."],
  ["fa-medal", "Achievements", "Earn badges and maintain learning streaks."],
  ["fa-code", "Project Suggestions", "Receive portfolio projects based on completed skills."],
  ["fa-user-graduate", "Career Guidance", "Everything you need to prepare for placements."]
];

const careers = [
  {
    icon: "fa-code",
    title: "Frontend Developer",
    skills: "HTML, CSS, JavaScript, React, Tailwind CSS",
    count: "120 Skills"
  },
  {
    icon: "fa-laptop-code",
    title: "Full Stack Developer",
    skills: "React, Node.js, Express & MySQL",
    count: "180 Skills"
  },
  {
    icon: "fa-chart-simple",
    title: "Data Analyst",
    skills: "SQL, Excel, Power BI & Python",
    count: "95 Skills"
  },
  {
    icon: "fa-shield-halved",
    title: "Cyber Security",
    skills: "Networking, Linux & Ethical Hacking",
    count: "145 Skills"
  }
];

const testimonials = [
  {
    text: "SkillForge helped me understand exactly what skills I was missing. I finally had a clear roadmap.",
    initial: "A",
    name: "Akshnoor Kaur",
    role: "Frontend Developer"
  },
  {
    text: "Instead of randomly watching YouTube tutorials, I now follow one structured learning path.",
    initial: "R",
    name: "Rahul Sharma",
    role: "Full Stack Student"
  },
  {
    text: "The dashboard and readiness score kept me motivated throughout my learning journey.",
    initial: "S",
    name: "Simran Kaur",
    role: "Data Analyst"
  }
];

function Home() {
  return (
    <div className="home-page">

      {/* Background Glow */}
      <div className="home-blur blur-one"></div>
      <div className="home-blur blur-two"></div>

      {/* Navbar */}
      <header className="home-header">
        <nav className="home-nav">

          <Link to="/" className="home-logo">
            <i className="fa-solid fa-cubes"></i>
            <span>SkillForge</span>
          </Link>

          <ul className="home-nav-links">

            <li className="home-dropdown">
              <a href="#careers">
                Career Paths <i className="fa-solid fa-angle-down"></i>
              </a>

              <div className="home-mega-menu">
                {menuColumns.map((column) => (
                  <div className="menu-column" key={column.title}>
                    <h3>{column.title}</h3>

                    {column.links.map((link) => (
                      <a href="#careers" key={link}>
                        {link}
                      </a>
                    ))}
                  </div>
                ))}
              </div>
            </li>

            <li><a href="#roadmaps">Roadmaps</a></li>
            <li><a href="#features">Features</a></li>
            <li><a href="#contact">Contact</a></li>

          </ul>

          <div className="home-nav-buttons">
            <Link to="/login" className="home-login">Login</Link>
            <Link to="/signup" className="home-signup">Get Started</Link>
          </div>

        </nav>
      </header>

      {/* Hero Section */}
      <section className="home-hero" id="top">

        <div className="hero-left">

          <span className="hero-badge">
            <i className="fa-solid fa-bolt"></i>
            AI Powered Career Planning
          </span>

          <h1>
            Forge Your <span>Future</span> With The Smartest Career Roadmap
          </h1>

          <p>
            Discover your skill gaps, track your progress, and receive
            a personalized learning roadmap that guides you from
            beginner to job-ready.
          </p>

          <div className="hero-buttons">
            <Link to="/signup" className="home-btn-primary">
              Get Started Free
            </Link>

            <a href="#careers" className="home-btn-secondary">
              Explore Careers
            </a>
          </div>

          <div className="popular-tracks">

            <p className="track-heading">Popular Career Tracks</p>

            <div className="track-container">
              {careerTracks.map((track) => (
                <div className="track-card" key={track.name}>
                  <i className={`fa-solid ${track.icon}`}></i>
                  <h4>{track.name}</h4>
                  <p>{track.skills}</p>
                </div>
              ))}
            </div>

          </div>

        </div>

        {/* Orbit Animation */}
        <div className="hero-right">

          <div className="orbit">

            <div className="orbit-center">
              <h2>78%</h2>
              <p>Career Ready</p>
            </div>

            <div className="orbit-ring ring-one"></div>
            <div className="orbit-ring ring-two"></div>
            <div className="orbit-ring ring-three"></div>

            <div className="orbit-node node-html">HTML</div>
            <div className="orbit-node node-css">CSS</div>
            <div className="orbit-node node-js">JS</div>
            <div className="orbit-node node-react">React</div>
            <div className="orbit-node node-nodejs">Node</div>
            <div className="orbit-node node-sql">SQL</div>
            <div className="orbit-node node-git">Git</div>

          </div>

        </div>

      </section>

      {/* Statistics */}
      <section className="home-stats">

        {[
          ["15K+", "Students"],
          ["120+", "Career Roadmaps"],
          ["900+", "Skills"],
          ["500+", "Projects"]
        ].map(([number, label]) => (
          <div className="stat-card" key={label}>
            <h2>{number}</h2>
            <p>{label}</p>
          </div>
        ))}

      </section>

      {/* Dashboard Preview */}
      <section className="home-dashboard-preview" id="roadmaps">

        <div className="dashboard-description">

          <span className="section-tag">Dashboard Preview</span>

          <h2>
            Everything You Need To Become <span>Job Ready</span>
          </h2>

          <p>
            SkillForge analyzes your current skills, identifies what's
            missing, and creates a personalized roadmap with projects,
            certifications and progress tracking.
          </p>

          <Link to="/signup" className="home-btn-primary">
            Explore Dashboard
          </Link>

        </div>

        <div className="preview-card">

          <div className="preview-header">
            <h3>Career Dashboard</h3>
            <span className="online-dot"></span>
          </div>

          <div className="preview-progress">

            <div>
              <p>Career Readiness</p>
              <h2>78%</h2>
            </div>

            <div className="progress-circle">
              <span>78%</span>
            </div>

          </div>

          <div className="preview-skills">

            {[
              ["HTML", "100%", "100%"],
              ["CSS", "95%", "95%"],
              ["JavaScript", "80%", "80%"],
              ["React", "55%", "55%"]
            ].map(([name, percentage, width]) => (
              <div className="preview-skill" key={name}>
                <div className="skill-label">
                  <span>{name}</span>
                  <span>{percentage}</span>
                </div>

                <div className="skill-bar">
                  <div style={{ width }}></div>
                </div>
              </div>
            ))}

          </div>

        </div>

      </section>

      {/* Features */}
      <section className="home-features" id="features">

        <h5>WHY SKILLFORGE?</h5>
        <h2>Powerful Features Designed For Students</h2>

        <div className="feature-grid">

          {features.map(([icon, title, description]) => (
            <div className="feature-card" key={title}>
              <i className={`fa-solid ${icon}`}></i>
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
          ))}

        </div>

      </section>

      {/* Skill Gap Analysis */}
      <section className="home-gap">

        <div className="gap-description">
          <h5>SKILL GAP ANALYSIS</h5>

          <h2>
            See Exactly What You Need To Learn Next
          </h2>

          <p>
            Our AI compares your current skills with industry
            requirements and prepares a roadmap.
          </p>
        </div>

        <div className="gap-preview-card">

          <h3>Frontend Developer</h3>

          <div className="gap-lists">

            <div>
              <h4>Current Skills</h4>
              <ul>
                <li>✔ HTML</li>
                <li>✔ CSS</li>
                <li>✔ JavaScript</li>
                <li>✔ Bootstrap</li>
              </ul>
            </div>

            <div>
              <h4>Missing Skills</h4>
              <ul>
                <li>○ React</li>
                <li>○ Redux</li>
                <li>○ Git</li>
                <li>○ REST API</li>
              </ul>
            </div>

          </div>

          <Link to="/signup" className="gap-button">
            Generate Roadmap
          </Link>

        </div>

      </section>

      {/* Career Paths */}
      <section className="home-careers" id="careers">

        <div className="section-heading">
          <h5>CAREER PATHS</h5>
          <h2>Choose Your Dream Career</h2>
          <p>
            Explore different career paths and receive personalized roadmaps.
          </p>
        </div>

        <div className="career-grid">

          {careers.map((career) => (
            <div className="career-card" key={career.title}>
              <i className={`fa-solid ${career.icon}`}></i>
              <h3>{career.title}</h3>
              <p>{career.skills}</p>
              <span>{career.count}</span>
            </div>
          ))}

        </div>

      </section>

      {/* Testimonials */}
      <section className="home-testimonials">

        <div className="section-heading">
          <h5>SUCCESS STORIES</h5>
          <h2>Students Love SkillForge</h2>
        </div>

        <div className="testimonial-grid">

          {testimonials.map((item) => (
            <div className="testimonial-card" key={item.name}>

              <p>"{item.text}"</p>

              <div className="testimonial-user">
                <div className="testimonial-avatar">
                  {item.initial}
                </div>

                <div>
                  <h4>{item.name}</h4>
                  <span>{item.role}</span>
                </div>
              </div>

            </div>
          ))}

        </div>

      </section>

      {/* CTA */}
      <section className="home-cta">

        <h2>Ready To Build Your Dream Career?</h2>

        <p>
          Join students using SkillForge to become placement ready.
        </p>

        <Link to="/signup" className="cta-button">
          Start For Free
        </Link>

      </section>

      {/* Footer */}
      <footer className="home-footer" id="contact">

        <div className="footer-container">

          <div className="footer-brand">
            <h2>
              <i className="fa-solid fa-cubes"></i> SkillForge
            </h2>

            <p>
              AI-powered career planning platform helping students
              become industry-ready.
            </p>
          </div>

          <div className="footer-links">
            <h3>Product</h3>
            <a href="#features">Features</a>
            <a href="#roadmaps">Roadmaps</a>
            <a href="#careers">Career Paths</a>
            <Link to="/dashboard">Dashboard</Link>
          </div>

          <div className="footer-links">
            <h3>Resources</h3>
            <a href="#careers">Projects</a>
            <Link to="/learning">Learning</Link>
            <a href="#contact">FAQs</a>
          </div>

          <div className="footer-links">
            <h3>Company</h3>
            <a href="#contact">About</a>
            <a href="mailto:contact@skillforge.com">Contact</a>
            <a href="#contact">Privacy</a>
            <a href="#contact">Terms</a>
          </div>

        </div>

        <hr />

        <p className="copyright">
          © 2026 SkillForge. All Rights Reserved.
        </p>

      </footer>

    </div>
  );
}

export default Home;
