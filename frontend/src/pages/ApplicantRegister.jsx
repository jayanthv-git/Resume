import { Link } from "react-router-dom";

function ApplicantRegister() {
  function handleSubmit(event) {
    event.preventDefault();

    alert(
      "Your registration form is working as a demo. Account creation will be connected to the backend later."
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
          maxWidth: "460px",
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
          Create your applicant account
        </h1>

        <p style={{ color: "#64748b", marginBottom: "28px" }}>
          Join TalentIQ and start exploring job opportunities.
        </p>

        <form onSubmit={handleSubmit}>
          <label
            htmlFor="fullName"
            style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}
          >
            Full name
          </label>

          <input
            id="fullName"
            type="text"
            placeholder="Your full name"
            required
            style={{
              width: "100%",
              padding: "12px",
              marginBottom: "18px",
              border: "1px solid #cbd5e1",
              borderRadius: "8px",
            }}
          />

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
              marginBottom: "18px",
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
            placeholder="Create a password"
            minLength={8}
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
            Create Account
          </button>
        </form>

        <p style={{ textAlign: "center", color: "#64748b", marginTop: "24px" }}>
          Already registered?{" "}
          <Link
            to="/applicant/login"
            style={{ color: "#2563eb", fontWeight: "600" }}
          >
            Sign in
          </Link>
        </p>

        <p style={{ textAlign: "center", fontSize: "12px", color: "#94a3b8" }}>
          Demo page — account creation is not connected to the backend yet.
        </p>
      </section>
    </main>
  );
}

export default ApplicantRegister;