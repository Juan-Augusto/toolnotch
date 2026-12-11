export interface UfInfo {
  nome: string;
  regiao: string;
  ddd: string;
}

export const UF_TO_NAME: Record<string, UfInfo> = {
  SP: { nome: "São Paulo", regiao: "Sudeste", ddd: "11" },
  RJ: { nome: "Rio de Janeiro", regiao: "Sudeste", ddd: "21" },
  MG: { nome: "Minas Gerais", regiao: "Sudeste", ddd: "31" },
  ES: { nome: "Espírito Santo", regiao: "Sudeste", ddd: "27" },
  PR: { nome: "Paraná", regiao: "Sul", ddd: "41" },
  RS: { nome: "Rio Grande do Sul", regiao: "Sul", ddd: "51" },
  SC: { nome: "Santa Catarina", regiao: "Sul", ddd: "48" },
  BA: { nome: "Bahia", regiao: "Nordeste", ddd: "71" },
  PE: { nome: "Pernambuco", regiao: "Nordeste", ddd: "81" },
  CE: { nome: "Ceará", regiao: "Nordeste", ddd: "85" },
  RN: { nome: "Rio Grande do Norte", regiao: "Nordeste", ddd: "84" },
  PB: { nome: "Paraíba", regiao: "Nordeste", ddd: "83" },
  AL: { nome: "Alagoas", regiao: "Nordeste", ddd: "82" },
  SE: { nome: "Sergipe", regiao: "Nordeste", ddd: "79" },
  MA: { nome: "Maranhão", regiao: "Nordeste", ddd: "98" },
  PI: { nome: "Piauí", regiao: "Nordeste", ddd: "86" },
  DF: { nome: "Distrito Federal", regiao: "Centro-Oeste", ddd: "61" },
  GO: { nome: "Goiás", regiao: "Centro-Oeste", ddd: "62" },
  MT: { nome: "Mato Grosso", regiao: "Centro-Oeste", ddd: "65" },
  MS: { nome: "Mato Grosso do Sul", regiao: "Centro-Oeste", ddd: "67" },
  AM: { nome: "Amazonas", regiao: "Norte", ddd: "92" },
  PA: { nome: "Pará", regiao: "Norte", ddd: "91" },
  RO: { nome: "Rondônia", regiao: "Norte", ddd: "69" },
  AC: { nome: "Acre", regiao: "Norte", ddd: "68" },
  AP: { nome: "Amapá", regiao: "Norte", ddd: "96" },
  RR: { nome: "Roraima", regiao: "Norte", ddd: "95" },
  TO: { nome: "Tocantins", regiao: "Norte", ddd: "63" },
};
