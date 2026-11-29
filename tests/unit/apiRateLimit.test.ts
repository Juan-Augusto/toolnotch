/** @jest-environment node */
import { NextRequest } from "next/server";
import { rateLimit, resetRateLimit } from "@/lib/rateLimit";
import { GET as getCnpj } from "@/app/api/cnpj/[cnpj]/route";
import { GET as getCep } from "@/app/api/cep/[cep]/route";

const VALID_CNPJ = "11222333000181";

function req(ip = "1.2.3.4", ua = "Mozilla/5.0") {
  return new NextRequest("http://localhost/api/x", {
    headers: { "x-forwarded-for": ip, "user-agent": ua },
  });
}

const cnpjCtx = (cnpj: string) => ({ params: Promise.resolve({ cnpj }) });
const cepCtx = (cep: string) => ({ params: Promise.resolve({ cep }) });

describe("rateLimit", () => {
  beforeEach(() => resetRateLimit());

  it("allows up to limit then blocks with retryAfter", () => {
    for (let i = 0; i < 30; i++) expect(rateLimit("a", 30, 60_000, 1000).allowed).toBe(true);
    const r = rateLimit("a", 30, 60_000, 1000);
    expect(r.allowed).toBe(false);
    expect(r.retryAfter).toBeGreaterThan(0);
  });

  it("frees slots after the window", () => {
    for (let i = 0; i < 30; i++) rateLimit("a", 30, 60_000, 1000);
    expect(rateLimit("a", 30, 60_000, 61_001).allowed).toBe(true);
  });

  it("tracks keys independently", () => {
    for (let i = 0; i < 30; i++) rateLimit("a", 30, 60_000, 1000);
    expect(rateLimit("b", 30, 60_000, 1000).allowed).toBe(true);
  });
});

describe("api routes", () => {
  const fetchMock = jest.fn();
  beforeEach(() => {
    resetRateLimit();
    fetchMock.mockReset();
    fetchMock.mockResolvedValue({ ok: false, json: async () => ({}) });
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  it("cnpj: 31st request in a minute gets 429 + Retry-After", async () => {
    for (let i = 0; i < 30; i++) {
      const res = await getCnpj(req(), cnpjCtx("123"));
      expect(res.status).toBe(400);
    }
    const res = await getCnpj(req(), cnpjCtx("123"));
    expect(res.status).toBe(429);
    expect(Number(res.headers.get("Retry-After"))).toBeGreaterThan(0);
  });

  it("cep: 31st request in a minute gets 429 + Retry-After", async () => {
    for (let i = 0; i < 30; i++) await getCep(req(), cepCtx("123"));
    const res = await getCep(req(), cepCtx("123"));
    expect(res.status).toBe(429);
    expect(res.headers.get("Retry-After")).toBeTruthy();
  });

  it("other IPs unaffected by one IP's limit", async () => {
    for (let i = 0; i < 31; i++) await getCep(req("9.9.9.9"), cepCtx("123"));
    const res = await getCep(req("8.8.8.8"), cepCtx("123"));
    expect(res.status).toBe(400);
  });

  it("blocked UA gets 403 on both routes, no fetch", async () => {
    const ua = "Mozilla/5.0 (compatible; AhrefsBot/7.0)";
    expect((await getCnpj(req("1.1.1.1", ua), cnpjCtx(VALID_CNPJ))).status).toBe(403);
    expect((await getCep(req("1.1.1.1", ua), cepCtx("01001000"))).status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each(["123", "11222333000182", "00000000000000", "abc"])(
    "invalid CNPJ %s -> 400, no upstream fetch",
    async (c) => {
      const res = await getCnpj(req(), cnpjCtx(c));
      expect(res.status).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
    }
  );

  it("valid CNPJ reaches upstream", async () => {
    await getCnpj(req(), cnpjCtx(VALID_CNPJ));
    expect(fetchMock).toHaveBeenCalled();
  });
});
