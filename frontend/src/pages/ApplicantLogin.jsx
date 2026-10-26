import { Link, useNavigate } from "react-router-dom";

function ApplicantLogin() {
  const navigate = useNavigate();

  function handleSubmit(event) {
    event.preventDefault();

    alert(
      "Applicant login is currently a demo. Real authentication will be connected to the backend later."
    );
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        background: "#f4f7fb",
        fontFamily: "Inter, system-ui, sans-serif",
      }}
    >
      <section
        style={{
          width: "100%",
          maxWidth: "440px",
          padding: "36px",
          borderRadius: "18px",
          background: "#ffffff",
          boxShadow: "0 12px 40px rgba(20, 33, 61, 0.08)",
        }}
      >
        <Link
          to="/"
          style={{
            color: "#2563eb",
            textDecoration: "none",
            fontWeight: "700",
          }}
        >
          ← Back to TalentIQ
        </Link>

        <h1 style={{ marginTop: "28px", marginBottom: "8px" }}>
          Welcome back!
        </h1>

        <p style={{ color: "#64748b", marginBottom: "28px" }}>
          Sign in to find jobs and track your applications.
        </p>

        <form onSubmit={handleSubmit}>
          <label
            htmlFor="email"
            style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}
          >
            Email address
          </label>

          <input
            id="email"
            type="email"
            placeholder="you@example.com"
            required
            style={{
              width: "100%",
              padding: "12px",
              marginBottom: "20px",
              border: "1px solid #cbd5e1",
              borderRadius: "8px",
            }}
          />

          <label
            htmlFor="password"
            style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}
          >
            Password
          </label>

          <input
            id="password"
            type="password"
            placeholder="Enter your password"
            required
            style={{
              width: "100%",
              padding: "12px",
              marginBottom: "24px",
              border: "1px solid #cbd5e1",
              borderRadius: "8px",
            }}
          />

          <button
            type="submit"
            style={{
              width: "100%",
              padding: "13px",
              border: "none",
              borderRadius: "8px",
              background: "#2563eb",
              color: "#ffffff",
              fontWeight: "700",
              fontSize: "16px",
            }}
          >
            Sign In
          </button>
        </form>

        <p style={{ textAlign: "center", color: "#64748b", marginTop: "24px" }}>
          Don't have an account?{" "}
          <Link
            to="/applicant/register"
            style={{ color: "#2563eb", fontWeight: "600" }}
          >
            Create an account
          </Link>
        </p>

        <p style={{ textAlign: "center", fontSize: "12px", color: "#94a3b8" }}>
          Demo page — backend authentication is not connected yet.
        </p>
      </section>
    </main>
  );
}

export default ApplicantLogin;