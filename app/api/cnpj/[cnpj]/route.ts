import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/apiAuth";
import { formatCnpj, unformatCnpj, validateCnpj } from "@/lib/dev/cnpj";
import { guardApiRequest } from "@/lib/rateLimit";
import { fetchJson, UPSTREAM_CACHE_HEADERS } from "@/lib/fetchWithFallback";

const TIMEOUT_MS = 6000;

/* eslint-disable @typescript-eslint/no-explicit-any */
function buildCompanyDetails(data: any, cleanCnpj: string, inscricaoEstadual: string) {
  let formattedDate = data.data_inicio_atividade || "-";
  if (/^\d{4}-\d{2}-\d{2}$/.test(formattedDate)) {
    const [y, m, d] = formattedDate.split("-");
    formattedDate = `${d}/${m}/${y}`;
  }

  const capitalNumber = Number(data.capital_social || 0);
  const capitalSocial = `R$ ${capitalNumber.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

  let telefone = "-";
  if (data.ddd_telefone_1) {
    const ddd = data.ddd_telefone_1.slice(0, 2);
    const rest = data.ddd_telefone_1.slice(2);
    telefone = `(${ddd}) ${rest.length === 9 ? rest.replace(/(\d{5})(\d{4})/, "$1-$2") : rest.replace(/(\d{4})(\d{4})/, "$1-$2")}`;
  }

  let regimeTributario = "Demais (Lucro Presumido / Real)";
  if (data.opcao_pelo_simples) {
    regimeTributario = data.opcao_pelo_mei ? "Simples Nacional (MEI)" : "Simples Nacional";
  }

  const logradouroFull = [data.descricao_tipo_de_logradouro, data.logradouro]
    .filter(Boolean)
    .join(" ");

  return {
    cnpj: formatCnpj(cleanCnpj),
    cnpjUnformatted: cleanCnpj,
    razaoSocial: data.razao_social || "-",
    nomeFantasia: data.nome_fantasia || data.razao_social || "-",
    inscricaoEstadual,
    dataAbertura: formattedDate,
    situacaoCadastral: data.descricao_situacao_cadastral || "ATIVA",
    naturezaJuridica: data.natureza_juridica
      ? `${data.codigo_natureza_juridica || ""} - ${data.natureza_juridica}`
      : "-",
    regimeTributario,
    capitalSocial,
    cnaePrincipal: {
      codigo: String(data.cnae_fiscal || "-"),
      descricao: data.cnae_fiscal_descricao || "-",
    },
    telefone: telefone || "-",
    email: data.email ? String(data.email).toLowerCase() : "-",
    endereco: {
      logradouro: logradouroFull || "-",
      numero: data.numero || "-",
      complemento: data.complemento || "-",
      bairro: data.bairro || "-",
      cidade: data.municipio || "-",
      uf: data.uf || "-",
      cep: data.cep ? data.cep.replace(/^(\d{5})(\d{3})$/, "$1-$2") : "-",
    },
    qsa: Array.isArray(data.qsa)
      ? data.qsa.map((s: { nome_socio?: string; qualificacao_socio?: string }) => ({
          nome: s.nome_socio || "-",
          qualificacao: s.qualificacao_socio || "-",
        }))
      : [],
  };
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ cnpj: string }> }
) {
  // Bot block + per-IP burst guard (lib/rateLimit), then daily key-aware quota (lib/apiAuth).
  const blocked = guardApiRequest(request);
  if (blocked) return blocked;
  const limited = enforceRateLimit(request);
  if (limited) return limited;

  const { cnpj } = await params;
  const cleanCnpj = unformatCnpj(cnpj);

  if (cleanCnpj.length !== 14) {
    return NextResponse.json(
      { error: "CNPJ deve conter exatamente 14 dígitos." },
      { status: 400 }
    );
  }

  const validation = validateCnpj(cleanCnpj);
  if (!validation.isValid) {
    return NextResponse.json(
      { error: validation.message || "Dígitos verificadores do CNPJ inválidos." },
      { status: 400 }
    );
  }

  // 1. Try BrasilAPI
  const brasil = await fetchJson<any>(
    `https://brasilapi.com.br/api/cnpj/v1/${cleanCnpj}`,
    { timeoutMs: TIMEOUT_MS }
  );
  if (brasil) {
    const ie =
      brasil.inscricoes_estaduais && brasil.inscricoes_estaduais.length > 0
        ? brasil.inscricoes_estaduais[0].inscricao_estadual
        : "-";
    return NextResponse.json(buildCompanyDetails(brasil, cleanCnpj, ie), {
      headers: UPSTREAM_CACHE_HEADERS,
    });
  }

  // 2. Fallback to MinhaReceita (no state registration data)
  const receita = await fetchJson<any>(`https://minhareceita.org/${cleanCnpj}`, {
    timeoutMs: TIMEOUT_MS,
  });
  if (receita) {
    return NextResponse.json(buildCompanyDetails(receita, cleanCnpj, "-"), {
      headers: UPSTREAM_CACHE_HEADERS,
    });
  }

  return NextResponse.json(
    { error: "CNPJ não encontrado nas bases de dados da Receita Federal." },
    { status: 404 }
  );
}
