import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { RecruiterShell, StatusBadge } from "../components/AppShell";
import { EmptyState, ErrorState, LoadingState } from "../components/States";
import { api } from "../services/api";
import { formatDate } from "../utils/format";

export default function AllJobs() {
  const [filters, setFilters] = useState({ q: "", status: "All" });
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const load = useCallback(() => { setError(""); api.jobs.list(filters).then(setData).catch((err) => setError(err.message)); }, [filters]);
  useEffect(() => { const timer = setTimeout(load, 200); return () => clearTimeout(timer); }, [load]);
  const totals = useMemo(() => ({ jobs: data?.pagination.total || 0, open: data?.jobs.filter((job) => job.status === "OPEN").length || 0, applications: data?.jobs.reduce((sum, job) => sum + job.applicationCount, 0) || 0 }), [data]);
  return <RecruiterShell title="All jobs" subtitle="Search roles, review application volume, and manage job status." action={<Link className="btn btn-primary" to="/jobs/new">Create a job</Link>}>
    <section className="metric-grid metric-grid-three"><Metric label="Total jobs" value={totals.jobs} /><Metric label="Open jobs" value={totals.open} /><Metric label="Applications" value={totals.applications} /></section>
    <section className="data-panel"><div className="filter-bar"><label><span>Search jobs</span><input type="search" value={filters.q} onChange={(event) => setFilters({ ...filters, q: event.target.value })} placeholder="Title, department, company, or location" /></label><label><span>Status</span><select value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })}><option>All</option><option value="OPEN">Open</option><option value="DRAFT">Draft</option><option value="CLOSED">Closed</option></select></label></div>
      {error ? <ErrorState message={error} onRetry={load} /> : !data ? <LoadingState label="Loading jobs…" /> : data.jobs.length === 0 ? <EmptyState title="No matching jobs" message={filters.q || filters.status !== "All" ? "Clear the filters or try another search." : "Create your first role to start the hiring workflow."} action={!filters.q && filters.status === "All" ? <Link className="btn btn-primary" to="/jobs/new">Create a job</Link> : undefined} /> : <div className="responsive-table"><table><thead><tr><th>Position</th><th>Status</th><th>Applications</th><th>Screened</th><th>Created</th><th><span className="sr-only">Open</span></th></tr></thead><tbody>{data.jobs.map((job) => <tr key={job.id}><td><strong>{job.title}</strong><small>{job.department} · {job.location}</small></td><td><StatusBadge value={job.status} /></td><td>{job.applicationCount}</td><td>{job.screenedCount}</td><td>{formatDate(job.createdAt)}</td><td><Link className="table-link" to={`/jobs/${job.id}`}>Open job</Link></td></tr>)}</tbody></table></div>}
    </section>
  </RecruiterShell>;
}

function Metric({ label, value }) { return <article className="metric-card"><p>{label}</p><strong>{value}</strong></article>; }
