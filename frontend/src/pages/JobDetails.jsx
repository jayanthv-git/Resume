import { Link, useParams } from "react-router-dom";
import "../App.css";

const sampleJobs = {
  "1": {
    title: "Frontend Developer",
    department: "Engineering",
    location: "Bengaluru, India",
    employmentType: "Full-time",
    experience: "1–3 years",
    salary: "₹5,00,000 – ₹9,00,000 per year",
    status: "Active",
    description:
      "We are looking for a Frontend Developer to build responsive, accessible, and user-friendly web applications. You will work closely with designers and backend developers to deliver high-quality products.",
    responsibilities: [
      "Build and maintain responsive React applications.",
      "Collaborate with designers and backend developers.",
      "Write clean, reusable, and maintainable code.",
      "Test and improve application performance.",
    ],
    skills: ["React", "JavaScript", "HTML", "CSS", "Git"],
    applicants: 64,
    screened: 48,
    shortlisted: 12,
    created: "Oct 15, 2026",
  },
  "2": {
    title: "Product Designer",
    department: "Design",
    location: "Remote",
    employmentType: "Full-time",
    experience: "3–5 years",
    salary: "₹8,00,000 – ₹14,00,000 per year",
    status: "Active",
    description:
      "We are looking for a Product Designer who can turn user needs into intuitive digital experiences and work closely with product managers and engineers.",
    responsibilities: [
      "Create user flows, wireframes, and prototypes.",
      "Conduct user research and usability testing.",
      "Maintain consistent design systems.",
      "Collaborate with product and engineering teams.",
    ],
    skills: ["Figma", "UI/UX", "Prototyping", "User Research"],
    applicants: 42,
    screened: 35,
    shortlisted: 8,
    created: "Oct 12, 2026",
  },
  "3": {
    title: "Data Analyst",
    department: "Analytics",
    location: "Hyderabad, India",
    employmentType: "Full-time",
    experience: "1–3 years",
    salary: "₹6,00,000 – ₹10,00,000 per year",
    status: "Active",
    description:
      "We are looking for a Data Analyst to transform data into useful insights that help teams make informed business decisions.",
    responsibilities: [
      "Collect, clean, and analyze business data.",
      "Build reports and dashboards.",
      "Identify trends and useful business insights.",
      "Work with stakeholders to define metrics.",
    ],
    skills: ["SQL", "Python", "Excel", "Power BI"],
    applicants: 83,
    screened: 71,
    shortlisted: 9,
    created: "Oct 10, 2026",
  },
  "4": {
    title: "Backend Developer",
    department: "Engineering",
    location: "Pune, India",
    employmentType: "Full-time",
    experience: "3–5 years",
    salary: "₹9,00,000 – ₹16,00,000 per year",
    status: "Active",
    description:
      "We are looking for a Backend Developer to build reliable APIs, manage databases, and develop secure server-side services.",
    responsibilities: [
      "Design and develop REST APIs.",
      "Build and maintain database integrations.",
      "Improve application security and performance.",
      "Write tests and technical documentation.",
    ],
    skills: ["Node.js", "Python", "SQL", "REST APIs", "Git"],
    applicants: 57,
    screened: 46,
    shortlisted: 11,
    created: "Oct 8, 2026",
  },
};

function JobDetails() {
  const { jobId } = useParams();
  const job = sampleJobs[jobId];

  if (!job) {
    return (
      <div
        style={{
          minHeight: "100vh",
          padding: "40px 24px",
          background: "#f8fafc",
          color: "#14213d",
          fontFamily: "inherit",
        }}
      >
        <h1>Job not found</h1>
        <p style={{ color: "#64748b" }}>
          This job ID does not match one of the current demo jobs.
        </p>
        <Link to="/dashboard">← Back to Dashboard</Link>
      </div>
    );
  }

  const screeningProgress = Math.round(
    (job.screened / job.applicants) * 100
  );

  return (
    <div
      className="dashboard-layout"
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "#f8fafc",
      }}
    >
      <aside
        className="dashboard-sidebar"
        style={{
          flexShrink: 0,
          width: "240px",
          padding: "24px 16px",
          background: "#ffffff",
          borderRight: "1px solid #e2e8f0",
          boxSizing: "border-box",
        }}
      >
        <Link
          to="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            marginBottom: "40px",
            color: "#14213d",
            textDecoration: "none",
            fontSize: "22px",
            fontWeight: 700,
          }}
        >
          <span
            style={{
              display: "inline-flex",
              width: "36px",
              height: "36px",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "10px",
              background: "#2563eb",
              color: "#ffffff",
            }}
          >
            T
          </span>
          TalentIQ
        </Link>

        <p
          style={{
            fontSize: "11px",
            fontWeight: 700,
            color: "#94a3b8",
            letterSpacing: "1px",
          }}
        >
          WORKSPACE
        </p>

        <nav style={{ display: "grid", gap: "8px" }}>
          <Link to="/dashboard" style={navStyle}>
            ▦ &nbsp; Dashboard
          </Link>
          <Link to="/jobs/new" style={navStyle}>
            ＋ &nbsp; Create a job
          </Link>
          <Link
            to="/dashboard"
            style={{
              ...navStyle,
              background: "#eff6ff",
              color: "#2563eb",
            }}
          >
            ▤ &nbsp; All jobs
          </Link>
        </nav>

        <div
          style={{
            marginTop: "40px",
            paddingTop: "20px",
            borderTop: "1px solid #e2e8f0",
            fontSize: "13px",
          }}
        >
          <strong>Recruiter</strong>
          <p style={{ color: "#64748b", marginBottom: 0 }}>
            Talent Acquisition
          </p>
        </div>
      </aside>

      <main
        style={{
          flex: 1,
          minWidth: 0,
          padding: "32px",
          color: "#14213d",
        }}
      >
        <div style={{ marginBottom: "24px", fontSize: "13px" }}>
          <Link
            to="/dashboard"
            style={{ color: "#2563eb", textDecoration: "none" }}
          >
            Dashboard
          </Link>
          <span style={{ color: "#94a3b8" }}> / Job details</span>
        </div>

        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            flexWrap: "wrap",
            gap: "20px",
            marginBottom: "28px",
          }}
        >
          <div>
            <span
              style={{
                display: "inline-block",
                padding: "5px 10px",
                borderRadius: "20px",
                background: "#dcfce7",
                color: "#166534",
                fontSize: "12px",
                fontWeight: 600,
                marginBottom: "12px",
              }}
            >
              {job.status}
            </span>

            <h1
              style={{
                margin: "0 0 12px",
                fontSize: "30px",
                lineHeight: 1.3,
              }}
            >
              {job.title}
            </h1>

            <p style={{ margin: 0, color: "#64748b", lineHeight: 1.8 }}>
              {job.department} · {job.location} · {job.employmentType}
            </p>
          </div>

          <Link
            to={`/jobs/${jobId}/results`}
            style={primaryButtonStyle}
          >
            View Screening Results →
          </Link>
        </header>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
            gap: "16px",
            marginBottom: "24px",
          }}
        >
          <StatCard label="Total applicants" value={job.applicants} />
          <StatCard label="Resumes screened" value={job.screened} />
          <StatCard label="Shortlisted" value={job.shortlisted} />
        </div>

        <section style={cardStyle}>
          <h2 style={sectionHeadingStyle}>Screening progress</h2>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: "12px",
              marginBottom: "10px",
              fontSize: "13px",
            }}
          >
            <span style={{ color: "#64748b" }}>
              Resumes processed
            </span>
            <strong>{screeningProgress}%</strong>
          </div>

          <div
            style={{
              width: "100%",
              height: "10px",
              borderRadius: "20px",
              background: "#e2e8f0",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${screeningProgress}%`,
                height: "100%",
                background: "#2563eb",
                borderRadius: "20px",
              }}
            />
          </div>
          <p style={{ color: "#64748b", fontSize: "12px" }}>
            {job.screened} of {job.applicants} applicants screened
          </p>
        </section>

        <section style={cardStyle}>
          <h2 style={sectionHeadingStyle}>Job description</h2>
          <p style={paragraphStyle}>{job.description}</p>

          <h3 style={subheadingStyle}>Responsibilities</h3>
          <ul style={listStyle}>
            {job.responsibilities.map((responsibility) => (
              <li key={responsibility}>{responsibility}</li>
            ))}
          </ul>
        </section>

        <section style={cardStyle}>
          <h2 style={sectionHeadingStyle}>Job requirements</h2>

          <div style={gridStyle}>
            <InfoItem label="Department" value={job.department} />
            <InfoItem label="Location" value={job.location} />
            <InfoItem label="Employment type" value={job.employmentType} />
            <InfoItem label="Experience level" value={job.experience} />
            <InfoItem label="Salary range" value={job.salary} />
            <InfoItem label="Created on" value={job.created} />
          </div>

          <h3 style={subheadingStyle}>Required skills</h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
            {job.skills.map((skill) => (
              <span key={skill} style={skillStyle}>
                {skill}
              </span>
            ))}
          </div>
        </section>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
            marginTop: "24px",
          }}
        >
          <Link to="/dashboard" style={secondaryButtonStyle}>
            ← Back to Dashboard
          </Link>
          <Link
            to={`/jobs/${jobId}/results`}
            style={primaryButtonStyle}
          >
            View Screening Results →
          </Link>
        </div>

        <p
          style={{
            marginTop: "24px",
            color: "#64748b",
            fontSize: "12px",
          }}
        >
          Demo data only. Applicant counts and job information are examples
          and are not connected to your backend.
        </p>
      </main>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div style={cardStyle}>
      <p style={{ margin: "0 0 12px", color: "#64748b", fontSize: "13px" }}>
        {label}
      </p>
      <strong style={{ fontSize: "28px", color: "#14213d" }}>
        {value}
      </strong>
    </div>
  );
}

function InfoItem({ label, value }) {
  return (
    <div style={{ marginBottom: "20px" }}>
      <p style={{ margin: "0 0 7px", color: "#64748b", fontSize: "12px" }}>
        {label}
      </p>
      <strong style={{ fontSize: "14px", overflowWrap: "anywhere" }}>
        {value}
      </strong>
    </div>
  );
}

const navStyle = {
  display: "block",
  padding: "12px",
  borderRadius: "8px",
  color: "#475569",
  textDecoration: "none",
  fontSize: "14px",
};

const cardStyle = {
  padding: "24px",
  marginBottom: "20px",
  border: "1px solid #e2e8f0",
  borderRadius: "12px",
  background: "#ffffff",
};

const sectionHeadingStyle = {
  margin: "0 0 18px",
  fontSize: "18px",
  color: "#14213d",
};

const subheadingStyle = {
  margin: "24px 0 12px",
  fontSize: "15px",
  color: "#14213d",
};

const paragraphStyle = {
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.8,
};

const listStyle = {
  paddingLeft: "22px",
  color: "#475569",
  fontSize: "14px",
  lineHeight: 2,
};

const gridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
  gap: "16px",
};

const skillStyle = {
  display: "inline-block",
  padding: "8px 12px",
  border: "1px solid #bfdbfe",
  borderRadius: "20px",
  background: "#eff6ff",
  color: "#1d4ed8",
  fontSize: "13px",
  fontWeight: 500,
};

const primaryButtonStyle = {
  display: "inline-block",
  padding: "12px 18px",
  borderRadius: "8px",
  background: "#2563eb",
  color: "#ffffff",
  textDecoration: "none",
  fontSize: "14px",
  fontWeight: 600,
};

const secondaryButtonStyle = {
  display: "inline-block",
  padding: "12px 18px",
  border: "1px solid #cbd5e1",
  borderRadius: "8px",
  background: "#ffffff",
  color: "#334155",
  textDecoration: "none",
  fontSize: "14px",
  fontWeight: 600,
};

export default JobDetails;