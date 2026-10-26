import { useState } from "react";
import { Link } from "react-router-dom";
import "../App.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter both your email and password.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    setError(
      "The login form is ready. Real authentication will be connected with the team backend."
    );
  }

  return (
    <main className="auth-page">
      <Link to="/" className="auth-brand">
        <span className="brand-mark">T</span>
        <span>TalentIQ</span>
      </Link>

      <section className="auth-card">
        <div className="auth-heading">
          <p className="auth-eyebrow">RECRUITER PORTAL</p>
          <h1>Welcome back</h1>
          <p>Sign in to continue managing your hiring process.</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-field">
            <label htmlFor="login-email">Work email</label>
            <input
              id="login-email"
              type="email"
              placeholder="you@company.com"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>

          <label className="password-toggle">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(event) => setShowPassword(event.target.checked)}
            />
            Show password
          </label>

          {error && (
            <p className="auth-message" role="status">
              {error}
            </p>
          )}

          <button type="submit" className="btn btn-primary auth-submit">
            Sign in
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/register">Create an account</Link>
        </p>
      </section>

      <p className="auth-footer">
        Smart hiring starts with better insights.
      </p>
    </main>
  );
}

export default Login;