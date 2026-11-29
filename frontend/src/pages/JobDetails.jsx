import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { RecruiterShell, StatusBadge } from "../components/AppShell";
import { JobForm } from "../components/JobForm";
import { ErrorState, LoadingState, Notice } from "../components/States";
import { api } from "../services/api";
import { formatDate, formatSalary } from "../utils/format";

export default function JobDetails() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [job, setJob] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(location.state?.message || "");
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => { api.jobs.get(jobId).then(({ job: current }) => { setJob(current); setError(""); }).catch((err) => setError(err.message)); }, [jobId]);
  useEffect(load, [load]);

  async function update(values) { const data = await api.jobs.update(jobId, values); setJob(data.job); setEditing(false); setNotice("Job details updated."); }
  async function changeStatus(status) { setBusy(true); try { const data = await api.jobs.status(jobId, status); setJob(data.job); setNotice(`Job status changed to ${status.toLowerCase()}.`); } catch (err) { setError(err.message); } finally { setBusy(false); } }
  async function remove() {
    if (!window.confirm("Delete this job and all of its applications? This cannot be undone.")) return;
    setBusy(true); try { await api.jobs.remove(jobId); navigate("/jobs", { replace: true }); } catch (err) { setError(err.message); setBusy(false); }
  }

  return <RecruiterShell title={job?.title || "Job details"} subtitle={job ? `${job.department} · ${job.location}` : "Loading role information."} action={job && <Link className="btn btn-primary" to={`/jobs/${job.id}/results`}>View screening results</Link>}>
    {notice && <Notice>{notice}</Notice>}
    {error && !job ? <ErrorState message={error} onRetry={load} /> : !job ? <LoadingState label="Loading job details…" /> : editing ? <JobForm job={job} onSubmit={update} submitLabel="Save changes" onCancel={() => setEditing(false)} /> : <>
      {error && <Notice type="error">{error}</Notice>}
      <section className="metric-grid"><Metric label="Applications" value={job.applicationCount} /><Metric label="Screened" value={job.screenedCount} /><Metric label="Shortlisted" value={job.shortlistedCount} /><article className="metric-card"><p>Status</p><StatusBadge value={job.status} /></article></section>
      <div className="content-grid">
        <section className="data-panel wide-panel"><div className="panel-title"><div><h2>Role overview</h2><p>Created {formatDate(job.createdAt)}</p></div></div><dl className="detail-grid"><Detail term="Company" value={job.company} /><Detail term="Employment type" value={job.employmentType} /><Detail term="Experience" value={job.experienceLevel} /><Detail term="Salary" value={formatSalary(job.salaryMin, job.salaryMax)} /></dl><h3>Job description</h3><p className="long-copy">{job.description}</p><h3>Required skills</h3><div className="skill-list">{job.requiredSkills.map((skill) => <span key={skill}>{skill}</span>)}</div></section>
        <aside className="data-panel action-panel"><h2>Manage job</h2><button className="btn btn-secondary" onClick={() => setEditing(true)}>Edit job</button>{job.status !== "CLOSED" ? <button className="btn btn-secondary" disabled={busy} onClick={() => changeStatus("CLOSED")}>Close job</button> : <button className="btn btn-secondary" disabled={busy} onClick={() => changeStatus("OPEN")}>Reopen job</button>}<button className="danger-button" disabled={busy} onClick={remove}>Delete job</button><p>Only open jobs appear in the applicant portal.</p></aside>
      </div>
    </>}
  </RecruiterShell>;
}

function Metric({ label, value }) { return <article className="metric-card"><p>{label}</p><strong>{value}</strong></article>; }
function Detail({ term, value }) { return <div><dt>{term}</dt><dd>{value || "—"}</dd></div>; }
