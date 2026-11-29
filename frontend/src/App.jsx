import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { GuestRoute, ProtectedRoute } from "./components/ProtectedRoute";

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
      <AuthProvider><Routes>
        {/* Home page */}
        <Route path="/" element={<Home />} />

        {/* Recruiter portal */}
        <Route path="/login" element={<GuestRoute role="RECRUITER"><Login /></GuestRoute>} />
        <Route path="/register" element={<GuestRoute role="RECRUITER"><Register /></GuestRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute role="RECRUITER"><Dashboard /></ProtectedRoute>} />

        {/* Recruiter job management */}
        <Route path="/jobs" element={<ProtectedRoute role="RECRUITER"><AllJobs /></ProtectedRoute>} />
        <Route path="/jobs/new" element={<ProtectedRoute role="RECRUITER"><CreateJob /></ProtectedRoute>} />
        <Route path="/jobs/:jobId" element={<ProtectedRoute role="RECRUITER"><JobDetails /></ProtectedRoute>} />
        <Route
          path="/jobs/:jobId/results"
          element={<ProtectedRoute role="RECRUITER"><ScreeningResults /></ProtectedRoute>}
        />

        {/* Candidate details for recruiters */}
        <Route
          path="/candidates/:candidateId"
          element={<ProtectedRoute role="RECRUITER"><CandidateDetails /></ProtectedRoute>}
        />

        {/* Applicant portal: authentication */}
        <Route
          path="/applicant/login"
          element={<GuestRoute role="APPLICANT"><ApplicantLogin /></GuestRoute>}
        />
        <Route
          path="/applicant/register"
          element={<GuestRoute role="APPLICANT"><ApplicantRegister /></GuestRoute>}
        />

        {/* Applicant portal: dashboard and job search */}
        <Route
          path="/applicant/dashboard"
          element={<ProtectedRoute role="APPLICANT"><ApplicantDashboard /></ProtectedRoute>}
        />
        <Route
          path="/applicant/jobs"
          element={<ProtectedRoute role="APPLICANT"><ApplicantJobs /></ProtectedRoute>}
        />

        {/* Unknown URLs */}
        <Route path="*" element={<NotFound />} />
      </Routes></AuthProvider>
    </BrowserRouter>
  );
}

export default App;
