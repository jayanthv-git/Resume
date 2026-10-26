import { useState } from "react";
import { Link, useParams } from "react-router-dom";

const candidates = [
  {
    id: "1",
    name: "Aarav Sharma",
    initials: "AS",
    role: "Frontend Developer",
    experience: "4 years",
    score: 94,
    status: "Shortlisted",
    skills: ["React", "JavaScript", "CSS", "TypeScript"],
    summary:
      "Strong frontend experience with React and modern JavaScript. Has experience building responsive web applications.",
  },
  {
    id: "2",
    name: "Priya Patel",
    initials: "PP",
    role: "Frontend Developer",
    experience: "3 years",
    score: 88,
    status: "Shortlisted",
    skills: ["React", "HTML", "CSS", "JavaScript"],
    summary:
      "Experienced in creating reusable UI components and improving website performance.",
  },
  {
    id: "3",
    name: "Rohan Mehta",
    initials: "RM",
    role: "Frontend Developer",
    experience: "2 years",
    score: 76,
    status: "Under Review",
    skills: ["JavaScript", "React", "Git", "HTML"],
    summary:
      "Has practical frontend development experience and a good understanding of web fundamentals.",
  },
  {
    id: "4",
    name: "Ananya Singh",
    initials: "AS",
    role: "Frontend Developer",
    experience: "1 year",
    score: 61,
    status: "Under Review",
    skills: ["HTML", "CSS", "JavaScript"],
    summary:
      "Junior developer with foundational web development skills and an interest in React.",
  },
  {
    id: "5",
    name: "Kabir Verma",
    initials: "KV",
    role: "Frontend Developer",
    experience: "5 years",
    score: 42,
    status: "Not Shortlisted",
    skills: ["HTML", "CSS", "PHP"],
    summary:
      "Has web development experience, but the listed skills have less overlap with this role's requirements.",
  },
];

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f5f7fb",
    color: "#172033",
    fontFamily: "Inter, system-ui, sans-serif",
  },
  sidebar: {
    width: "235px",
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
  },
  topLink: {
    color: "#315bea",
    textDecoration: "none",
    fontSize: "14px",
    fontWeight: 600,
  },
  title: {
    fontSize: "30px",
    margin: "20px 0 8px",
    letterSpacing: "-1px",
  },
  muted: {
    color: "#7b8497",
    fontSize: "14px",
    lineHeight: 1.6,
  },
  panel: {
    background: "#ffffff",
    border: "1px solid #e7ebf3",
    borderRadius: "14px",
    padding: "22px",
    marginTop: "25px",
  },
  input: {
    width: "100%",
    padding: "12px 14px",
    border: "1px solid #dfe4ee",
    borderRadius: "9px",
    outline: "none",
    background: "#ffffff",
    color: "#172033",
    fontSize: "14px",
  },
  button: {
    padding: "12px 15px",
    border: "1px solid #dfe4ee",
    borderRadius: "9px",
    background: "#ffffff",
    color: "#475569",
    fontWeight: 600,
    fontSize: "13px",
    cursor: "pointer",
  },
};

function ScreeningResults() {
  const { jobId } = useParams();
  const [search, setSearch] = useState("");
  const [minimumScore, setMinimumScore] = useState("0");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredCandidates = candidates.filter((candidate) => {
    const matchesSearch =
      candidate.name.toLowerCase().includes(search.toLowerCase()) ||
      candidate.skills.some((skill) =>
        skill.toLowerCase().includes(search.toLowerCase())
      );

    const matchesScore = candidate.score >= Number(minimumScore);

    const matchesStatus =
      statusFilter === "All" || candidate.status === statusFilter;

    return matchesSearch && matchesScore && matchesStatus;
  });

  const shortlistedCount = candidates.filter(
    (candidate) => candidate.status === "Shortlisted"
  ).length;

  const averageScore = Math.round(
    candidates.reduce((total, candidate) => total + candidate.score, 0) /
      candidates.length
  );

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
          to="/dashboard"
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
        <Link to={`/jobs/${jobId}`} style={styles.topLink}>
          ← Back to Job Details
        </Link>

        <h1 style={styles.title}>Screening Results</h1>

        <p style={styles.muted}>
          Review candidate matches, compare skills, and find suitable
          applicants for this role.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
            gap: "16px",
            marginTop: "25px",
          }}
        >
          {[
            {
              label: "Total Candidates",
              value: candidates.length,
              color: "#315bea",
            },
            {
              label: "Shortlisted",
              value: shortlistedCount,
              color: "#15803d",
            },
            {
              label: "Average Match Score",
              value: `${averageScore}%`,
              color: "#7c3aed",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              style={{
                background: "#ffffff",
                border: "1px solid #e7ebf3",
                borderRadius: "13px",
                padding: "22px",
              }}
            >
              <p style={{ ...styles.muted, margin: "0 0 12px" }}>
                {stat.label}
              </p>
              <div
                style={{
                  fontSize: "29px",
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
          <h2 style={{ fontSize: "18px", margin: "0 0 18px" }}>
            Find Candidates
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "12px",
            }}
          >
            <input
              style={styles.input}
              type="text"
              placeholder="Search name or skill..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search candidates by name or skill"
            />

            <select
              style={styles.input}
              value={minimumScore}
              onChange={(event) => setMinimumScore(event.target.value)}
              aria-label="Minimum match score"
            >
              <option value="0">Any match score</option>
              <option value="50">50% and above</option>
              <option value="70">70% and above</option>
              <option value="80">80% and above</option>
              <option value="90">90% and above</option>
            </select>

            <select
              style={styles.input}
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter by candidate status"
            >
              <option value="All">All statuses</option>
              <option value="Shortlisted">Shortlisted</option>
              <option value="Under Review">Under Review</option>
              <option value="Not Shortlisted">Not Shortlisted</option>
            </select>

            <button
              type="button"
              style={styles.button}
              onClick={() => {
                setSearch("");
                setMinimumScore("0");
                setStatusFilter("All");
              }}
            >
              Clear Filters
            </button>
          </div>
        </section>

        <section style={styles.panel}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "10px",
              marginBottom: "20px",
            }}
          >
            <h2 style={{ fontSize: "19px", margin: 0 }}>
              Candidate Matches
            </h2>
            <span style={styles.muted}>
              Showing {filteredCandidates.length} of {candidates.length} candidates
            </span>
          </div>

          {filteredCandidates.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "40px 15px",
                color: "#7b8497",
              }}
            >
              <h3 style={{ color: "#172033" }}>No candidates found</h3>
              <p>Try changing your search or filters.</p>
            </div>
          ) : (
            <div style={{ display: "grid", gap: "15px" }}>
              {filteredCandidates.map((candidate) => (
                <article
                  key={candidate.id}
                  style={{
                    border: "1px solid #e7ebf3",
                    borderRadius: "12px",
                    padding: "20px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      flexWrap: "wrap",
                      gap: "15px",
                    }}
                  >
                    <div style={{ display: "flex", gap: "13px" }}>
                      <div
                        style={{
                          width: "48px",
                          height: "48px",
                          flexShrink: 0,
                          borderRadius: "12px",
                          display: "grid",
                          placeItems: "center",
                          background: "#edf2ff",
                          color: "#315bea",
                          fontWeight: 800,
                        }}
                      >
                        {candidate.initials}
                      </div>

                      <div>
                        <h3 style={{ margin: "0 0 5px", fontSize: "17px" }}>
                          {candidate.name}
                        </h3>
                        <p style={{ ...styles.muted, margin: 0 }}>
                          {candidate.role} · {candidate.experience} experience
                        </p>
                      </div>
                    </div>

                    <div style={{ textAlign: "right" }}>
                      <div
                        style={{
                          fontSize: "26px",
                          fontWeight: 800,
                          color:
                            candidate.score >= 80
                              ? "#15803d"
                              : candidate.score >= 60
                                ? "#b45309"
                                : "#64748b",
                        }}
                      >
                        {candidate.score}%
                      </div>
                      <span
                        style={{
                          display: "inline-block",
                          marginTop: "5px",
                          padding: "5px 9px",
                          borderRadius: "20px",
                          fontSize: "11px",
                          fontWeight: 700,
                          background:
                            candidate.status === "Shortlisted"
                              ? "#dcfce7"
                              : candidate.status === "Under Review"
                                ? "#fef3c7"
                                : "#f1f5f9",
                          color:
                            candidate.status === "Shortlisted"
                              ? "#166534"
                              : candidate.status === "Under Review"
                                ? "#92400e"
                                : "#475569",
                        }}
                      >
                        {candidate.status}
                      </span>
                    </div>
                  </div>

                  <p
                    style={{
                      fontSize: "14px",
                      lineHeight: 1.7,
                      color: "#647087",
                      margin: "18px 0 14px",
                    }}
                  >
                    {candidate.summary}
                  </p>

                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "8px",
                      marginBottom: "18px",
                    }}
                  >
                    {candidate.skills.map((skill) => (
                      <span
                        key={skill}
                        style={{
                          background: "#f1f5f9",
                          color: "#475569",
                          borderRadius: "6px",
                          padding: "6px 9px",
                          fontSize: "12px",
                          fontWeight: 600,
                        }}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  <Link
                    to={`/candidates/${candidate.id}`}
                    style={{
                      display: "inline-block",
                      color: "#315bea",
                      textDecoration: "none",
                      fontSize: "13px",
                      fontWeight: 700,
                    }}
                  >
                    View Candidate Details →
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>

        <p
          style={{
            ...styles.muted,
            marginTop: "20px",
            fontSize: "12px",
          }}
        >
          Demo only: candidate profiles and match scores are synthetic examples.
          Match scores are illustrative and should not be used as the sole basis
          for hiring decisions.
        </p>
      </main>
    </div>
  );
}

export default ScreeningResults;