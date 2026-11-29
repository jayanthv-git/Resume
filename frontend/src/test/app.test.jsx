import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";

const mockApi = vi.hoisted(() => ({
  auth: { me: vi.fn(), login: vi.fn(), register: vi.fn(), logout: vi.fn() },
  dashboard: vi.fn(),
  jobs: { list: vi.fn(), get: vi.fn(), create: vi.fn(), update: vi.fn(), status: vi.fn(), remove: vi.fn(), results: vi.fn(), apply: vi.fn() },
  applicants: { applications: vi.fn(), me: vi.fn(), update: vi.fn(), resumes: vi.fn() },
  resumes: { upload: vi.fn(), remove: vi.fn(), downloadUrl: vi.fn() },
  applications: { get: vi.fn(), status: vi.fn(), screen: vi.fn(), result: vi.fn() },
}));

vi.mock("../services/api", () => ({ api: mockApi }));

import { AuthProvider } from "../context/AuthContext";
import { GuestRoute, ProtectedRoute } from "../components/ProtectedRoute";
import Login from "../pages/Login";
import ApplicantLogin from "../pages/ApplicantLogin";
import Dashboard from "../pages/Dashboard";
import ApplicantJobs from "../pages/ApplicantJobs";

const recruiter = { id: "r1", fullName: "Rita Recruiter", email: "rita@example.com", role: "RECRUITER", company: "Acme" };
const applicant = { id: "a1", fullName: "Aman Applicant", email: "aman@example.com", role: "APPLICANT" };

function renderApp(initialEntry, routes) {
  return render(<MemoryRouter initialEntries={[initialEntry]}><AuthProvider><Routes>{routes}</Routes></AuthProvider></MemoryRouter>);
}

beforeEach(() => {
  vi.clearAllMocks();
  mockApi.auth.logout.mockResolvedValue({});
});

describe("authentication and protected routes", () => {
  it("redirects a logged-out recruiter route to recruiter login", async () => {
    mockApi.auth.me.mockRejectedValue(new Error("unauthorized"));
    renderApp("/dashboard", <><Route path="/dashboard" element={<ProtectedRoute role="RECRUITER"><Dashboard /></ProtectedRoute>} /><Route path="/login" element={<Login />} /></>);
    expect(await screen.findByRole("heading", { name: "Welcome back" })).toBeInTheDocument();
    expect(mockApi.dashboard).not.toHaveBeenCalled();
  });

  it("logs in and continues to the recruiter dashboard", async () => {
    mockApi.auth.me.mockRejectedValue(new Error("unauthorized"));
    mockApi.auth.login.mockResolvedValue({ user: recruiter });
    const user = userEvent.setup();
    renderApp("/login", <><Route path="/login" element={<Login />} /><Route path="/dashboard" element={<h1>Recruiter dashboard</h1>} /></>);
    await user.type(await screen.findByLabelText("Work email"), "rita@example.com");
    await user.type(screen.getByLabelText("Password"), "StrongPass123!");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("heading", { name: "Recruiter dashboard" })).toBeInTheDocument();
    expect(mockApi.auth.login).toHaveBeenCalledWith("RECRUITER", { email: "rita@example.com", password: "StrongPass123!" });
  });

  it("shows applicant login when a recruiter switches portals", async () => {
    mockApi.auth.me.mockResolvedValue({ user: recruiter });
    renderApp(
      "/applicant/login",
      <Route
        path="/applicant/login"
        element={<GuestRoute role="APPLICANT"><ApplicantLogin /></GuestRoute>}
      />,
    );
    expect(await screen.findByRole("heading", { name: "Track your applications" })).toBeInTheDocument();
  });

  it("shows recruiter login when an applicant switches portals", async () => {
    mockApi.auth.me.mockResolvedValue({ user: applicant });
    renderApp(
      "/login",
      <Route
        path="/login"
        element={<GuestRoute role="RECRUITER"><Login /></GuestRoute>}
      />,
    );
    expect(await screen.findByRole("heading", { name: "Welcome back" })).toBeInTheDocument();
  });
});

it("loads recruiter dashboard statistics from the API", async () => {
  mockApi.auth.me.mockResolvedValue({ user: recruiter });
  mockApi.dashboard.mockResolvedValue({ stats: { activeJobs: 2, resumesScreened: 7, shortlisted: 3, interviews: 1 }, recentJobs: [], recentApplications: [] });
  renderApp("/dashboard", <Route path="/dashboard" element={<ProtectedRoute role="RECRUITER"><Dashboard /></ProtectedRoute>} />);
  expect(await screen.findByText("Resumes screened")).toBeInTheDocument();
  expect(screen.getByText("7")).toBeInTheDocument();
  expect(screen.getByText("No jobs yet")).toBeInTheDocument();
});

it("uploads a resume and submits an applicant job application", async () => {
  mockApi.auth.me.mockResolvedValue({ user: applicant });
  mockApi.jobs.list.mockResolvedValue({ jobs: [{ id: "j1", title: "Frontend Developer", company: "Acme", location: "Remote", employmentType: "Full-time", experienceLevel: "1–3 years", salaryMin: 50000, salaryMax: 80000, description: "Build accessible applications for hiring teams.", requiredSkills: ["React"], status: "OPEN" }] });
  mockApi.applicants.applications.mockResolvedValue({ applications: [] });
  mockApi.resumes.upload.mockResolvedValue({ resume: { id: "resume1" } });
  mockApi.jobs.apply.mockResolvedValue({ application: { id: "application1" } });
  const user = userEvent.setup();
  renderApp("/applicant/jobs", <Route path="/applicant/jobs" element={<ProtectedRoute role="APPLICANT"><ApplicantJobs /></ProtectedRoute>} />);
  await user.click(await screen.findByRole("button", { name: "Apply for job" }));
  const file = new File(["PK fake docx"], "resume.docx", { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
  fireEvent.change(document.querySelector('input[type="file"]'), { target: { files: [file] } });
  fireEvent.submit(document.querySelector(".apply-form"));
  await waitFor(() => expect(mockApi.resumes.upload).toHaveBeenCalledWith(file));
  expect(mockApi.jobs.apply).toHaveBeenCalledWith("j1", "resume1");
});
