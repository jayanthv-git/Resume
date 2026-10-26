import { Link } from "react-router-dom";
import "../App.css";

const stats = [
  {
    label: "Active jobs",
    value: "08",
    note: "Open positions",
    icon: "💼",
  },
  {
    label: "Resumes screened",
    value: "246",
    note: "Across all jobs",
    icon: "📄",
  },
  {
    label: "Shortlisted",
    value: "32",
    note: "Promising candidates",
    icon: "⭐",
  },
  {
    label: "Interviews",
    value: "14",
    note: "Ready for next steps",
    icon: "📅",
  },
];

const jobs = [
  {
    id: 1,
    title: "Frontend Developer",
    department: "Engineering",
    resumes: 68,
    shortlisted: 12,
    status: "Screening complete",
    progress: 100,
  },
  {
    id: 2,
    title: "Product Designer",
    department: "Design",
    resumes: 54,
    shortlisted: 8,
    status: "Screening in progress",
    progress: 68,
  },
  {
    id: 3,
    title: "Data Analyst",
    department: "Analytics",
    resumes: 83,
    shortlisted: 7,
    status: "Screening in progress",
    progress: 42,
  },
  {
    id: 4,
    title: "Backend Developer",
    department: "Engineering",
    resumes: 41,
    shortlisted: 5,
    status: "Awaiting resumes",
    progress: 0,
  },
];

const activities = [
  {
    title: "Frontend Developer",
    description: "Screening completed",
    time: "Today · 10:30 AM",
    icon: "✓",
  },
  {
    title: "Product Designer",
    description: "Resume screening started",
    time: "Today · 9:15 AM",
    icon: "↻",
  },
  {
    title: "Data Analyst",
    description: "New resumes uploaded",
    time: "Yesterday",
    icon: "↑",
  },
];

function Dashboard() {
  return (
    <div className="dashboard-page">
      <aside className="dashboard-sidebar">
        <Link to="/" className="dashboard-brand">
          <span className="brand-mark">T</span>
          <span>TalentIQ</span>
        </Link>

        <p className="sidebar-label">WORKSPACE</p>

        <nav className="dashboard-nav">
          <Link to="/dashboard" className="dashboard-nav-link active">
            <span>▦</span>
            Dashboard
          </Link>

          <Link to="/jobs/new" className="dashboard-nav-link">
            <span>＋</span>
            Create a job
          </Link>

          <Link to="/jobs" className="dashboard-nav-link">
            <span>▤</span>
            All jobs
          </Link>
        </nav>

        <div className="sidebar-bottom">
          <div className="profile-avatar">R</div>

          <div>
            <p className="profile-name">Recruiter</p>
            <p className="profile-role">Hiring workspace</p>
          </div>

          <Link
            to="/login"
            className="logout-link"
            aria-label="Go to login page"
            title="Go to login page"
          >
            ↗
          </Link>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="dashboard-breadcrumb">
            Workspace / Dashboard
          </div>

          <Link
            to="/jobs/new"
            className="btn btn-primary dashboard-create"
          >
            + Create new job
          </Link>
        </header>

        <section className="dashboard-content">
          <div className="dashboard-welcome">
            <div>
              <p className="auth-eyebrow">RECRUITER WORKSPACE</p>
              <h1>Good morning, Recruiter 👋</h1>
              <p>
                Here’s what’s happening with your hiring pipeline.
              </p>
            </div>

            <span className="dashboard-date">
              Your hiring overview
            </span>
          </div>

          <div className="dashboard-stats">
            {stats.map((stat) => (
              <article className="stat-card" key={stat.label}>
                <div className="stat-card-top">
                  <span className="stat-label">{stat.label}</span>
                  <span className="stat-icon">{stat.icon}</span>
                </div>

                <h2>{stat.value}</h2>
                <p>{stat.note}</p>
              </article>
            ))}
          </div>

          <div className="dashboard-grid">
            <section className="dashboard-panel jobs-panel">
              <div className="panel-heading">
                <div>
                  <h2>Recent job postings</h2>
                  <p>
                    Track resumes and screening progress.
                  </p>
                </div>

                <Link to="/jobs" className="panel-link">
                  View all
                </Link>
              </div>

              <div className="jobs-list">
                {jobs.map((job) => (
                  <article className="job-row" key={job.id}>
                    <div className="job-row-main">
                      <div className="job-avatar">
                        {job.title.charAt(0)}
                      </div>

                      <div className="job-info">
                        <Link
                          to={`/jobs/${job.id}`}
                          className="job-title-link"
                        >
                          {job.title}
                        </Link>

                        <p>{job.department}</p>
                      </div>

                      <span
                        className={`job-status ${
                          job.progress === 100
                            ? "status-complete"
                            : job.progress === 0
                              ? "status-pending"
                              : "status-progress"
                        }`}
                      >
                        {job.status}
                      </span>
                    </div>

                    <div className="job-row-bottom">
                      <div className="job-metrics">
                        <span>
                          <strong>{job.resumes}</strong> resumes
                        </span>

                        <span>
                          <strong>{job.shortlisted}</strong>{" "}
                          shortlisted
                        </span>
                      </div>

                      <span className="job-progress-label">
                        {job.progress}%
                      </span>
                    </div>

                    <div
                      className="job-progress-track"
                      role="progressbar"
                      aria-label={`${job.title} screening progress`}
                      aria-valuenow={job.progress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div
                        className="job-progress-fill"
                        style={{ width: `${job.progress}%` }}
                      />
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="dashboard-panel activity-panel">
              <div className="panel-heading">
                <div>
                  <h2>Recent activity</h2>
                  <p>
                    Updates from your hiring pipeline.
                  </p>
                </div>
              </div>

              <div className="activity-list">
                {activities.map((activity) => (
                  <article
                    className="activity-item"
                    key={activity.title}
                  >
                    <span className="activity-icon">
                      {activity.icon}
                    </span>

                    <div className="activity-details">
                      <h3>{activity.title}</h3>
                      <p>{activity.description}</p>
                      <span>{activity.time}</span>
                    </div>
                  </article>
                ))}
              </div>

              <div className="dashboard-tip">
                <span>💡</span>

                <div>
                  <h3>Hiring tip</h3>
                  <p>
                    Review the strongest resume matches first to help
                    prioritize your next steps.
                  </p>
                </div>
              </div>
            </section>
          </div>

          <section className="dashboard-cta">
            <div>
              <h2>Ready to find your next great hire?</h2>
              <p>
                Create a job and start screening candidate resumes.
              </p>
            </div>

            <Link to="/jobs/new" className="btn btn-primary">
              Create a job
            </Link>
          </section>

          <p className="dashboard-disclaimer">
            Demo dashboard · All job and candidate statistics are sample data.
          </p>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;