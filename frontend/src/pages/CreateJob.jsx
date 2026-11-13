
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../App.css";

function CreateJob() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    company: "",
    department: "",
    location: "",
    employmentType: "Full-time",
    experience: "Entry level",
    salaryMin: "",
    salaryMax: "",
    description: "",
    skills: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const pageStyle = {
    minHeight: "100vh",
    background: "#f8fafc",
    color: "#14213d",
    padding: "32px",
    flex: 1,
    minWidth: 0
  };

  const inputStyle = {
    display: "block",
    width: "100%",
    padding: "12px",
    marginTop: "8px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    background: "#ffffff",
    color: "#14213d",
    fontSize: "14px",
    boxSizing: "border-box"
  };

  const labelStyle = {
    display: "block",
    marginBottom: "20px",
    color: "#334155",
    fontSize: "14px",
    fontWeight: 600
  };

  const sectionStyle = {
    background: "#ffffff",
    padding: "24px",
    marginBottom: "20px",
    border: "1px solid #e2e8f0",
    borderRadius: "12px"
  };

  const gridStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
    gap: "20px"
  };

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));

    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (
      !formData.title.trim() ||
      !formData.company.trim() ||
      !formData.department.trim() ||
      !formData.location.trim() ||
      !formData.description.trim() ||
      !formData.skills.trim()
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (
      formData.salaryMin &&
      Number(formData.salaryMin) < 0
    ) {
      setError("Minimum salary cannot be negative.");
      return;
    }

    if (
      formData.salaryMax &&
      Number(formData.salaryMax) < 0
    ) {
      setError("Maximum salary cannot be negative.");
      return;
    }

    if (
      formData.salaryMin &&
      formData.salaryMax &&
      Number(formData.salaryMin) > Number(formData.salaryMax)
    ) {
      setError("Minimum salary cannot exceed maximum salary.");
      return;
    }

    const jobData = {
      title: formData.title.trim(),
      company: formData.company.trim(),
      department: formData.department.trim(),
      location: formData.location.trim(),
      employment_type: formData.employmentType,
      experience_level: formData.experience,
      salary_min: formData.salaryMin
        ? Number(formData.salaryMin)
        : null,
      salary_max: formData.salaryMax
        ? Number(formData.salaryMax)
        : null,
      description: formData.description.trim(),
      required_skills: formData.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean)
    };

    try {
      setLoading(true);
      setError("");

      const response = await fetch("http://127.0.0.1:8000/jobs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(jobData)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.detail || "Unable to create job. Please try again."
        );
      }

      navigate("/dashboard", {
        state: {
          message: "Job created successfully!"
        }
      });

    } catch (error) {
      console.error("Job creation error:", error);

      setError(
        error.message ||
        "Could not connect to the server. Make sure the backend is running."
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="dashboard-layout"
      style={{
        display: "flex",
        alignItems: "stretch",
        minHeight: "100vh",
        width: "100%"
      }}
    >
      <aside
        className="dashboard-sidebar"
        style={{
          flexShrink: 0,
          width: "240px",
          background: "#ffffff",
          borderRight: "1px solid #e2e8f0",
          padding: "24px 16px",
          boxSizing: "border-box"
        }}
      >
        <Link
          to="/"
          className="dashboard-brand"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            textDecoration: "none",
            color: "#14213d",
            fontSize: "22px",
            fontWeight: 700,
            marginBottom: "40px"
          }}
        >
          <span
            className="brand-icon"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: "36px",
              height: "36px",
              borderRadius: "10px",
              background: "#2563eb",
              color: "#ffffff"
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
            letterSpacing: "1px"
          }}
        >
          WORKSPACE
        </p>

        <nav style={{ display: "grid", gap: "8px" }}>
          <Link
            to="/dashboard"
            className="dashboard-nav-link"
            style={navStyle}
          >
            ▦ &nbsp; Dashboard
          </Link>

          <Link
            to="/jobs/new"
            className="dashboard-nav-link active"
            style={{
              ...navStyle,
              background: "#eff6ff",
              color: "#2563eb",
              fontWeight: 700
            }}
          >
            ＋ &nbsp; Create a job
          </Link>

          <Link
            to="/jobs"
            className="dashboard-nav-link"
            style={navStyle}
          >
            ▤ &nbsp; All jobs
          </Link>
        </nav>

        <div
          style={{
            marginTop: "40px",
            paddingTop: "20px",
            borderTop: "1px solid #e2e8f0",
            fontSize: "13px"
          }}
        >
          <strong>Recruiter</strong>
          <p style={{ color: "#64748b", marginBottom: 0 }}>
            Talent Acquisition
          </p>
        </div>
      </aside>

      <main style={pageStyle}>
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            flexWrap: "wrap",
            gap: "16px",
            marginBottom: "28px"
          }}
        >
          <div>
            <div style={{ fontSize: "13px", marginBottom: "12px" }}>
              <Link
                to="/dashboard"
                style={{ color: "#2563eb", textDecoration: "none" }}
              >
                Dashboard
              </Link>
              <span style={{ color: "#94a3b8" }}> / Create a job</span>
            </div>

            <h1
              style={{
                fontSize: "30px",
                margin: "0 0 10px",
                color: "#14213d"
              }}
            >
              Create a new job
            </h1>

            <p style={{ margin: 0, color: "#64748b", lineHeight: 1.6 }}>
              Add job details to prepare for candidate screening.
            </p>
          </div>

          <Link
            to="/dashboard"
            style={{
              padding: "10px 18px",
              border: "1px solid #cbd5e1",
              borderRadius: "8px",
              color: "#334155",
              background: "#ffffff",
              textDecoration: "none",
              fontSize: "14px"
            }}
          >
            Cancel
          </Link>
        </header>

        <form
          onSubmit={handleSubmit}
          style={{ width: "100%", maxWidth: "1000px" }}
        >
          <section style={sectionStyle}>
            <h2 style={headingStyle}>Basic information</h2>

            <p style={descriptionStyle}>
              Tell candidates about the position and where it is based.
            </p>

            <div style={gridStyle}>
              <label style={labelStyle}>
                Job title *
                <input
                  style={inputStyle}
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. Frontend Developer"
                  required
                />
              </label>

              <label style={labelStyle}>
                Company name *
                <input
                  style={inputStyle}
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  placeholder="e.g. ABC Technologies"
                  required
                />
              </label>

              <label style={labelStyle}>
                Department *
                <input
                  style={inputStyle}
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  placeholder="e.g. Engineering"
                  required
                />
              </label>

              <label style={labelStyle}>
                Location *
                <input
                  style={inputStyle}
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="e.g. Bengaluru, India"
                  required
                />
              </label>

              <label style={labelStyle}>
                Employment type *
                <select
                  style={inputStyle}
                  name="employmentType"
                  value={formData.employmentType}
                  onChange={handleChange}
                  required
                >
                  <option>Full-time</option>
                  <option>Part-time</option>
                  <option>Contract</option>
                  <option>Internship</option>
                </select>
              </label>

              <label style={labelStyle}>
                Experience level *
                <select
                  style={inputStyle}
                  name="experience"
                  value={formData.experience}
                  onChange={handleChange}
                  required
                >
                  <option>Entry level</option>
                  <option>1–3 years</option>
                  <option>3–5 years</option>
                  <option>5–8 years</option>
                  <option>8+ years</option>
                </select>
              </label>
            </div>
          </section>

          <section style={sectionStyle}>
            <h2 style={headingStyle}>Compensation</h2>

            <p style={descriptionStyle}>
              Salary is optional. Enter amounts in your preferred currency.
            </p>

            <div style={gridStyle}>
              <label style={labelStyle}>
                Minimum salary
                <input
                  style={inputStyle}
                  type="number"
                  min="0"
                  name="salaryMin"
                  value={formData.salaryMin}
                  onChange={handleChange}
                  placeholder="e.g. 500000"
                />
              </label>

              <label style={labelStyle}>
                Maximum salary
                <input
                  style={inputStyle}
                  type="number"
                  min="0"
                  name="salaryMax"
                  value={formData.salaryMax}
                  onChange={handleChange}
                  placeholder="e.g. 900000"
                />
              </label>
            </div>
          </section>

          <section style={sectionStyle}>
            <h2 style={headingStyle}>Role requirements</h2>

            <p style={descriptionStyle}>
              Explain the role and the skills applicants should have.
            </p>

            <label style={labelStyle}>
              Job description *
              <textarea
                style={{
                  ...inputStyle,
                  minHeight: "150px",
                  resize: "vertical",
                  lineHeight: 1.6
                }}
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe responsibilities, qualifications, and expectations..."
                required
              />
            </label>

            <label style={labelStyle}>
              Required skills *
              <input
                style={inputStyle}
                name="skills"
                value={formData.skills}
                onChange={handleChange}
                placeholder="e.g. React, JavaScript, HTML, CSS"
                required
              />

              <span
                style={{
                  display: "block",
                  marginTop: "8px",
                  color: "#64748b",
                  fontSize: "12px",
                  fontWeight: 400
                }}
              >
                Separate skills with commas.
              </span>
            </label>
          </section>

          {error && (
            <p
              role="alert"
              style={{
                padding: "12px",
                borderRadius: "8px",
                color: "#b91c1c",
                background: "#fef2f2",
                border: "1px solid #fecaca"
              }}
            >
              {error}
            </p>
          )}

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              flexWrap: "wrap",
              gap: "12px",
              marginTop: "24px"
            }}
          >
            <Link
              to="/dashboard"
              style={{
                padding: "12px 20px",
                border: "1px solid #cbd5e1",
                borderRadius: "8px",
                background: "#ffffff",
                color: "#334155",
                textDecoration: "none",
                fontSize: "14px"
              }}
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={loading}
              style={{
                padding: "12px 22px",
                border: "none",
                borderRadius: "8px",
                background: loading ? "#94a3b8" : "#2563eb",
                color: "#ffffff",
                fontWeight: 600,
                fontSize: "14px",
                cursor: loading ? "not-allowed" : "pointer"
              }}
            >
              {loading ? "Creating Job..." : "Create Job →"}
            </button>
          </div>

          <p
            style={{
              marginTop: "18px",
              color: "#64748b",
              fontSize: "12px",
              textAlign: "right"
            }}
          >
            Job details will be saved to the database.
          </p>
        </form>
      </main>
    </div>
  );
}

const navStyle = {
  display: "block",
  padding: "12px",
  borderRadius: "8px",
  color: "#475569",
  textDecoration: "none",
  fontSize: "14px"
};

const headingStyle = {
  margin: "0 0 8px",
  fontSize: "19px",
  color: "#14213d"
};

const descriptionStyle = {
  margin: "0 0 24px",
  fontSize: "13px",
  lineHeight: 1.6,
  color: "#64748b"
};

export default CreateJob;
