import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ApplicantShell, StatusBadge } from "../components/AppShell";
import { EmptyState, ErrorState, LoadingState } from "../components/States";
import { api } from "../services/api";
import { formatDate } from "../utils/format";

export default function ApplicantDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const load = useCallback(() => { api.dashboard("APPLICANT").then((value) => { setData(value); setError(""); }).catch((err) => setError(err.message)); }, []);
  useEffect(load, [load]);
  return <ApplicantShell title="Your application dashboard" subtitle="Track submitted applications and recruiter updates." action={<Link className="btn btn-primary" to="/applicant/jobs">Browse jobs</Link>}>
    {error ? <ErrorState message={error} onRetry={load} /> : !data ? <LoadingState label="Loading your applications…" /> : <>
      <section className="metric-grid metric-grid-three"><Metric label="Applications" value={data.stats.applications} /><Metric label="Shortlisted" value={data.stats.shortlisted} /><Metric label="Under review" value={data.stats.underReview} /></section>
      <section className="data-panel"><div className="panel-title"><div><h2>Applications</h2><p>Recruiter decisions remain subject to human review.</p></div></div>
        {data.applications.length === 0 ? <EmptyState title="No applications yet" message="Browse open roles and submit a PDF or DOCX resume." action={<Link className="btn btn-primary" to="/applicant/jobs">Browse jobs</Link>} /> : <div className="responsive-table"><table><thead><tr><th>Position</th><th>Company</th><th>Applied</th><th>Status</th></tr></thead><tbody>{data.applications.map((item) => <tr key={item.id}><td><strong>{item.job.title}</strong><small>{item.job.location}</small></td><td>{item.job.company}</td><td>{formatDate(item.appliedAt)}</td><td><StatusBadge value={item.status} /></td></tr>)}</tbody></table></div>}
      </section>
    </>}
  </ApplicantShell>;
}

function Metric({ label, value }) { return <article className="metric-card"><p>{label}</p><strong>{value}</strong></article>; }
