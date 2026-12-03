const defaultApiUrl = import.meta.env.PROD ? "/api" : "http://localhost:8000";
const rawApiUrl = (import.meta.env.VITE_API_URL || defaultApiUrl).replace(/\/$/, "");
const API_BASE = rawApiUrl.startsWith("/") || rawApiUrl.startsWith("http://") || rawApiUrl.startsWith("https://")
  ? rawApiUrl
  : `https://${rawApiUrl}`;
const API_URL = API_BASE.endsWith("/api") ? API_BASE : `${API_BASE}/api`;
let csrfToken = "";

export class ApiError extends Error {
  constructor(message, status, details = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

function cookie(name) {
  const item = document.cookie.split("; ").find((value) => value.startsWith(`${name}=`));
  return item ? decodeURIComponent(item.split("=").slice(1).join("=")) : "";
}

async function ensureCsrf() {
  csrfToken = cookie("talentiq_csrf") || csrfToken;
  if (!csrfToken) {
    const response = await fetch(`${API_URL}/auth/csrf`, { credentials: "include" });
    if (!response.ok) throw new ApiError("Could not initialize a secure session.", response.status);
    const payload = await response.json();
    csrfToken = payload?.data?.csrfToken || "";
    if (!csrfToken) throw new ApiError("Could not initialize a secure session.", response.status);
  }
}

async function request(path, options = {}) {
  const method = (options.method || "GET").toUpperCase();
  if (!["GET", "HEAD", "OPTIONS"].includes(method)) await ensureCsrf();
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && options.body !== undefined) headers.set("Content-Type", "application/json");
  if (!["GET", "HEAD", "OPTIONS"].includes(method)) headers.set("X-CSRF-Token", cookie("talentiq_csrf") || csrfToken);
  const response = await fetch(`${API_URL}${path}`, { ...options, method, headers, credentials: "include" });
  if (response.status === 204) return null;
  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json") ? await response.json() : null;
  if (payload?.data?.csrfToken) csrfToken = payload.data.csrfToken;
  if (!response.ok) {
    const message = payload?.error?.message || payload?.detail || "The request could not be completed.";
    throw new ApiError(message, response.status, payload?.error?.details || []);
  }
  return payload?.data ?? payload;
}

function query(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "" && value !== "All") search.set(key, value);
  });
  const output = search.toString();
  return output ? `?${output}` : "";
}

export const api = {
  auth: {
    me: () => request("/auth/me"),
    login: (role, values) => request(`/auth/${role.toLowerCase()}/login`, { method: "POST", body: JSON.stringify(values) }),
    register: (role, values) => request(`/auth/${role.toLowerCase()}/register`, { method: "POST", body: JSON.stringify(values) }),
    logout: async () => {
      const result = await request("/auth/logout", { method: "POST" });
      csrfToken = "";
      return result;
    },
  },
  dashboard: (role) => request(`/dashboard/${role.toLowerCase()}`),
  jobs: {
    list: (filters) => request(`/jobs${query(filters)}`),
    get: (id) => request(`/jobs/${id}`),
    create: (values) => request("/jobs", { method: "POST", body: JSON.stringify(values) }),
    update: (id, values) => request(`/jobs/${id}`, { method: "PUT", body: JSON.stringify(values) }),
    status: (id, status) => request(`/jobs/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
    remove: (id) => request(`/jobs/${id}`, { method: "DELETE" }),
    applications: (id) => request(`/jobs/${id}/applications`),
    results: (id) => request(`/jobs/${id}/results`),
    apply: (id, resumeId) => request(`/jobs/${id}/apply`, { method: "POST", body: JSON.stringify({ resume_id: resumeId }) }),
  },
  applicants: {
    me: () => request("/applicants/me"),
    update: (values) => request("/applicants/me", { method: "PUT", body: JSON.stringify(values) }),
    applications: () => request("/applicants/me/applications"),
    resumes: () => request("/applicants/me/resumes"),
  },
  resumes: {
    upload: (file) => {
      const body = new FormData();
      body.append("file", file);
      return request("/resumes/upload", { method: "POST", body });
    },
    remove: (id) => request(`/resumes/${id}`, { method: "DELETE" }),
    downloadUrl: (id) => `${API_URL}/resumes/${id}`,
  },
  applications: {
    get: (id) => request(`/applications/${id}`),
    status: (id, status) => request(`/applications/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
    screen: (id) => request(`/applications/${id}/screen`, { method: "POST" }),
    result: (id) => request(`/applications/${id}/screening-result`),
  },
};
