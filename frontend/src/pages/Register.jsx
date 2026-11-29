import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Notice } from "../components/States";
import { useAuth } from "../context/AuthContext";
import { AuthField, AuthPage } from "./Login";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ fullName: "", email: "", company: "", password: "", confirmPassword: "" });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const change = (name) => (event) => { setValues({ ...values, [name]: event.target.value }); setError(""); };

  async function submit(event) {
    event.preventDefault();
    if (values.password.length < 8) return setError("Password must contain at least 8 characters.");
    if (values.password !== values.confirmPassword) return setError("Passwords do not match.");
    setLoading(true);
    try {
      await register("RECRUITER", { full_name: values.fullName.trim(), email: values.email.trim(), company: values.company.trim() || null, password: values.password, confirm_password: values.confirmPassword });
      navigate("/dashboard", { replace: true });
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  }

  return <AuthPage portal="Recruiter portal" title="Create your account" subtitle="Set up a workspace for jobs and candidate review.">
    <form onSubmit={submit} className="auth-form">
      <AuthField id="register-name" label="Full name" autoComplete="name" value={values.fullName} onChange={change("fullName")} />
      <AuthField id="register-email" label="Work email" type="email" autoComplete="email" value={values.email} onChange={change("email")} />
      <AuthField id="register-company" label="Company" autoComplete="organization" value={values.company} onChange={change("company")} />
      <AuthField id="register-password" label="Password" type={show ? "text" : "password"} minLength="8" autoComplete="new-password" value={values.password} onChange={change("password")} />
      <AuthField id="register-confirm" label="Confirm password" type={show ? "text" : "password"} minLength="8" autoComplete="new-password" value={values.confirmPassword} onChange={change("confirmPassword")} />
      <label className="password-toggle"><input type="checkbox" checked={show} onChange={(event) => setShow(event.target.checked)} />Show passwords</label>
      {error && <Notice type="error">{error}</Notice>}
      <button className="btn btn-primary auth-submit" disabled={loading}>{loading ? "Creating account…" : "Create account"}</button>
    </form>
    <p className="auth-switch">Already registered? <Link to="/login">Sign in</Link></p>
  </AuthPage>;
}
