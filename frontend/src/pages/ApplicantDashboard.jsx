
import { Link } from "react-router-dom";

const demoApplications = [
  {
    id: 1,
    role: "Frontend Developer",
    company: "TechNova",
    date: "Oct 18, 2026",
    status: "Under Review",
  },
  {
    id: 2,
    role: "React Developer Intern",
    company: "BrightLabs",
    date: "Oct 12, 2026",
    status: "Shortlisted",
  },
  {
    id: 3,
    role: "UI Developer",
    company: "PixelWorks",
    date: "Oct 05, 2026",
    status: "Submitted",
  },
];

const statusColors = {
  "Under Review": "#b45309",
  Shortlisted: "#15803d",
  Submitted: "#2563eb",
};

function ApplicantDashboard() {
  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <Link to="/" style={styles.logo}>
          TalentIQ
        </Link>

        <nav style={styles.nav}>
          <Link to="/applicant/dashboard">Dashboard</Link>
          <Link to="/applicant/jobs">Browse Jobs</Link>
          <Link to="/applicant/login">Sign Out</Link>
        </nav>
      </header>

      <section style={styles.content}>
        <p style={styles.eyebrow}>APPLICANT PORTAL</p>
        <h1 style={styles.heading}>Your career dashboard</h1>
        <p style={styles.muted}>
          Keep track of your applications and discover your next opportunity.
        </p>

        <div style={styles.statsGrid}>
          <StatCard label="Applications" value="3" />
          <StatCard label="Shortlisted" value="1" />
          <StatCard label="Under review" value="1" />
        </div>

        <section style={styles.panel}>
          <div style={styles.sectionHeader}>
            <div>
              <h2 style={styles.subheading}>Recent applications</h2>
              <p style={styles.muted}>A quick look at your job applications.</p>
            </div>

            <Link to="/applicant/jobs" style={styles.primaryLink}>
              Find more jobs
            </Link>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Position</th>
                  <th style={styles.th}>Company</th>
                  <th style={styles.th}>Applied on</th>
                  <th style={styles.th}>Status</th>
                </tr>
              </thead>
              <tbody>
                {demoApplications.map((application) => (
                  <tr key={application.id}>
                    <td style={styles.td}>
                      <strong>{application.role}</strong>
                    </td>
                    <td style={styles.td}>{application.company}</td>
                    <td style={styles.td}>{application.date}</td>
                    <td style={styles.td}>
                      <span
                        style={{
                          ...styles.status,
                          color: statusColors[application.status],
                        }}
                      >
                        {application.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section style={styles.callout}>
          <div>
            <h2 style={styles.subheading}>Ready for your next opportunity?</h2>
            <p style={styles.muted}>
              Explore available roles and find a position that matches your skills.
            </p>
          </div>
          <Link to="/applicant/jobs" style={styles.buttonLink}>
            Browse jobs →
          </Link>
        </section>

        <p style={styles.disclaimer}>
          Demo dashboard: application records and statistics are sample data,
          not real account information.
        </p>
      </section>
    </main>
  );
}

function StatCard({ label, value }) {
  return (
    <article style={styles.statCard}>
      <p style={styles.muted}>{label}</p>
      <p style={styles.statValue}>{value}</p>
    </article>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f4f7fb",
    color: "#14213d",
    fontFamily: "Inter, system-ui, sans-serif",
  },
  header: {
    background: "#ffffff",
    borderBottom: "1px solid #e2e8f0",
    padding: "18px 6%",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "16px",
  },
  logo: {
    fontSize: "24px",
    fontWeight: "800",
    color: "#2563eb",
    textDecoration: "none",
  },
  nav: {
    display: "flex",
    flexWrap: "wrap",
    gap: "22px",
    alignItems: "center",
  },
  content: {
    maxWidth: "1100px",
    margin: "0 auto",
    padding: "42px 24px",
  },
  eyebrow: {
    color: "#2563eb",
    fontWeight: "700",
    fontSize: "12px",
    letterSpacing: "1.5px",
  },
  heading: {
    fontSize: "clamp(28px, 4vw, 38px)",
    margin: "8px 0",
  },
  muted: {
    color: "#64748b",
    lineHeight: 1.6,
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "18px",
    margin: "28px 0",
  },
  statCard: {
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "14px",
    padding: "22px",
  },
  statValue: {
    fontSize: "32px",
    fontWeight: "800",
    margin: "8px 0 0",
  },
  panel: {
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "14px",
    padding: "24px",
    marginBottom: "22px",
  },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "14px",
    marginBottom: "18px",
  },
  subheading: {
    margin: "0 0 8px",
    fontSize: "20px",
  },
  primaryLink: {
    color: "#2563eb",
    fontWeight: "700",
    textDecoration: "none",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    textAlign: "left",
    minWidth: "650px",
  },
  th: {
    padding: "14px 12px",
    color: "#64748b",
    fontSize: "13px",
    borderBottom: "1px solid #e2e8f0",
  },
  td: {
    padding: "16px 12px",
    borderBottom: "1px solid #f1f5f9",
    fontSize: "14px",
  },
  status: {
    fontWeight: "700",
    fontSize: "13px",
  },
  callout: {
    background: "#eff6ff",
    border: "1px solid #bfdbfe",
    borderRadius: "14px",
    padding: "24px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "18px",
  },
  buttonLink: {
    background: "#2563eb",
    color: "#ffffff",
    padding: "12px 18px",
    borderRadius: "8px",
    fontWeight: "700",
    textDecoration: "none",
  },
  disclaimer: {
    color: "#94a3b8",
    fontSize: "12px",
    marginTop: "22px",
  },
};

export default ApplicantDashboard;
