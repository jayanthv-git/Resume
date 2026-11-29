import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Brand() {
  return <Link to="/" className="app-brand"><span className="brand-mark">T</span><span>TalentIQ</span></Link>;
}

function LogoutButton() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  async function handleLogout() {
    await logout();
    navigate("/", { replace: true });
  }
  return <button type="button" className="nav-logout" onClick={handleLogout}>Sign out</button>;
}

export function RecruiterShell({ title, subtitle, action, children }) {
  const { user } = useAuth();
  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <Brand />
        <p className="app-nav-label">Workspace</p>
        <nav className="app-nav" aria-label="Recruiter navigation">
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/jobs">All jobs</NavLink>
          <NavLink to="/jobs/new">Create a job</NavLink>
        </nav>
        <div className="app-profile"><span className="profile-avatar">{user?.fullName?.charAt(0) || "R"}</span><div><strong>{user?.fullName}</strong><small>{user?.company || "Recruiter"}</small></div></div>
        <LogoutButton />
      </aside>
      <main className="app-main" id="main-content">
        <header className="app-page-header"><div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>{action}</header>
        {children}
      </main>
    </div>
  );
}

export function ApplicantShell({ title, subtitle, action, children }) {
  const { user } = useAuth();
  return (
    <div className="applicant-page">
      <header className="applicant-header">
        <Brand />
        <nav aria-label="Applicant navigation"><NavLink to="/applicant/dashboard">Dashboard</NavLink><NavLink to="/applicant/jobs">Browse jobs</NavLink></nav>
        <div className="applicant-user"><span>{user?.fullName}</span><LogoutButton /></div>
      </header>
      <main className="applicant-main" id="main-content">
        <header className="app-page-header"><div><p className="auth-eyebrow">Applicant portal</p><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>{action}</header>
        {children}
      </main>
    </div>
  );
}

export function StatusBadge({ value }) {
  const normalized = String(value || "pending").toLowerCase().replaceAll("_", "-");
  return <span className={`status-badge status-${normalized}`}>{String(value || "Pending").replaceAll("_", " ")}</span>;
}
