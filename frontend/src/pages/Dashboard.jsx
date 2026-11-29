import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { RecruiterShell, StatusBadge } from "../components/AppShell";
import { EmptyState, ErrorState, LoadingState } from "../components/States";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { formatDate } from "../utils/format";

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const load = useCallback(() => { api.dashboard("RECRUITER").then((value) => { setData(value); setError(""); }).catch((err) => setError(err.message)); }, []);
  useEffect(load, [load]);
  return <RecruiterShell title={`Welcome, ${user.fullName.split(" ")[0]}`} subtitle="Your current hiring pipeline, backed by live application data." action={<Link className="btn btn-primary" to="/jobs/new">Create a job</Link>}>
    {error ? <ErrorState message={error} onRetry={load} /> : !data ? <LoadingState label="Loading your hiring overview…" /> : <>
      <section className="metric-grid" aria-label="Recruiter statistics">
        <Metric label="Active jobs" value={data.stats.activeJobs} note="Open positions" />
        <Metric label="Resumes screened" value={data.stats.resumesScreened} note="Completed reviews" />
        <Metric label="Shortlisted" value={data.stats.shortlisted} note="Candidates to review" />
        <Metric label="Interviews" value={data.stats.interviews} note="Candidates at interview" />
      </section>
      <div className="content-grid">
        <section className="data-panel wide-panel"><div className="panel-title"><div><h2>Recent jobs</h2><p>Application and screening progress for your latest roles.</p></div><Link to="/jobs">View all jobs</Link></div>
          {data.recentJobs.length === 0 ? <EmptyState title="No jobs yet" message="Create a job to start receiving applications." action={<Link className="btn btn-primary" to="/jobs/new">Create a job</Link>} /> : <div className="data-list">{data.recentJobs.map((job) => <Link className="data-row" to={`/jobs/${job.id}`} key={job.id}><span className="row-avatar">{job.title.charAt(0)}</span><span className="row-main"><strong>{job.title}</strong><small>{job.department} · {job.location}</small></span><span className="row-metric"><strong>{job.applicationCount}</strong><small>applications</small></span><StatusBadge value={job.status} /></Link>)}</div>}
        </section>
        <section className="data-panel"><div className="panel-title"><div><h2>Recent applications</h2><p>Newest candidates across your jobs.</p></div></div>
          {data.recentApplications.length === 0 ? <p className="panel-empty">Applications will appear here when candidates apply.</p> : <div className="activity-list">{data.recentApplications.map((item) => <Link to={`/candidates/${item.id}`} key={item.id}><span className="activity-dot" /><span><strong>{item.candidate.fullName}</strong><small>{item.job.title} · {formatDate(item.appliedAt)}</small></span><StatusBadge value={item.status} /></Link>)}</div>}
        </section>
      </div>
    </>}
  </RecruiterShell>;
}

function Metric({ label, value, note }) { return <article className="metric-card"><p>{label}</p><strong>{value}</strong><small>{note}</small></article>; }
