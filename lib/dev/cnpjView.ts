import { unformatCnpj, type CompanyDetailsWithQsa } from "@/lib/dev/cnpj";

export const DEFAULT_INITIAL_COMPANY: CompanyDetailsWithQsa = {
  cnpj: "18.236.120/0001-58",
  cnpjUnformatted: "18236120000158",
  razaoSocial: "NU PAGAMENTOS S.A. - INSTITUICAO DE PAGAMENTO",
  nomeFantasia: "NUBANK",
  inscricaoEstadual: "-",
  dataAbertura: "06/05/2013",
  situacaoCadastral: "ATIVA",
  naturezaJuridica: "205-4 - Sociedade Anônima Fechada",
  regimeTributario: "Demais (Lucro Presumido / Real)",
  capitalSocial: "R$ 4.566.216.597,00",
  cnaePrincipal: {
    codigo: "6462-0/00",
    descricao: "Holdings de instituições não-financeiras",
  },
  telefone: "(11) 3631-9300",
  email: "toc@nubank.com.br",
  endereco: {
    logradouro: "Rua Capote Valente",
    numero: "39",
    complemento: "-",
    bairro: "Pinheiros",
    cidade: "São Paulo",
    uf: "SP",
    cep: "05409-000",
  },
  qsa: [
    { nome: "David Velez Osorno", qualificacao: "Diretor Presidente" },
    { nome: "Cristina Junqueira", qualificacao: "Diretor" },
  ],
};

export const SAMPLE_REAL_COMPANIES = [
  { name: "Nubank", cnpj: "18.236.120/0001-58" },
  { name: "Petrobras", cnpj: "33.000.167/0001-01" },
  { name: "Banco do Brasil", cnpj: "00.000.000/0001-91" },
  { name: "Google Brasil", cnpj: "06.990.590/0001-23" },
  { name: "Magazine Luiza", cnpj: "47.960.950/0001-21" },
  { name: "O Boticário", cnpj: "76.483.817/0001-20" },
  { name: "WEG Equipamentos", cnpj: "84.429.695/0001-11" },
  { name: "Localiza", cnpj: "17.262.213/0001-94" },
  { name: "Banco Inter", cnpj: "17.155.730/0001-64" },
  { name: "Suzano", cnpj: "15.144.017/0001-90" },
];

export function formatCnpjInput(val: string): string {
  const digits = val.replace(/\D/g, "").slice(0, 14);
  if (digits.length <= 2) return digits;
  if (digits.length <= 5) return `${digits.slice(0, 2)}.${digits.slice(2)}`;
  if (digits.length <= 8) return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5)}`;
  if (digits.length <= 12) return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8)}`;
  return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(12)}`;
}

/** Company with all fields "--" (CNPJ-only generation or lookup not found). */
export function buildPlaceholderCompany(
  cnpj: string,
  opts: { withComplemento?: boolean } = {}
): CompanyDetailsWithQsa {
  return {
    cnpj,
    cnpjUnformatted: unformatCnpj(cnpj),
    razaoSocial: "--",
    nomeFantasia: "--",
    inscricaoEstadual: "--",
    dataAbertura: "--",
    situacaoCadastral: "--",
    naturezaJuridica: "--",
    regimeTributario: "--",
    capitalSocial: "--",
    cnaePrincipal: { codigo: "--", descricao: "--" },
    telefone: "--",
    email: "--",
    endereco: {
      logradouro: "--",
      numero: "--",
      ...(opts.withComplemento ? { complemento: "--" } : {}),
      bairro: "--",
      cidade: "--",
      uf: "--",
      cep: "--",
    },
    qsa: [],
  };
}

export function companyToText(data: CompanyDetailsWithQsa): string {
  const parts = [
    `CNPJ: ${data.cnpj}`,
    data.razaoSocial !== "-" ? `RAZÃO SOCIAL: ${data.razaoSocial}` : null,
    data.nomeFantasia !== "-" ? `NOME FANTASIA: ${data.nomeFantasia}` : null,
    data.situacaoCadastral !== "-" ? `SITUAÇÃO: ${data.situacaoCadastral}` : null,
    data.dataAbertura !== "-" ? `DATA ABERTURA: ${data.dataAbertura}` : null,
    data.naturezaJuridica !== "-" ? `NATUREZA JURÍDICA: ${data.naturezaJuridica}` : null,
    data.regimeTributario !== "-" ? `REGIME: ${data.regimeTributario}` : null,
    data.capitalSocial !== "-" ? `CAPITAL SOCIAL: ${data.capitalSocial}` : null,
    data.cnaePrincipal.codigo !== "-" ? `CNAE: ${data.cnaePrincipal.codigo} - ${data.cnaePrincipal.descricao}` : null,
    data.telefone !== "-" ? `TELEFONE: ${data.telefone}` : null,
    data.email !== "-" ? `EMAIL: ${data.email}` : null,
    data.endereco.logradouro !== "-" ? `ENDEREÇO: ${data.endereco.logradouro}, ${data.endereco.numero} - ${data.endereco.bairro}, ${data.endereco.cidade}/${data.endereco.uf} - CEP: ${data.endereco.cep}` : null,
  ].filter(Boolean);
  return parts.join("\n");
}

export function getCnpjLabels(locale: string, quantity: number) {
  const isPt = locale === "pt";
  const isEs = locale === "es";
  const pick = (pt: string, es: string, en: string) => (isPt ? pt : isEs ? es : en);
  return {
    generateBtn: pick("Gerar Novo CNPJ", "Generar Nuevo CNPJ", "Generate New CNPJ"),
    generateBulkBtn: pick(`Gerar ${quantity} CNPJs`, `Generar ${quantity} CNPJs`, `Generate ${quantity} CNPJs`),
    ufLabel: pick("Estado / UF:", "Estado / UF:", "State / UF:"),
    quantityLabel: pick("Quantidade:", "Cantidad:", "Quantity:"),
    formatLabel: pick(
      "Formatar com pontuação (XX.XXX.XXX/0001-XX)",
      "Formatear con puntuación",
      "Format with dots & slash"
    ),
    companyDataLabel: pick(
      "Incluir dados completos da empresa",
      "Incluir datos completos de la empresa",
      "Include full company data"
    ),
    copied: pick("Copiado!", "¡Copiado!", "Copied!"),
    copy: pick("Copiar", "Copiar", "Copy"),
    copyFull: pick("Copiar Texto", "Copiar Texto", "Copy Text"),
    copyJson: pick("Copiar JSON", "Copiar JSON", "Copy JSON"),
    copyAll: pick("Copiar Todos", "Copiar Todos", "Copy All"),
    searchBtn: pick("Consultar CNPJ", "Buscar", "Lookup CNPJ"),
    searchPlaceholder: pick(
      "Digite o CNPJ (ex: 18.236.120/0001-58)...",
      "Ingrese el CNPJ...",
      "Type CNPJ (e.g. 18.236.120/0001-58)..."
    ),
    validateTitle: pick(
      "Validador de CNPJ em Tempo Real",
      "Validador de CNPJ en Tiempo Real",
      "Real-time CNPJ Validator"
    ),
    validatePlaceholder: pick(
      "Digite ou cole um CNPJ para validar...",
      "Escribe o pega un CNPJ para validar...",
      "Type or paste a CNPJ to validate..."
    ),
    valid: pick(
      "CNPJ VÁLIDO (Dígitos verificadores corretos)",
      "CNPJ VÁLIDO (Dígitos correctos)",
      "VALID CNPJ (Correct check digits)"
    ),
    invalid: pick("CNPJ INVÁLIDO", "CNPJ INVÁLIDO", "INVALID CNPJ"),
  };
}

export const isFilled = (v?: string | null): boolean => !!v && v !== "-" && v !== "--";
