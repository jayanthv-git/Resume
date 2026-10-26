import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

const demoJobs = [
  {
    id: 1,
    title: "Frontend Developer",
    company: "TechNova",
    location: "Bengaluru, India",
    type: "Full-time",
    experience: "1–3 years",
    salary: "₹5–8 LPA",
    skills: ["React", "JavaScript", "CSS"],
    description:
      "Build responsive user interfaces, work with reusable React components, and collaborate with designers and backend developers.",
  },
  {
    id: 2,
    title: "React Developer Intern",
    company: "BrightLabs",
    location: "Remote",
    type: "Internship",
    experience: "Fresher",
    salary: "₹15,000–25,000/month",
    skills: ["React", "HTML", "JavaScript"],
    description:
      "Learn from an experienced development team while helping build and test modern web applications.",
  },
  {
    id: 3,
    title: "UI Developer",
    company: "PixelWorks",
    location: "Hyderabad, India",
    type: "Full-time",
    experience: "1–2 years",
    salary: "₹4–7 LPA",
    skills: ["HTML", "CSS", "JavaScript"],
    description:
      "Turn design mockups into accessible, responsive pages and help maintain a consistent user experience.",
  },
  {
    id: 4,
    title: "Junior Software Engineer",
    company: "CloudBridge",
    location: "Pune, India",
    type: "Full-time",
    experience: "Fresher",
    salary: "₹4–6 LPA",
    skills: ["JavaScript", "Git", "Problem Solving"],
    description:
      "Contribute to software development, write readable code, fix bugs, and learn through code reviews.",
  },
  {
    id: 5,
    title: "Web Development Intern",
    company: "NextStep Digital",
    location: "Remote",
    type: "Internship",
    experience: "Fresher",
    salary: "₹10,000–20,000/month",
    skills: ["HTML", "CSS", "React"],
    description:
      "Assist with website development and testing while gaining practical experience with modern frontend tools.",
  },
];

const allowedFileTypes = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

function ApplicantJobs() {
  const [search, setSearch] = useState("");
  const [jobType, setJobType] = useState("All");
  const [expandedJob, setExpandedJob] = useState(null);
  const [applyingJob, setApplyingJob] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);

  const filteredJobs = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return demoJobs.filter((job) => {
      const searchableText = [
        job.title,
        job.company,
        job.location,
        job.experience,
        ...job.skills,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchableText.includes(searchText);
      const matchesType = jobType === "All" || job.type === jobType;

      return matchesSearch && matchesType;
    });
  }, [search, jobType]);

  function openApplicationForm(jobId) {
    setApplyingJob(applyingJob === jobId ? null : jobId);
    setResumeFile(null);
  }

  function handleApply(event, job) {
    event.preventDefault();

    if (!resumeFile) {
      alert("Please select your resume before applying.");
      return;
    }

    if (!allowedFileTypes.includes(resumeFile.type)) {
      alert("Please select a PDF, DOC, or DOCX resume.");
      return;
    }

    if (resumeFile.size > 5 * 1024 * 1024) {
      alert("Your resume must be 5 MB or smaller.");
      return;
    }

    // Save demo application details in this browser only.
    // The resume file itself is NOT uploaded or stored.
    const storageKey = "talentiq_demo_applications";
    let existingApplications = [];

    try {
      const savedApplications = localStorage.getItem(storageKey);
      existingApplications = savedApplications ? JSON.parse(savedApplications) : [];

      if (!Array.isArray(existingApplications)) {
        existingApplications = [];
      }
    } catch (error) {
      alert("Could not read saved demo applications. Please check your browser storage.");
      return;
    }

    const alreadyApplied = existingApplications.some(
      (application) => String(application.jobId) === String(job.id)
    );

    if (alreadyApplied) {
      alert("You have already submitted a demo application for this job.");
      setApplyingJob(null);
      setResumeFile(null);
      return;
    }

    const newApplication = {
      id: `${job.id}-${Date.now()}`,
      jobId: job.id,
      jobTitle: job.title,
      company: job.company,
      location: job.location,
      jobType: job.type,
      resumeName: resumeFile.name,
      appliedAt: new Date().toISOString(),
      status: "Under Review",
    };

    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify([...existingApplications, newApplication])
      );
    } catch (error) {
      alert("Could not save this demo application in your browser.");
      return;
    }

    alert(
      `Demo application saved for "${job.title}". Your resume file was not uploaded or stored.`
    );

    setApplyingJob(null);
    setResumeFile(null);
  }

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
        <p style={styles.eyebrow}>FIND YOUR NEXT OPPORTUNITY</p>
        <h1 style={styles.heading}>Explore jobs</h1>
        <p style={styles.muted}>
          Search opportunities and discover roles that match your skills.
        </p>

        <section style={styles.filters}>
          <label style={styles.field}>
            <span style={styles.label}>Search jobs</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Try React, Bengaluru, or TechNova"
              style={styles.input}
            />
          </label>

          <label style={styles.field}>
            <span style={styles.label}>Employment type</span>
            <select
              value={jobType}
              onChange={(event) => setJobType(event.target.value)}
              style={styles.input}
            >
              <option value="All">All job types</option>
              <option value="Full-time">Full-time</option>
              <option value="Internship">Internship</option>
            </select>
          </label>
        </section>

        <p style={styles.resultCount}>
          {filteredJobs.length}{" "}
          {filteredJobs.length === 1 ? "job" : "jobs"} found
        </p>

        <section style={styles.jobList}>
          {filteredJobs.map((job) => {
            const isExpanded = expandedJob === job.id;
            const isApplying = applyingJob === job.id;

            return (
              <article key={job.id} style={styles.jobCard}>
                <div style={styles.jobTop}>
                  <div>
                    <h2 style={styles.jobTitle}>{job.title}</h2>
                    <p style={styles.company}>{job.company}</p>
                  </div>

                  <span style={styles.jobType}>{job.type}</span>
                </div>

                <div style={styles.details}>
                  <span>📍 {job.location}</span>
                  <span>💼 {job.experience}</span>
                  <span>💰 {job.salary}</span>
                </div>

                <div style={styles.skills}>
                  {job.skills.map((skill) => (
                    <span key={skill} style={styles.skill}>
                      {skill}
                    </span>
                  ))}
                </div>

                {isExpanded && (
                  <div style={styles.description}>
                    <h3 style={styles.descriptionTitle}>About this role</h3>
                    <p style={styles.muted}>{job.description}</p>
                  </div>
                )}

                <div style={styles.actions}>
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedJob(isExpanded ? null : job.id)
                    }
                    style={styles.secondaryButton}
                  >
                    {isExpanded ? "Hide details" : "View details"}
                  </button>

                  <button
                    type="button"
                    onClick={() => openApplicationForm(job.id)}
                    style={styles.primaryButton}
                  >
                    {isApplying ? "Cancel application" : "Apply now"}
                  </button>
                </div>

                {isApplying && (
                  <form
                    onSubmit={(event) => handleApply(event, job)}
                    style={styles.applicationForm}
                  >
                    <h3 style={styles.formHeading}>
                      Apply for {job.title}
                    </h3>

                    <p style={styles.muted}>
                      Upload your resume to continue with this demo application.
                    </p>

                    <label
                      htmlFor={`resume-${job.id}`}
                      style={styles.uploadLabel}
                    >
                      Resume file
                    </label>

                    <input
                      id={`resume-${job.id}`}
                      type="file"
                      accept=".pdf,.doc,.docx"
                      required
                      onChange={(event) =>
                        setResumeFile(event.target.files?.[0] || null)
                      }
                      style={styles.fileInput}
                    />

                    <p style={styles.fileHelp}>
                      Accepted formats: PDF, DOC, DOCX. Maximum file size: 5 MB.
                    </p>

                    {resumeFile && (
                      <p style={styles.selectedFile}>
                        <strong>Selected file:</strong> {resumeFile.name}
                        <br />
                        <strong>Size:</strong>{" "}
                        {(resumeFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    )}

                    <button
                      type="submit"
                      style={styles.primaryButton}
                    >
                      Submit demo application
                    </button>

                    <p style={styles.disclaimer}>
                      Demo only: application details are saved in this browser. Your resume file is not uploaded or saved.
                    </p>
                  </form>
                )}
              </article>
            );
          })}

          {filteredJobs.length === 0 && (
            <div style={styles.emptyState}>
              <h2>No matching jobs found</h2>
              <p style={styles.muted}>
                Try another keyword or change the employment type.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setJobType("All");
                }}
                style={styles.primaryButton}
              >
                Clear filters
              </button>
            </div>
          )}
        </section>

        <p style={styles.disclaimer}>
          Demo listings only. These are sample jobs, not verified live vacancies.
          Demo application details are saved only in this browser. Resume files are not uploaded.
        </p>
      </section>
    </main>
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
    maxWidth: "1000px",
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
  filters: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "18px",
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "14px",
    padding: "22px",
    marginTop: "28px",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  label: {
    fontWeight: "700",
    fontSize: "14px",
  },
  input: {
    width: "100%",
    padding: "12px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    background: "#ffffff",
    color: "#14213d",
  },
  resultCount: {
    color: "#64748b",
    fontWeight: "600",
    margin: "24px 0 14px",
  },
  jobList: {
    display: "grid",
    gap: "18px",
  },
  jobCard: {
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "14px",
    padding: "24px",
  },
  jobTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "12px",
    flexWrap: "wrap",
  },
  jobTitle: {
    fontSize: "21px",
    margin: "0 0 6px",
  },
  company: {
    color: "#475569",
    fontWeight: "600",
    margin: 0,
  },
  jobType: {
    color: "#1d4ed8",
    background: "#eff6ff",
    padding: "7px 10px",
    borderRadius: "7px",
    fontSize: "12px",
    fontWeight: "700",
  },
  details: {
    display: "flex",
    flexWrap: "wrap",
    gap: "12px 22px",
    color: "#64748b",
    fontSize: "14px",
    marginTop: "20px",
  },
  skills: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    marginTop: "18px",
  },
  skill: {
    background: "#f1f5f9",
    color: "#334155",
    padding: "6px 10px",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: "600",
  },
  description: {
    borderTop: "1px solid #e2e8f0",
    marginTop: "20px",
    paddingTop: "16px",
  },
  descriptionTitle: {
    fontSize: "16px",
    margin: 0,
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "10px",
    marginTop: "22px",
  },
  primaryButton: {
    padding: "11px 16px",
    border: "none",
    borderRadius: "8px",
    background: "#2563eb",
    color: "#ffffff",
    fontWeight: "700",
    cursor: "pointer",
  },
  secondaryButton: {
    padding: "10px 16px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    background: "#ffffff",
    color: "#14213d",
    fontWeight: "700",
    cursor: "pointer",
  },
  applicationForm: {
    marginTop: "22px",
    padding: "20px",
    border: "1px solid #bfdbfe",
    borderRadius: "10px",
    background: "#eff6ff",
  },
  formHeading: {
    marginTop: 0,
    fontSize: "18px",
  },
  uploadLabel: {
    display: "block",
    fontWeight: "700",
    marginBottom: "10px",
  },
  fileInput: {
    display: "block",
    width: "100%",
    padding: "12px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    background: "#ffffff",
  },
  fileHelp: {
    color: "#64748b",
    fontSize: "13px",
    lineHeight: 1.5,
  },
  selectedFile: {
    padding: "12px",
    borderRadius: "8px",
    background: "#ffffff",
    overflowWrap: "anywhere",
    fontSize: "14px",
    lineHeight: 1.8,
  },
  emptyState: {
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "14px",
    padding: "32px",
    textAlign: "center",
  },
  disclaimer: {
    color: "#94a3b8",
    fontSize: "12px",
    lineHeight: 1.6,
    marginTop: "24px",
  },
};

export default ApplicantJobs;