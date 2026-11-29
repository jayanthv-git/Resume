import { useNavigate } from "react-router-dom";
import { RecruiterShell } from "../components/AppShell";
import { JobForm } from "../components/JobForm";
import { api } from "../services/api";

export default function CreateJob() {
  const navigate = useNavigate();
  async function submit(values) {
    const { job } = await api.jobs.create(values);
    navigate(`/jobs/${job.id}`, { replace: true, state: { message: "Job created successfully." } });
  }
  return <RecruiterShell title="Create a new job" subtitle="Add the role details used for applications and resume screening."><JobForm onSubmit={submit} submitLabel="Create job" onCancel={() => navigate("/jobs")} /></RecruiterShell>;
}
