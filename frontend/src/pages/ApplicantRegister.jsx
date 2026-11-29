import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Notice } from "../components/States";
import { useAuth } from "../context/AuthContext";
import { AuthField, AuthPage } from "./Login";

export default function ApplicantRegister() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ fullName: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const change = (name) => (event) => { setValues({ ...values, [name]: event.target.value }); setError(""); };
  async function submit(event) {
    event.preventDefault();
    if (values.password.length < 8) return setError("Password must contain at least 8 characters.");
    if (values.password !== values.confirmPassword) return setError("Passwords do not match.");
    setLoading(true);
    try { await register("APPLICANT", { full_name: values.fullName.trim(), email: values.email.trim(), password: values.password, confirm_password: values.confirmPassword }); navigate("/applicant/dashboard", { replace: true }); }
    catch (err) { setError(err.message); } finally { setLoading(false); }
  }
  return <AuthPage portal="Applicant portal" title="Create your account" subtitle="Apply to open roles and keep every application in one place.">
    <form onSubmit={submit} className="auth-form">
      <AuthField id="applicant-name" label="Full name" autoComplete="name" value={values.fullName} onChange={change("fullName")} />
      <AuthField id="applicant-register-email" label="Email address" type="email" autoComplete="email" value={values.email} onChange={change("email")} />
      <AuthField id="applicant-register-password" label="Password" type="password" minLength="8" autoComplete="new-password" value={values.password} onChange={change("password")} />
      <AuthField id="applicant-register-confirm" label="Confirm password" type="password" minLength="8" autoComplete="new-password" value={values.confirmPassword} onChange={change("confirmPassword")} />
      {error && <Notice type="error">{error}</Notice>}
      <button className="btn btn-primary auth-submit" disabled={loading}>{loading ? "Creating account…" : "Create account"}</button>
    </form>
    <p className="auth-switch">Already registered? <Link to="/applicant/login">Sign in</Link></p>
  </AuthPage>;
}
