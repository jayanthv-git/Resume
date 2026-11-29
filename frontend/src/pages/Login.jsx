import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Notice } from "../components/States";
import "../App.css";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError(""); setLoading(true);
    try {
      await login("RECRUITER", values);
      navigate(location.state?.from || "/dashboard", { replace: true });
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  }

  return <AuthPage portal="Recruiter portal" title="Welcome back" subtitle="Sign in to manage jobs, applications, and screening results.">
    <form onSubmit={submit} className="auth-form">
      <AuthField id="login-email" label="Work email" type="email" autoComplete="email" value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} />
      <AuthField id="login-password" label="Password" type={showPassword ? "text" : "password"} autoComplete="current-password" value={values.password} onChange={(event) => setValues({ ...values, password: event.target.value })} />
      <label className="password-toggle"><input type="checkbox" checked={showPassword} onChange={(event) => setShowPassword(event.target.checked)} />Show password</label>
      {error && <Notice type="error">{error}</Notice>}
      <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>{loading ? "Signing in…" : "Sign in"}</button>
    </form>
    <p className="auth-switch">Need an account? <Link to="/register">Create a recruiter account</Link></p>
    <p className="auth-portal-link">Applying for a job? <Link to="/applicant/login">Open applicant sign in</Link></p>
  </AuthPage>;
}

export function AuthPage({ portal, title, subtitle, children }) {
  return <main className="auth-page"><Link to="/" className="auth-brand"><span className="brand-mark">T</span><span>TalentIQ</span></Link><section className="auth-card"><div className="auth-heading"><p className="auth-eyebrow">{portal}</p><h1>{title}</h1><p>{subtitle}</p></div>{children}</section><p className="auth-footer">Resume screening with human review.</p></main>;
}

export function AuthField({ id, label, ...props }) {
  return <div className="form-field"><label htmlFor={id}>{label}</label><input id={id} required {...props} /></div>;
}
