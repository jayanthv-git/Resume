import { beforeEach, describe, expect, it, vi } from "vitest";


function jsonResponse(payload, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: new Headers({ "content-type": "application/json" }),
    json: vi.fn().mockResolvedValue(payload),
  };
}


describe("API CSRF handling", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.restoreAllMocks();
  });

  it("uses response tokens when the API cookie belongs to another origin", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(jsonResponse({ data: { csrfToken: "initial-token" } }))
      .mockResolvedValueOnce(jsonResponse({ data: { user: { id: "user-1" }, csrfToken: "session-token" } }))
      .mockResolvedValueOnce(jsonResponse({ data: { job: { id: "job-1" } } }, 201));
    vi.stubGlobal("fetch", fetchMock);

    const { api } = await import("../services/api");
    await api.auth.login("RECRUITER", { email: "person@example.com", password: "StrongPass123!" });
    await api.jobs.create({ title: "Frontend Developer" });

    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[1][1].headers.get("X-CSRF-Token")).toBe("initial-token");
    expect(fetchMock.mock.calls[2][1].headers.get("X-CSRF-Token")).toBe("session-token");
  });
});
