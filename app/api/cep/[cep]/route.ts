import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/apiAuth";
import { guardApiRequest } from "@/lib/rateLimit";
import { fetchJson, UPSTREAM_CACHE_HEADERS } from "@/lib/fetchWithFallback";
import { UF_TO_NAME } from "@/lib/ufData";

const TIMEOUT_MS = 4000;

/* eslint-disable @typescript-eslint/no-explicit-any */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ cep: string }> }
) {
  // Bot block + per-IP burst guard (lib/rateLimit), then daily key-aware quota (lib/apiAuth).
  const blocked = guardApiRequest(request);
  if (blocked) return blocked;
  const limited = enforceRateLimit(request);
  if (limited) return limited;

  const { cep } = await params;
  const cleanCep = (cep || "").replace(/\D/g, "");

  if (cleanCep.length !== 8) {
    return NextResponse.json(
      { error: "CEP deve conter exatamente 8 dígitos numéricos." },
      { status: 400 }
    );
  }

  const formattedCep = cleanCep.replace(/^(\d{5})(\d{3})$/, "$1-$2");

  // 1. Try BrasilAPI (v2)
  const brasil = await fetchJson<any>(
    `https://brasilapi.com.br/api/cep/v2/${cleanCep}`,
    { timeoutMs: TIMEOUT_MS }
  );
  if (brasil) {
    const uf = (brasil.state || "").toUpperCase();
    const ufInfo = UF_TO_NAME[uf] || { nome: uf, regiao: "Brasil", ddd: "" };
    return NextResponse.json(
      {
        cep: formattedCep,
        cepUnformatted: cleanCep,
        logradouro: brasil.street || "",
        bairro: brasil.neighborhood || "",
        cidade: brasil.city || "",
        uf,
        estadoNome: ufInfo.nome,
        regiao: ufInfo.regiao,
        ddd: ufInfo.ddd,
        source: "brasilapi",
        coordinates: brasil.location?.coordinates || null,
      },
      { headers: UPSTREAM_CACHE_HEADERS }
    );
  }

  // 2. Fallback: ViaCEP
  const via = await fetchJson<any>(`https://viacep.com.br/ws/${cleanCep}/json/`, {
    timeoutMs: TIMEOUT_MS,
  });
  if (via && !via.erro) {
    const uf = (via.uf || "").toUpperCase();
    const ufInfo = UF_TO_NAME[uf] || {
      nome: via.estado || uf,
      regiao: via.regiao || "Brasil",
      ddd: via.ddd || "",
    };
    return NextResponse.json(
      {
        cep: formattedCep,
        cepUnformatted: cleanCep,
        logradouro: via.logradouro || "",
        bairro: via.bairro || "",
        cidade: via.localidade || "",
        uf,
        estadoNome: ufInfo.nome,
        regiao: via.regiao || ufInfo.regiao,
        ddd: via.ddd || ufInfo.ddd,
        source: "viacep",
      },
      { headers: UPSTREAM_CACHE_HEADERS }
    );
  }

  return NextResponse.json(
    { error: "CEP não encontrado nas bases oficiais dos Correios." },
    { status: 404 }
  );
}
