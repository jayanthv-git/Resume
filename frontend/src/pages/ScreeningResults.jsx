import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { RecruiterShell, StatusBadge } from "../components/AppShell";
import { EmptyState, ErrorState, LoadingState, Notice } from "../components/States";
import { api } from "../services/api";

export default function ScreeningResults() {
  const { jobId } = useParams();
  const [applications, setApplications] = useState(null);
  const [filters, setFilters] = useState({ q: "", status: "All", minimum: "0", sort: "score" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");
  const load = useCallback(() => { api.jobs.results(jobId).then((data) => { setApplications(data.applications); setError(""); }).catch((err) => setError(err.message)); }, [jobId]);
  useEffect(load, [load]);
  const filtered = useMemo(() => {
    if (!applications) return [];
    const result = applications.filter((item) => {
      const score = item.screeningResult?.overallScore ?? -1;
      const text = `${item.candidate.fullName} ${(item.screeningResult?.matchingSkills || []).join(" ")}`.toLowerCase();
      return text.includes(filters.q.toLowerCase()) && score >= Number(filters.minimum) && (filters.status === "All" || item.status === filters.status);
    });
    return result.sort((a, b) => filters.sort === "name" ? a.candidate.fullName.localeCompare(b.candidate.fullName) : (b.screeningResult?.overallScore ?? -1) - (a.screeningResult?.overallScore ?? -1));
  }, [applications, filters]);
  async function screen(id) { setBusy(id); setNotice(""); try { await api.applications.screen(id); setNotice("Screening completed. The local result requires human review."); await load(); } catch (err) { setError(err.message); } finally { setBusy(""); } }
  const completed = applications?.filter((item) => item.screeningResult?.screeningStatus === "COMPLETED") || [];
  const average = completed.length ? Math.round(completed.reduce((sum, item) => sum + item.screeningResult.overallScore, 0) / completed.length) : 0;
  return <RecruiterShell title="Screening results" subtitle="Compare explainable resume matches and make the final hiring judgment yourself." action={<Link className="btn btn-secondary" to={`/jobs/${jobId}`}>Open job details</Link>}>
    {notice && <Notice>{notice}</Notice>}{error && applications && <Notice type="error">{error}</Notice>}
    {error && !applications ? <ErrorState message={error} onRetry={load} /> : !applications ? <LoadingState label="Loading screening results…" /> : <>
      <section className="metric-grid metric-grid-three"><Metric label="Applications" value={applications.length} /><Metric label="Completed screens" value={completed.length} /><Metric label="Average score" value={`${average}%`} /></section>
      <section className="data-panel"><div className="filter-bar filter-bar-four"><label><span>Search candidates</span><input type="search" value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} /></label><label><span>Application status</span><select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}><option>All</option><option>SUBMITTED</option><option>UNDER_REVIEW</option><option>SHORTLISTED</option><option>INTERVIEW</option><option>REJECTED</option></select></label><label><span>Minimum score</span><select value={filters.minimum} onChange={(e) => setFilters({ ...filters, minimum: e.target.value })}><option value="0">Any score</option><option value="50">50%+</option><option value="70">70%+</option><option value="85">85%+</option></select></label><label><span>Sort</span><select value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })}><option value="score">Highest score</option><option value="name">Candidate name</option></select></label></div>
        {applications.length === 0 ? <EmptyState title="No applications yet" message="Candidates will appear here after they apply." /> : filtered.length === 0 ? <EmptyState title="No matching candidates" message="Change the filters to see more applications." /> : <div className="candidate-grid">{filtered.map((item) => <article className="candidate-card" key={item.id}><div className="candidate-card-head"><span className="candidate-avatar">{item.candidate.fullName.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span><div><h2>{item.candidate.fullName}</h2><p>{item.job.title}</p></div><Score result={item.screeningResult} /></div><div className="candidate-meta"><StatusBadge value={item.status} /><StatusBadge value={item.screeningResult?.screeningStatus || "PENDING"} /></div>{item.screeningResult?.screeningStatus === "COMPLETED" ? <><p className="candidate-explanation">{item.screeningResult.explanation}</p><div className="skill-list">{item.screeningResult.matchingSkills.map((skill) => <span key={skill}>{skill}</span>)}</div></> : <p className="candidate-explanation">Run screening to calculate a local, explainable development score.</p>}<div className="card-actions"><Link className="btn btn-secondary" to={`/candidates/${item.id}`}>Open candidate</Link><button className="btn btn-primary" disabled={busy === item.id} onClick={() => screen(item.id)}>{busy === item.id ? "Screening…" : item.screeningResult?.screeningStatus === "COMPLETED" ? "Run screening again" : "Run screening"}</button></div></article>)}</div>}
      </section>
    </>}
  </RecruiterShell>;
}

function Metric({ label, value }) { return <article className="metric-card"><p>{label}</p><strong>{value}</strong></article>; }
function Score({ result }) { return <span className="score-circle">{result?.overallScore == null ? "—" : `${Math.round(result.overallScore)}%`}</span>; }
