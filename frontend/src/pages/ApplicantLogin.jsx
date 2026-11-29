import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Notice } from "../components/States";
import { useAuth } from "../context/AuthContext";
import { AuthField, AuthPage } from "./Login";

export default function ApplicantLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(event) {
    event.preventDefault(); setLoading(true); setError("");
    try { await login("APPLICANT", values); navigate(location.state?.from || "/applicant/dashboard", { replace: true }); }
    catch (err) { setError(err.message); } finally { setLoading(false); }
  }
  return <AuthPage portal="Applicant portal" title="Track your applications" subtitle="Sign in to browse open jobs and see your application status.">
    <form onSubmit={submit} className="auth-form">
      <AuthField id="applicant-email" label="Email address" type="email" autoComplete="email" value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} />
      <AuthField id="applicant-password" label="Password" type="password" autoComplete="current-password" value={values.password} onChange={(event) => setValues({ ...values, password: event.target.value })} />
      {error && <Notice type="error">{error}</Notice>}
      <button className="btn btn-primary auth-submit" disabled={loading}>{loading ? "Signing in…" : "Sign in"}</button>
    </form>
    <p className="auth-switch">New to TalentIQ? <Link to="/applicant/register">Create an applicant account</Link></p>
    <p className="auth-portal-link">Hiring candidates? <Link to="/login">Open recruiter sign in</Link></p>
  </AuthPage>;
}
