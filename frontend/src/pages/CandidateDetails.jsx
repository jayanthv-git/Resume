import { Link, useParams } from "react-router-dom";

const candidates = {
  "1": {
    name: "Aarav Sharma",
    initials: "AS",
    email: "aarav.sharma@example.com",
    role: "Frontend Developer",
    experience: "4 years",
    score: 94,
    status: "Shortlisted",
    location: "Bengaluru, India",
    skills: ["React", "JavaScript", "CSS", "TypeScript", "HTML", "Git"],
    summary:
      "Frontend developer with experience building responsive web applications and reusable React components.",
    strengths: [
      "Strong React and JavaScript knowledge",
      "Experience building responsive interfaces",
      "Relevant technical skills for the example role",
    ],
    education: "Bachelor's Degree in Computer Science",
  },
  "2": {
    name: "Priya Patel",
    initials: "PP",
    email: "priya.patel@example.com",
    role: "Frontend Developer",
    experience: "3 years",
    score: 88,
    status: "Shortlisted",
    location: "Pune, India",
    skills: ["React", "HTML", "CSS", "JavaScript", "Git"],
    summary:
      "Frontend developer experienced in reusable UI components, web accessibility, and website performance.",
    strengths: [
      "Experience with React",
      "Understanding of web fundamentals",
      "Relevant UI development experience",
    ],
    education: "Bachelor's Degree in Information Technology",
  },
  "3": {
    name: "Rohan Mehta",
    initials: "RM",
    email: "rohan.mehta@example.com",
    role: "Frontend Developer",
    experience: "2 years",
    score: 76,
    status: "Under Review",
    location: "Hyderabad, India",
    skills: ["JavaScript", "React", "Git", "HTML", "CSS"],
    summary:
      "Frontend developer with practical web development experience and knowledge of modern web technologies.",
    strengths: [
      "Practical frontend development experience",
      "Familiarity with React and JavaScript",
      "Potential to grow with additional experience",
    ],
    education: "Bachelor's Degree in Computer Applications",
  },
  "4": {
    name: "Ananya Singh",
    initials: "AS",
    email: "ananya.singh@example.com",
    role: "Frontend Developer",
    experience: "1 year",
    score: 61,
    status: "Under Review",
    location: "Chennai, India",
    skills: ["HTML", "CSS", "JavaScript"],
    summary:
      "Junior developer with foundational web development skills and an interest in React applications.",
    strengths: [
      "Understands HTML and CSS fundamentals",
      "Foundational JavaScript knowledge",
      "Potential for further development",
    ],
    education: "Bachelor's Degree in Computer Science",
  },
  "5": {
    name: "Kabir Verma",
    initials: "KV",
    email: "kabir.verma@example.com",
    role: "Frontend Developer",
    experience: "5 years",
    score: 42,
    status: "Not Shortlisted",
    location: "Mumbai, India",
    skills: ["HTML", "CSS", "PHP"],
    summary:
      "Web developer with professional experience and less overlap with the technical skills listed for this example role.",
    strengths: [
      "Professional web development experience",
      "Knowledge of HTML and CSS",
      "Experience with web technologies",
    ],
    education: "Bachelor's Degree in Software Engineering",
  },
};

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f5f7fb",
    color: "#172033",
    fontFamily: "Inter, system-ui, sans-serif",
  },
  sidebar: {
    width: "235px",
    boxSizing: "border-box",
    background: "#ffffff",
    borderRight: "1px solid #e7ebf3",
    padding: "28px 18px",
    position: "fixed",
    top: 0,
    bottom: 0,
    left: 0,
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    overflowY: "auto",
  },
  brand: {
    fontSize: "24px",
    fontWeight: 800,
    color: "#315bea",
    textDecoration: "none",
    margin: "0 10px 30px",
  },
  navLink: {
    display: "block",
    padding: "12px 14px",
    borderRadius: "9px",
    textDecoration: "none",
    color: "#647087",
    fontSize: "14px",
    fontWeight: 600,
  },
  main: {
    marginLeft: "235px",
    padding: "35px",
    maxWidth: "1500px",
    boxSizing: "border-box",
  },
  panel: {
    background: "#ffffff",
    border: "1px solid #e7ebf3",
    borderRadius: "14px",
    padding: "25px",
    marginTop: "22px",
  },
  muted: {
    color: "#7b8497",
    fontSize: "14px",
    lineHeight: 1.7,
  },
  sectionTitle: {
    fontSize: "18px",
    margin: "0 0 18px",
  },
  button: {
    display: "inline-block",
    padding: "11px 15px",
    borderRadius: "8px",
    textDecoration: "none",
    background: "#315bea",
    color: "#ffffff",
    fontSize: "13px",
    fontWeight: 700,
  },
};

function CandidateDetails() {
  const { candidateId } = useParams();
  const candidate = candidates[candidateId];

  // This demo uses job ID 1 for screening results.
  const resultsPath = "/jobs/1/results";

  if (!candidate) {
    return (
      <div
        style={{
          ...styles.page,
          display: "grid",
          placeItems: "center",
          padding: "25px",
          boxSizing: "border-box",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <h1>Candidate Not Found</h1>
          <p style={styles.muted}>
            This candidate does not exist in the current demo data.
          </p>
          <Link to={resultsPath} style={styles.button}>
            Back to Screening Results
          </Link>
        </div>
      </div>
    );
  }

  const scoreColor =
    candidate.score >= 80
      ? "#15803d"
      : candidate.score >= 60
        ? "#b45309"
        : "#64748b";

  const statusColor =
    candidate.status === "Shortlisted"
      ? { background: "#dcfce7", color: "#166534" }
      : candidate.status === "Under Review"
        ? { background: "#fef3c7", color: "#92400e" }
        : { background: "#f1f5f9", color: "#475569" };

  const stats = [
    {
      label: "Demo Match Score",
      value: `${candidate.score}%`,
      color: scoreColor,
    },
    {
      label: "Experience",
      value: candidate.experience,
      color: "#315bea",
    },
    {
      label: "Skills Listed",
      value: candidate.skills.length,
      color: "#7c3aed",
    },
  ];

  return (
    <div style={styles.page}>
      <aside style={styles.sidebar}>
        <Link to="/" style={styles.brand}>
          TalentIQ
        </Link>

        <Link to="/dashboard" style={styles.navLink}>
          Dashboard
        </Link>

        <Link to="/jobs/new" style={styles.navLink}>
          + Create a Job
        </Link>

        <Link
          to={resultsPath}
          style={{
            ...styles.navLink,
            background: "#edf2ff",
            color: "#315bea",
          }}
        >
          Screening Results
        </Link>

        <div style={{ flex: 1 }} />

        <Link to="/" style={styles.navLink}>
          Back to Home
        </Link>
      </aside>

      <main style={styles.main}>
        <Link
          to={resultsPath}
          style={{
            color: "#315bea",
            textDecoration: "none",
            fontSize: "14px",
            fontWeight: 600,
          }}
        >
          ← Back to Screening Results
        </Link>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "15px",
            marginTop: "25px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "17px",
            }}
          >
            <div
              style={{
                width: "70px",
                height: "70px",
                flexShrink: 0,
                borderRadius: "18px",
                display: "grid",
                placeItems: "center",
                background: "#e8eeff",
                color: "#315bea",
                fontSize: "23px",
                fontWeight: 800,
              }}
            >
              {candidate.initials}
            </div>

            <div>
              <h1
                style={{
                  fontSize: "28px",
                  letterSpacing: "-0.8px",
                  margin: "0 0 6px",
                }}
              >
                {candidate.name}
              </h1>
              <p style={{ ...styles.muted, margin: 0 }}>
                {candidate.role} · {candidate.experience} experience
              </p>
            </div>
          </div>

          <span
            style={{
              padding: "8px 12px",
              borderRadius: "20px",
              fontSize: "12px",
              fontWeight: 700,
              ...statusColor,
            }}
          >
            {candidate.status}
          </span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
            gap: "15px",
            marginTop: "25px",
          }}
        >
          {stats.map((stat) => (
            <div
              key={stat.label}
              style={{
                background: "#ffffff",
                border: "1px solid #e7ebf3",
                borderRadius: "13px",
                padding: "22px",
              }}
            >
              <p style={{ ...styles.muted, margin: "0 0 10px" }}>
                {stat.label}
              </p>
              <div
                style={{
                  fontSize: "27px",
                  fontWeight: 800,
                  color: stat.color,
                }}
              >
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        <section style={styles.panel}>
          <h2 style={styles.sectionTitle}>Candidate Information</h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "22px",
            }}
          >
            <div>
              <p style={{ ...styles.muted, margin: "0 0 5px" }}>Email</p>
              <p style={{ margin: 0, fontWeight: 600 }}>
                {candidate.email}
              </p>
            </div>
            <div>
              <p style={{ ...styles.muted, margin: "0 0 5px" }}>Location</p>
              <p style={{ margin: 0, fontWeight: 600 }}>
                {candidate.location}
              </p>
            </div>
            <div>
              <p style={{ ...styles.muted, margin: "0 0 5px" }}>Education</p>
              <p style={{ margin: 0, fontWeight: 600 }}>
                {candidate.education}
              </p>
            </div>
          </div>
        </section>

        <section style={styles.panel}>
          <h2 style={styles.sectionTitle}>Resume Summary</h2>
          <p style={{ ...styles.muted, margin: 0 }}>{candidate.summary}</p>
        </section>

        <section style={styles.panel}>
          <h2 style={styles.sectionTitle}>Skills</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
            {candidate.skills.map((skill) => (
              <span
                key={skill}
                style={{
                  padding: "9px 12px",
                  background: "#edf2ff",
                  color: "#315bea",
                  borderRadius: "8px",
                  fontSize: "13px",
                  fontWeight: 600,
                }}
              >
                {skill}
              </span>
            ))}
          </div>
        </section>

        <section style={styles.panel}>
          <h2 style={styles.sectionTitle}>Screening Notes</h2>
          <p style={{ ...styles.muted, marginTop: 0 }}>
            These are illustrative demo notes, not verified findings from an
            actual resume or AI screening service.
          </p>
          <div style={{ display: "grid", gap: "14px" }}>
            {candidate.strengths.map((strength, index) => (
              <div
                key={strength}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "12px",
                }}
              >
                <span
                  style={{
                    width: "25px",
                    height: "25px",
                    flexShrink: 0,
                    display: "grid",
                    placeItems: "center",
                    background: "#dcfce7",
                    color: "#166534",
                    borderRadius: "50%",
                    fontSize: "12px",
                    fontWeight: 800,
                  }}
                >
                  {index + 1}
                </span>
                <p style={{ margin: "3px 0 0", fontSize: "14px" }}>
                  {strength}
                </p>
              </div>
            ))}
          </div>
        </section>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
            marginTop: "25px",
          }}
        >
          <Link to={resultsPath} style={styles.button}>
            Back to All Candidates
          </Link>
          <Link
            to="/dashboard"
            style={{
              ...styles.button,
              background: "#ffffff",
              color: "#475569",
              border: "1px solid #dfe4ee",
            }}
          >
            Go to Dashboard
          </Link>
        </div>

        <p style={{ ...styles.muted, fontSize: "12px", marginTop: "25px" }}>
          Demo profile: all candidate information is fictional. Match scores
          are illustrative and should not be used as the sole basis for hiring
          decisions.
        </p>
      </main>
    </div>
  );
}

export default CandidateDetails;
