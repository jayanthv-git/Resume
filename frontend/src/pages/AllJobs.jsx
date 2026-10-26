import { useState } from "react";
import { Link } from "react-router-dom";

const jobs = [
  {
    id: "1",
    title: "Frontend Developer",
    department: "Engineering",
    location: "Bengaluru, India",
    type: "Full-time",
    applicants: 64,
    screened: 52,
    status: "Active",
    posted: "Oct 15, 2026",
  },
  {
    id: "2",
    title: "Product Designer",
    department: "Design",
    location: "Remote",
    type: "Full-time",
    applicants: 48,
    screened: 40,
    status: "Active",
    posted: "Oct 12, 2026",
  },
  {
    id: "3",
    title: "Data Analyst",
    department: "Analytics",
    location: "Mumbai, India",
    type: "Full-time",
    applicants: 72,
    screened: 72,
    status: "Completed",
    posted: "Oct 8, 2026",
  },
  {
    id: "4",
    title: "Backend Developer",
    department: "Engineering",
    location: "Hyderabad, India",
    type: "Contract",
    applicants: 62,
    screened: 35,
    status: "Active",
    posted: "Oct 5, 2026",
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
  input: {
    width: "100%",
    padding: "12px 14px",
    border: "1px solid #dfe4ee",
    borderRadius: "9px",
    background: "#ffffff",
    color: "#172033",
    fontSize: "14px",
  },
  panel: {
    background: "#ffffff",
    border: "1px solid #e7ebf3",
    borderRadius: "14px",
    padding: "22px",
    marginTop: "24px",
  },
  muted: {
    color: "#7b8497",
    fontSize: "14px",
    lineHeight: 1.6,
  },
};

function AllJobs() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(search.toLowerCase()) ||
      job.department.toLowerCase().includes(search.toLowerCase()) ||
      job.location.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || job.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const activeCount = jobs.filter((job) => job.status === "Active").length;

  const totalApplicants = jobs.reduce(
    (total, job) => total + job.applicants,
    0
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

        <Link to="/jobs" style={{ ...styles.navLink, background: "#edf2ff", color: "#315bea" }}>
          All Jobs
        </Link>

        <Link to="/jobs/new" style={styles.navLink}>
          + Create a Job
        </Link>

        <div style={{ flex: 1 }} />

        <Link to="/" style={styles.navLink}>
          Back to Home
        </Link>
      </aside>

      <main style={styles.main}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "15px",
          }}
        >
          <div>
            <h1
              style={{
                fontSize: "30px",
                letterSpacing: "-1px",
                margin: "0 0 8px",
              }}
            >
              All Jobs
            </h1>
            <p style={{ ...styles.muted, margin: 0 }}>
              Manage your job openings and review applicant progress.
            </p>
          </div>

          <Link
            to="/jobs/new"
            style={{
              background: "#315bea",
              color: "#ffffff",
              padding: "12px 17px",
              borderRadius: "9px",
              textDecoration: "none",
              fontSize: "14px",
              fontWeight: 700,
            }}
          >
            + Create New Job
          </Link>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
            gap: "16px",
            marginTop: "28px",
          }}
        >
          {[
            { label: "Total Jobs", value: jobs.length, color: "#315bea" },
            { label: "Active Jobs", value: activeCount, color: "#15803d" },
            {
              label: "Total Applicants",
              value: totalApplicants,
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
              <p style={{ ...styles.muted, margin: "0 0 10px" }}>
                {stat.label}
              </p>
              <div
                style={{
                  fontSize: "28px",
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
            Search and Filter
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "12px",
            }}
          >
            <input
              style={styles.input}
              type="text"
              placeholder="Search title, department, location..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search jobs"
            />

            <select
              style={styles.input}
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter jobs by status"
            >
              <option value="All">All statuses</option>
              <option value="Active">Active</option>
              <option value="Completed">Completed</option>
            </select>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("All");
              }}
              style={{
                border: "1px solid #dfe4ee",
                borderRadius: "9px",
                background: "#ffffff",
                color: "#475569",
                fontWeight: 600,
                cursor: "pointer",
                padding: "12px",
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
              gap: "10px",
              flexWrap: "wrap",
              marginBottom: "20px",
            }}
          >
            <h2 style={{ fontSize: "19px", margin: 0 }}>Job Openings</h2>
            <span style={styles.muted}>
              Showing {filteredJobs.length} of {jobs.length} jobs
            </span>
          </div>

          {filteredJobs.length === 0 ? (
            <div style={{ textAlign: "center", padding: "35px 10px" }}>
              <h3>No jobs found</h3>
              <p style={styles.muted}>
                Try a different search term or clear your filters.
              </p>
            </div>
          ) : (
            <div style={{ display: "grid", gap: "14px" }}>
              {filteredJobs.map((job) => (
                <article
                  key={job.id}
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
                    <div>
                      <h3 style={{ margin: "0 0 8px", fontSize: "17px" }}>
                        {job.title}
                      </h3>
                      <p style={{ ...styles.muted, margin: 0 }}>
                        {job.department} · {job.location} · {job.type}
                      </p>
                    </div>

                    <span
                      style={{
                        padding: "6px 10px",
                        borderRadius: "20px",
                        fontSize: "12px",
                        fontWeight: 700,
                        background:
                          job.status === "Active" ? "#dcfce7" : "#f1f5f9",
                        color:
                          job.status === "Active" ? "#166534" : "#475569",
                      }}
                    >
                      {job.status}
                    </span>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "25px",
                      margin: "20px 0",
                    }}
                  >
                    <div>
                      <p style={{ ...styles.muted, margin: "0 0 5px" }}>
                        Applicants
                      </p>
                      <strong>{job.applicants}</strong>
                    </div>

                    <div>
                      <p style={{ ...styles.muted, margin: "0 0 5px" }}>
                        Screened
                      </p>
                      <strong>{job.screened}</strong>
                    </div>

                    <div>
                      <p style={{ ...styles.muted, margin: "0 0 5px" }}>
                        Posted
                      </p>
                      <strong>{job.posted}</strong>
                    </div>
                  </div>

                  <div
                    style={{
                      height: "6px",
                      background: "#edf0f6",
                      borderRadius: "10px",
                      overflow: "hidden",
                      marginBottom: "18px",
                    }}
                  >
                    <div
                      style={{
                        height: "100%",
                        width: `${Math.min(
                          (job.screened / job.applicants) * 100,
                          100
                        )}%`,
                        background: "#315bea",
                        borderRadius: "10px",
                      }}
                    />
                  </div>

                  <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                    <Link
                      to={`/jobs/${job.id}`}
                      style={{
                        background: "#315bea",
                        color: "#ffffff",
                        padding: "10px 14px",
                        borderRadius: "8px",
                        textDecoration: "none",
                        fontSize: "13px",
                        fontWeight: 700,
                      }}
                    >
                      View Job Details →
                    </Link>

                    <Link
                      to={`/jobs/${job.id}/results`}
                      style={{
                        border: "1px solid #dfe4ee",
                        color: "#475569",
                        padding: "10px 14px",
                        borderRadius: "8px",
                        textDecoration: "none",
                        fontSize: "13px",
                        fontWeight: 700,
                      }}
                    >
                      Screening Results
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <p style={{ ...styles.muted, fontSize: "12px", marginTop: "20px" }}>
          Demo only: these jobs and applicant counts are sample data. Newly
          created jobs are not saved to this list until backend integration is
          implemented.
        </p>
      </main>
    </div>
  );
}

export default AllJobs;