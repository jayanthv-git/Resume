import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { RecruiterShell, StatusBadge } from "../components/AppShell";
import { ErrorState, LoadingState, Notice } from "../components/States";
import { api } from "../services/api";
import { formatDate, label } from "../utils/format";

const statuses = ["SUBMITTED", "UNDER_REVIEW", "SHORTLISTED", "INTERVIEW", "REJECTED", "HIRED"];

export default function CandidateDetails() {
  const { candidateId } = useParams();
  const [application, setApplication] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => { api.applications.get(candidateId).then((data) => { setApplication(data.application); setError(""); }).catch((err) => setError(err.message)); }, [candidateId]);
  useEffect(load, [load]);
  async function updateStatus(event) { setBusy(true); setNotice(""); try { const data = await api.applications.status(candidateId, event.target.value); setApplication(data.application); setNotice("Application status updated."); } catch (err) { setError(err.message); } finally { setBusy(false); } }
  async function screen() { setBusy(true); try { await api.applications.screen(candidateId); setNotice("Screening completed. Review the explanation before making a decision."); await load(); } catch (err) { setError(err.message); } finally { setBusy(false); } }
  const result = application?.screeningResult;
  return <RecruiterShell title={application?.candidate.fullName || "Candidate details"} subtitle={application ? `${application.job.title} · Applied ${formatDate(application.appliedAt)}` : "Loading candidate information."} action={application && <Link className="btn btn-secondary" to={`/jobs/${application.job.id}/results`}>Back to results</Link>}>
    {notice && <Notice>{notice}</Notice>}{error && application && <Notice type="error">{error}</Notice>}
    {error && !application ? <ErrorState message={error} onRetry={load} /> : !application ? <LoadingState label="Loading candidate details…" /> : <>
      <section className="candidate-hero data-panel"><div className="candidate-identity"><span className="candidate-avatar large">{application.candidate.fullName.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span><div><h2>{application.candidate.fullName}</h2><a href={`mailto:${application.candidate.email}`}>{application.candidate.email}</a>{application.candidate.location && <p>{application.candidate.location}</p>}</div></div><label className="status-select"><span>Application status</span><select value={application.status} disabled={busy} onChange={updateStatus}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label></section>
      <section className="metric-grid"><Metric label="Overall match" value={result?.overallScore == null ? "—" : `${Math.round(result.overallScore)}%`} /><Metric label="Skills" value={result?.skillsScore == null ? "—" : `${Math.round(result.skillsScore)}%`} /><Metric label="Experience" value={result?.experienceScore == null ? "—" : `${Math.round(result.experienceScore)}%`} /><Metric label="Education" value={result?.educationScore == null ? "—" : `${Math.round(result.educationScore)}%`} /></section>
      <div className="content-grid"><section className="data-panel wide-panel"><div className="panel-title"><div><h2>Screening explanation</h2><p>Provider: {result?.provider ? label(result.provider) : "Not screened"}</p></div><StatusBadge value={result?.screeningStatus || "PENDING"} /></div>{result?.screeningStatus === "COMPLETED" ? <><p className="long-copy">{result.explanation}</p><div className="skills-columns"><div><h3>Matching skills</h3><div className="skill-list">{result.matchingSkills.length ? result.matchingSkills.map((skill) => <span key={skill}>{skill}</span>) : <p>None detected.</p>}</div></div><div><h3>Missing skills</h3><div className="skill-list missing-skills">{result.missingSkills.length ? result.missingSkills.map((skill) => <span key={skill}>{skill}</span>) : <p>None detected.</p>}</div></div></div></> : <p className="panel-empty">No completed screening result is available for this application.</p>}<button className="btn btn-primary" onClick={screen} disabled={busy}>{busy ? "Screening…" : result?.screeningStatus === "COMPLETED" ? "Run screening again" : "Run screening"}</button></section><aside className="data-panel action-panel"><h2>Resume</h2><dl className="stacked-details"><div><dt>Filename</dt><dd>{application.resume.originalFilename}</dd></div><div><dt>File size</dt><dd>{Math.ceil(application.resume.fileSize / 1024)} KB</dd></div><div><dt>Uploaded</dt><dd>{formatDate(application.resume.createdAt)}</dd></div></dl><a className="btn btn-secondary" href={api.resumes.downloadUrl(application.resume.id)} target="_blank" rel="noreferrer">Open resume</a><p>Resume access is authorized by the server and is not public.</p></aside></div>
    </>}
  </RecruiterShell>;
}

function Metric({ label: text, value }) { return <article className="metric-card"><p>{text}</p><strong>{value}</strong></article>; }
