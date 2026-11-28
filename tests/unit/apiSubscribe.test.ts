/**
 * @jest-environment node
 */
import { NextRequest } from "next/server";
import { POST } from "@/app/api/subscribe/route";
import { resetRateLimit } from "@/lib/newsletter";

function makeRequest(body: unknown, ip = "1.2.3.4") {
  return new NextRequest("https://toolnotch.com/api/subscribe", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });
}

describe("POST /api/subscribe", () => {
  const originalEnv = process.env.NEWSLETTER_API_KEY;
  let fetchMock: jest.Mock;

  beforeEach(() => {
    process.env.NEWSLETTER_API_KEY = "test-key";
    resetRateLimit();
    fetchMock = jest.fn().mockResolvedValue({ ok: true, status: 201 });
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  afterEach(() => {
    if (originalEnv === undefined) delete process.env.NEWSLETTER_API_KEY;
    else process.env.NEWSLETTER_API_KEY = originalEnv;
  });

  it("returns 503 when NEWSLETTER_API_KEY is unset", async () => {
    delete process.env.NEWSLETTER_API_KEY;
    const res = await POST(makeRequest({ email: "a@b.co" }));
    expect(res.status).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("subscribes a valid email and returns success", async () => {
    const res = await POST(makeRequest({ email: "reader@example.com", source: "blog:x" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.buttondown.com/v1/subscribers");
    expect(init.headers.Authorization).toBe("Token test-key");
    expect(JSON.parse(init.body)).toEqual({
      email_address: "reader@example.com",
      tags: ["blog:x"],
    });
  });

  it("treats an already-subscribed (409) provider response as success", async () => {
    fetchMock.mockResolvedValueOnce({ ok: false, status: 409 });
    const res = await POST(makeRequest({ email: "reader@example.com" }));
    expect(res.status).toBe(200);
  });

  it("returns 400 for an invalid email and does not call the provider", async () => {
    const res = await POST(makeRequest({ email: "not-an-email" }));
    expect(res.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns 400 for a missing email", async () => {
    const res = await POST(makeRequest({}));
    expect(res.status).toBe(400);
  });

  it("returns 400 when the honeypot field is filled", async () => {
    const res = await POST(
      makeRequest({ email: "bot@example.com", website: "http://spam.test" }),
    );
    expect(res.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns 400 for a malformed JSON body", async () => {
    const req = new NextRequest("https://toolnotch.com/api/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{not json",
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("rate limits repeated submissions from the same IP", async () => {
    for (let i = 0; i < 5; i++) {
      const res = await POST(makeRequest({ email: `u${i}@example.com` }, "9.9.9.9"));
      expect(res.status).toBe(200);
    }
    const blocked = await POST(makeRequest({ email: "u6@example.com" }, "9.9.9.9"));
    expect(blocked.status).toBe(429);

    const other = await POST(makeRequest({ email: "other@example.com" }, "8.8.8.8"));
    expect(other.status).toBe(200);
  });

  it("returns 502 when the provider fails", async () => {
    fetchMock.mockResolvedValueOnce({ ok: false, status: 500 });
    const res = await POST(makeRequest({ email: "reader@example.com" }));
    expect(res.status).toBe(502);
  });
});
