import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";

// Recruiter pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import AllJobs from "./pages/AllJobs";
import CreateJob from "./pages/CreateJob";
import JobDetails from "./pages/JobDetails";
import ScreeningResults from "./pages/ScreeningResults";
import CandidateDetails from "./pages/CandidateDetails";

// Applicant pages
import ApplicantLogin from "./pages/ApplicantLogin";
import ApplicantRegister from "./pages/ApplicantRegister";
import ApplicantDashboard from "./pages/ApplicantDashboard";
import ApplicantJobs from "./pages/ApplicantJobs";

// Fallback page
import NotFound from "./pages/NotFound";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Home page */}
        <Route path="/" element={<Home />} />

        {/* Recruiter portal */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />

        {/* Recruiter job management */}
        <Route path="/jobs" element={<AllJobs />} />
        <Route path="/jobs/new" element={<CreateJob />} />
        <Route path="/jobs/:jobId" element={<JobDetails />} />
        <Route
          path="/jobs/:jobId/results"
          element={<ScreeningResults />}
        />

        {/* Candidate details for recruiters */}
        <Route
          path="/candidates/:candidateId"
          element={<CandidateDetails />}
        />

        {/* Applicant portal: authentication */}
        <Route
          path="/applicant/login"
          element={<ApplicantLogin />}
        />
        <Route
          path="/applicant/register"
          element={<ApplicantRegister />}
        />

        {/* Applicant portal: dashboard and job search */}
        <Route
          path="/applicant/dashboard"
          element={<ApplicantDashboard />}
        />
        <Route
          path="/applicant/jobs"
          element={<ApplicantJobs />}
        />

        {/* Unknown URLs */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;