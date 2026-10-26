
import { Link } from "react-router-dom";
import "../App.css";

const features = [
  {
    number: "01",
    icon: "◎",
    title: "Smart resume matching",
    description:
      "Compare resume skills and experience with job requirements to make candidate reviews more organized.",
  },
  {
    number: "02",
    icon: "↗",
    title: "Candidate rankings",
    description:
      "Review match scores and compare applicants in a clear, consistent results view.",
  },
  {
    number: "03",
    icon: "⌕",
    title: "Skill gap analysis",
    description:
      "Identify matched and missing skills to support more informed recruiter decisions.",
  },
];

const candidates = [
  { initials: "AM", name: "Alex Morgan", role: "Frontend Engineer", score: 94 },
  { initials: "JL", name: "Jordan Lee", role: "Software Engineer", score: 87 },
  { initials: "TC", name: "Taylor Chen", role: "UI Engineer", score: 79 },
];

function Home() {
  return (
    <div className="landing-page">
      <header className="site-header">
        <Link to="/" className="brand" aria-label="TalentIQ home">
          <span className="brand-mark">T</span>
          <span>
            <span className="brand-name">TalentIQ</span>
            <span className="brand-caption">AI RESUME SCREENING</span>
          </span>
        </Link>

        <nav className="main-nav" aria-label="Main navigation">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#portals">Choose your portal</a>
        </nav>

        <div className="header-actions">
          <Link to="/login" className="login-link">
            Recruiter login
          </Link>
          <Link to="/applicant/login" className="button button-small">
            Applicant login
          </Link>
        </div>
      </header>

      <main>
        {/* Hero section */}
        <section className="hero-section">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="status-dot" />
              AI-POWERED RECRUITING
            </div>

            <h1>
              Find your next
              <br />
              great hire<span className="gradient-text">. Faster.</span>
            </h1>

            <p className="hero-description">
              Screen resumes efficiently, compare candidate skills, and help
              your recruiting team focus on the people who fit the role.
            </p>

            <div className="hero-actions">
              <Link to="/register" className="button">
                Start hiring <span aria-hidden="true">→</span>
              </Link>
              <a href="#portals" className="secondary-button">
                Choose your portal <span aria-hidden="true">↓</span>
              </a>
            </div>

            <div className="trust-note">
              <span className="trust-icon">✓</span>
              Designed to support recruiter decisions, not replace them.
            </div>
          </div>

          <div
            className="hero-visual"
            aria-label="Illustrative candidate matching dashboard"
          >
            <div className="dashboard-card">
              <div className="dashboard-topbar">
                <div className="window-dots">
                  <span />
                  <span />
                  <span />
                </div>
                <span className="preview-label">SCREENING OVERVIEW</span>
                <span className="live-indicator">DEMO</span>
              </div>

              <div className="dashboard-content">
                <div className="dashboard-heading">
                  <div>
                    <p className="mini-label">YOUR CANDIDATES</p>
                    <h2>Candidate matches</h2>
                  </div>
                  <div className="total-badge">
                    <span className="total-number">03</span>
                    <span>sample profiles</span>
                  </div>
                </div>

                <div className="role-card">
                  <div className="role-icon">⌘</div>
                  <div>
                    <p className="role-title">Frontend Engineer</p>
                    <p className="role-subtitle">Illustrative job profile</p>
                  </div>
                  <span className="role-status">Preview</span>
                </div>

                <div className="candidate-list">
                  {candidates.map((candidate) => (
                    <div className="candidate-row" key={candidate.initials}>
                      <div className="candidate-avatar">
                        {candidate.initials}
                      </div>
                      <div className="candidate-info">
                        <p className="candidate-name">{candidate.name}</p>
                        <p className="candidate-role">{candidate.role}</p>
                        <div className="score-track">
                          <span style={{ width: `${candidate.score}%` }} />
                        </div>
                      </div>
                      <div className="candidate-score">
                        <strong>{candidate.score}%</strong>
                        <span>sample score</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="dashboard-footer">
                  <span className="footer-check">✓</span>
                  <span>Illustrative data for preview only</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Choose between recruiter and applicant portals */}
        <section
          id="portals"
          style={{
            padding: "72px 24px",
            background: "#f8fafc",
            textAlign: "center",
          }}
        >
          <span className="section-eyebrow">GET STARTED WITH TALENTIQ</span>

          <h2 style={{ fontSize: "clamp(28px, 4vw, 38px)", margin: "16px 0" }}>
            How would you like to use TalentIQ?
          </h2>

          <p
            style={{
              color: "#64748b",
              maxWidth: "580px",
              margin: "0 auto 36px",
              lineHeight: 1.7,
            }}
          >
            Choose the experience that fits your needs, whether you're hiring
            talented people or looking for your next opportunity.
          </p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
              gap: "24px",
              maxWidth: "920px",
              margin: "0 auto",
              textAlign: "left",
            }}
          >
            {/* Recruiter card */}
            <article
              style={{
                background: "#ffffff",
                padding: "32px",
                border: "1px solid #e2e8f0",
                borderRadius: "16px",
                boxShadow: "0 8px 24px rgba(15, 23, 42, 0.04)",
              }}
            >
              <div
                style={{
                  width: "54px",
                  height: "54px",
                  borderRadius: "14px",
                  background: "#e8eeff",
                  display: "grid",
                  placeItems: "center",
                  fontSize: "27px",
                  marginBottom: "20px",
                }}
              >
                💼
              </div>

              <h3 style={{ fontSize: "23px", margin: "0 0 12px" }}>
                Recruiter Portal
              </h3>

              <p style={{ color: "#64748b", lineHeight: 1.7 }}>
                Manage job postings, review applicant resumes, compare skills,
                and organize your recruitment process.
              </p>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "12px",
                  marginTop: "24px",
                }}
              >
                <Link to="/login" className="button">
                  Recruiter login
                </Link>

                <Link to="/register" className="secondary-button">
                  Create account
                </Link>
              </div>
            </article>

            {/* Applicant card */}
            <article
              style={{
                background: "#ffffff",
                padding: "32px",
                border: "1px solid #e2e8f0",
                borderRadius: "16px",
                boxShadow: "0 8px 24px rgba(15, 23, 42, 0.04)",
              }}
            >
              <div
                style={{
                  width: "54px",
                  height: "54px",
                  borderRadius: "14px",
                  background: "#e3f7ed",
                  display: "grid",
                  placeItems: "center",
                  fontSize: "27px",
                  marginBottom: "20px",
                }}
              >
                👩‍💻
              </div>

              <h3 style={{ fontSize: "23px", margin: "0 0 12px" }}>
                Job Applicant Portal
              </h3>

              <p style={{ color: "#64748b", lineHeight: 1.7 }}>
                Discover job opportunities, upload your resume, apply for
                positions, and track your applications.
              </p>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "12px",
                  marginTop: "24px",
                }}
              >
                <Link to="/applicant/login" className="button">
                  Applicant login
                </Link>

                <Link to="/applicant/register" className="secondary-button">
                  Create account
                </Link>
              </div>
            </article>
          </div>
        </section>

        {/* Features */}
        <section className="features-section" id="features">
          <div className="section-heading">
            <span className="section-eyebrow">BUILT FOR BETTER HIRING</span>
            <h2>
              Less manual screening.
              <br />
              <span className="muted-heading">
                More meaningful decisions.
              </span>
            </h2>
            <p>
              Tools to help recruiters review applicants consistently and
              spend their time where it matters.
            </p>
          </div>

          <div className="feature-grid">
            {features.map((feature) => (
              <article className="feature-card" key={feature.number}>
                <div className="feature-card-top">
                  <span className="feature-icon">{feature.icon}</span>
                  <span className="feature-number">{feature.number}</span>
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="workflow-section" id="how-it-works">
          <div className="workflow-copy">
            <span className="section-eyebrow">A CLEARER WORKFLOW</span>
            <h2>From job requirements to a focused shortlist.</h2>
            <p>
              Organize screening in a few straightforward steps while keeping
              recruiters in control of hiring decisions.
            </p>
          </div>

          <div className="workflow-steps">
            <div className="workflow-step">
              <span>01</span>
              <div>
                <h3>Create a job</h3>
                <p>Define the role and required skills.</p>
              </div>
            </div>

            <div className="workflow-step">
              <span>02</span>
              <div>
                <h3>Upload resumes</h3>
                <p>Bring applicant documents into one workflow.</p>
              </div>
            </div>

            <div className="workflow-step">
              <span>03</span>
              <div>
                <h3>Review the results</h3>
                <p>Compare relevant skills and review candidates yourself.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Call to action */}
        <section className="cta-section">
          <span className="section-eyebrow">YOUR NEXT HIRE STARTS HERE</span>
          <h2>Make resume screening more manageable.</h2>
          <p>
            Bring structure to your recruiting workflow with AI-assisted
            candidate review.
          </p>
          <Link to="/register" className="button">
            Get started <span aria-hidden="true">→</span>
          </Link>
        </section>
      </main>

      <footer className="site-footer">
        <Link to="/" className="brand footer-brand">
          <span className="brand-mark">T</span>
          <span className="brand-name">TalentIQ</span>
        </Link>
        <p>AI-assisted screening. Human-led hiring.</p>
        <span>© {new Date().getFullYear()} TalentIQ</span>
      </footer>
    </div>
  );
}

export default Home;
