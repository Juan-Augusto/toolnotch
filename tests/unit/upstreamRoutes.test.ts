/**
 * @jest-environment node
 */
import { NextRequest } from "next/server";
import { GET as getCep } from "@/app/api/cep/[cep]/route";
import { GET as getCnpj } from "@/app/api/cnpj/[cnpj]/route";
import { fetchJson, UPSTREAM_CACHE_CONTROL } from "@/lib/fetchWithFallback";
import { UF_TO_NAME } from "@/lib/ufData";

const CACHE = "public, s-maxage=86400, stale-while-revalidate=43200";
const fetchMock = jest.fn();

function ok(body: unknown) {
  return { ok: true, json: async () => body };
}
const notOk = { ok: false, json: async () => ({}) };

beforeEach(() => {
  fetchMock.mockReset();
  global.fetch = fetchMock as unknown as typeof fetch;
});

const req = () => new NextRequest("http://localhost/x");

describe("ufData", () => {
  it("has 27 UFs", () => {
    expect(Object.keys(UF_TO_NAME)).toHaveLength(27);
  });
});

describe("fetchJson", () => {
  it("returns null on non-ok and on throw, clears timeout on throw", async () => {
    const spy = jest.spyOn(global, "clearTimeout");
    fetchMock.mockResolvedValueOnce(notOk);
    expect(await fetchJson("u", { timeoutMs: 10 })).toBeNull();
    fetchMock.mockRejectedValueOnce(new Error("boom"));
    spy.mockClear();
    expect(await fetchJson("u", { timeoutMs: 10 })).toBeNull();
    expect(spy).toHaveBeenCalledTimes(1);
    spy.mockRestore();
  });

  it("sends shared headers and parses json", async () => {
    fetchMock.mockResolvedValueOnce(ok({ a: 1 }));
    expect(await fetchJson("u", { timeoutMs: 10 })).toEqual({ a: 1 });
    expect(fetchMock.mock.calls[0][1].headers["User-Agent"]).toBe(
      "ToolNotch/2.0 (https://toolnotch.com)"
    );
    expect(UPSTREAM_CACHE_CONTROL).toBe(CACHE);
  });
});

describe("CEP route", () => {
  const call = () =>
    getCep(req(), { params: Promise.resolve({ cep: "01310-100" }) });

  it("primary success", async () => {
    fetchMock.mockResolvedValueOnce(
      ok({ state: "sp", street: "Av Paulista", neighborhood: "Bela Vista", city: "São Paulo" })
    );
    const res = await call();
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe(CACHE);
    expect(await res.json()).toEqual({
      cep: "01310-100",
      cepUnformatted: "01310100",
      logradouro: "Av Paulista",
      bairro: "Bela Vista",
      cidade: "São Paulo",
      uf: "SP",
      estadoNome: "São Paulo",
      regiao: "Sudeste",
      ddd: "11",
      source: "brasilapi",
      coordinates: null,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("primary fails -> fallback", async () => {
    fetchMock.mockRejectedValueOnce(new Error("down"));
    fetchMock.mockResolvedValueOnce(
      ok({ uf: "RJ", logradouro: "Rua A", bairro: "B", localidade: "Rio", ddd: "21" })
    );
    const res = await call();
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe(CACHE);
    const body = await res.json();
    expect(body.source).toBe("viacep");
    expect(body.estadoNome).toBe("Rio de Janeiro");
    expect(body.cidade).toBe("Rio");
  });

  it("both fail -> 404", async () => {
    fetchMock.mockResolvedValueOnce(notOk);
    fetchMock.mockResolvedValueOnce(ok({ erro: true }));
    const res = await call();
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({
      error: "CEP não encontrado nas bases oficiais dos Correios.",
    });
  });

  it("invalid cep -> 400 without fetch", async () => {
    const res = await getCep(req(), { params: Promise.resolve({ cep: "123" }) });
    expect(res.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("CNPJ route", () => {
  const CNPJ = "11222333000181";
  const call = () => getCnpj(req(), { params: Promise.resolve({ cnpj: CNPJ }) });
  const upstream = {
    razao_social: "ACME LTDA",
    data_inicio_atividade: "2020-01-31",
    capital_social: 1000,
    ddd_telefone_1: "11987654321",
    opcao_pelo_simples: true,
    email: "A@B.COM",
    inscricoes_estaduais: [{ inscricao_estadual: "123" }],
    uf: "SP",
  };

  it("primary success", async () => {
    fetchMock.mockResolvedValueOnce(ok(upstream));
    const res = await call();
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe(CACHE);
    const body = await res.json();
    expect(body.razaoSocial).toBe("ACME LTDA");
    expect(body.inscricaoEstadual).toBe("123");
    expect(body.dataAbertura).toBe("31/01/2020");
    expect(body.telefone).toBe("(11) 98765-4321");
    expect(body.regimeTributario).toBe("Simples Nacional");
    expect(body.email).toBe("a@b.com");
  });

  it("primary fails -> fallback (IE is '-')", async () => {
    fetchMock.mockResolvedValueOnce(notOk);
    fetchMock.mockResolvedValueOnce(ok(upstream));
    const res = await call();
    expect(res.status).toBe(200);
    expect((await res.json()).inscricaoEstadual).toBe("-");
    expect(fetchMock.mock.calls[1][0]).toBe(`https://minhareceita.org/${CNPJ}`);
  });

  it("both fail -> 404", async () => {
    fetchMock.mockRejectedValueOnce(new Error("x"));
    fetchMock.mockResolvedValueOnce(notOk);
    const res = await call();
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({
      error: "CNPJ não encontrado nas bases de dados da Receita Federal.",
    });
  });
});
