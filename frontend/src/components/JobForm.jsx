import { useState } from "react";
import { Notice } from "./States";

const initialValues = {
  title: "", company: "", department: "", location: "", employmentType: "Full-time",
  experienceLevel: "Entry level", salaryMin: "", salaryMax: "", description: "", requiredSkills: "", status: "OPEN",
};

function toForm(job) {
  if (!job) return initialValues;
  return {
    title: job.title || "", company: job.company || "", department: job.department || "", location: job.location || "",
    employmentType: job.employmentType || "Full-time", experienceLevel: job.experienceLevel || "Entry level",
    salaryMin: job.salaryMin ?? "", salaryMax: job.salaryMax ?? "", description: job.description || "",
    requiredSkills: (job.requiredSkills || []).join(", "), status: job.status || "OPEN",
  };
}

export function JobForm({ job, submitLabel = "Create job", onSubmit, onCancel }) {
  const [values, setValues] = useState(() => toForm(job));
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  function change(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError("");
  }

  async function submit(event) {
    event.preventDefault();
    const required = ["title", "department", "location", "description", "requiredSkills"];
    if (required.some((field) => !values[field].trim())) return setError("Complete every required field.");
    if (values.description.trim().length < 20) return setError("Job description must contain at least 20 characters.");
    if (values.salaryMin && values.salaryMax && Number(values.salaryMin) > Number(values.salaryMax)) return setError("Minimum salary cannot exceed maximum salary.");
    setLoading(true);
    try {
      await onSubmit({
        title: values.title.trim(), company: values.company.trim() || null, department: values.department.trim(), location: values.location.trim(),
        employment_type: values.employmentType, experience_level: values.experienceLevel,
        salary_min: values.salaryMin === "" ? null : Number(values.salaryMin), salary_max: values.salaryMax === "" ? null : Number(values.salaryMax),
        description: values.description.trim(), required_skills: values.requiredSkills.split(",").map((skill) => skill.trim()).filter(Boolean), status: values.status,
      });
    } catch (submissionError) {
      setError(submissionError.message);
    } finally { setLoading(false); }
  }

  return (
    <form className="job-form" onSubmit={submit} noValidate>
      <section className="form-section"><div className="section-heading"><h2>Basic information</h2><p>Describe the role and where the work is based.</p></div><div className="form-grid">
        <Field label="Job title" name="title" value={values.title} onChange={change} required />
        <Field label="Company" name="company" value={values.company} onChange={change} />
        <Field label="Department" name="department" value={values.department} onChange={change} required />
        <Field label="Location" name="location" value={values.location} onChange={change} required />
        <Select label="Employment type" name="employmentType" value={values.employmentType} onChange={change} options={["Full-time", "Part-time", "Contract", "Internship"]} />
        <Select label="Experience level" name="experienceLevel" value={values.experienceLevel} onChange={change} options={["Entry level", "1–3 years", "3–5 years", "5–8 years", "8+ years"]} />
      </div></section>
      <section className="form-section"><div className="section-heading"><h2>Compensation and status</h2><p>Salary is optional. Choose whether applicants can see the role.</p></div><div className="form-grid">
        <Field label="Minimum salary" name="salaryMin" type="number" value={values.salaryMin} onChange={change} min="0" />
        <Field label="Maximum salary" name="salaryMax" type="number" value={values.salaryMax} onChange={change} min="0" />
        <Select label="Job status" name="status" value={values.status} onChange={change} options={["OPEN", "DRAFT", "CLOSED"]} />
      </div></section>
      <section className="form-section"><div className="section-heading"><h2>Role requirements</h2><p>Screening compares the resume with the skills listed here.</p></div>
        <label className="data-field"><span>Job description *</span><textarea name="description" value={values.description} onChange={change} rows="7" required /></label>
        <Field label="Required skills" name="requiredSkills" value={values.requiredSkills} onChange={change} help="Separate skills with commas." required />
      </section>
      {error && <Notice type="error">{error}</Notice>}
      <div className="form-actions">{onCancel && <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>}<button type="submit" className="btn btn-primary" disabled={loading}>{loading ? "Saving…" : submitLabel}</button></div>
    </form>
  );
}

function Field({ label, help, required, ...props }) {
  return <label className="data-field"><span>{label}{required ? " *" : ""}</span><input {...props} required={required} />{help && <small>{help}</small>}</label>;
}

function Select({ label, options, ...props }) {
  return <label className="data-field"><span>{label}</span><select {...props}>{options.map((option) => <option key={option} value={option}>{option.replaceAll("_", " ")}</option>)}</select></label>;
}
