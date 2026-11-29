import { useCallback, useEffect, useMemo, useState } from "react";
import { ApplicantShell, StatusBadge } from "../components/AppShell";
import { EmptyState, ErrorState, LoadingState, Notice } from "../components/States";
import { api } from "../services/api";
import { formatSalary } from "../utils/format";

const acceptedTypes = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];

export default function ApplicantJobs() {
  const [jobs, setJobs] = useState(null);
  const [applications, setApplications] = useState([]);
  const [filters, setFilters] = useState({ q: "", employmentType: "All" });
  const [expanded, setExpanded] = useState("");
  const [applying, setApplying] = useState("");
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const load = useCallback(async () => { setError(""); try { const [jobData, applicationData] = await Promise.all([api.jobs.list(filters), api.applicants.applications()]); setJobs(jobData.jobs); setApplications(applicationData.applications); } catch (err) { setError(err.message); } }, [filters]);
  useEffect(() => { const timer = setTimeout(load, 200); return () => clearTimeout(timer); }, [load]);
  const types = useMemo(() => ["All", ...new Set((jobs || []).map((job) => job.employmentType))], [jobs]);
  const appliedIds = new Set(applications.map((item) => item.job.id));

  async function submit(event, job) {
    event.preventDefault(); setError(""); setNotice("");
    if (!file) return setError("Choose a PDF or DOCX resume before applying.");
    if (!acceptedTypes.includes(file.type)) return setError("Resume must be a PDF or DOCX file.");
    if (file.size > 5 * 1024 * 1024) return setError("Resume must be 5 MB or smaller.");
    setBusy(true);
    try { const uploaded = await api.resumes.upload(file); await api.jobs.apply(job.id, uploaded.resume.id); setNotice(`Application submitted for ${job.title}.`); setApplying(""); setFile(null); await load(); }
    catch (err) { setError(err.message); } finally { setBusy(false); }
  }

  return <ApplicantShell title="Open jobs" subtitle="Search live roles and apply with a private PDF or DOCX resume.">
    {notice && <Notice>{notice}</Notice>}{error && jobs && <Notice type="error">{error}</Notice>}
    <section className="data-panel"><div className="filter-bar"><label><span>Search jobs</span><input type="search" value={filters.q} onChange={(event) => setFilters({ ...filters, q: event.target.value })} placeholder="Title, company, skill, or location" /></label><label><span>Employment type</span><select value={filters.employmentType} onChange={(event) => setFilters({ ...filters, employmentType: event.target.value })}>{types.map((type) => <option key={type}>{type}</option>)}</select></label></div></section>
    {error && !jobs ? <ErrorState message={error} onRetry={load} /> : !jobs ? <LoadingState label="Loading open jobs…" /> : jobs.length === 0 ? <EmptyState title="No open jobs match" message="Try another search or check back when recruiters publish new roles." /> : <div className="job-card-grid">{jobs.map((job) => { const applied = appliedIds.has(job.id); return <article className="job-card" key={job.id}><div className="job-card-top"><span className="row-avatar">{job.company.charAt(0)}</span><div><h2>{job.title}</h2><p>{job.company}</p></div><StatusBadge value={job.status} /></div><div className="job-facts"><span>{job.location}</span><span>{job.employmentType}</span><span>{job.experienceLevel}</span><span>{formatSalary(job.salaryMin, job.salaryMax)}</span></div><div className="skill-list">{job.requiredSkills.map((skill) => <span key={skill}>{skill}</span>)}</div>{expanded === job.id && <p className="long-copy">{job.description}</p>}<div className="card-actions"><button className="btn btn-secondary" onClick={() => setExpanded(expanded === job.id ? "" : job.id)}>{expanded === job.id ? "Hide details" : "View details"}</button><button className="btn btn-primary" disabled={applied} onClick={() => { setApplying(applying === job.id ? "" : job.id); setFile(null); }}>{applied ? "Application submitted" : "Apply for job"}</button></div>{applying === job.id && !applied && <form className="apply-form" onSubmit={(event) => submit(event, job)}><label className="file-field"><span>Resume file</span><input type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={(event) => setFile(event.target.files?.[0] || null)} required /><small>PDF or DOCX, up to 5 MB. Your file is available only to you and the job's recruiter.</small></label><button className="btn btn-primary" disabled={busy}>{busy ? "Submitting…" : "Submit application"}</button></form>}</article>; })}</div>}
  </ApplicantShell>;
}
