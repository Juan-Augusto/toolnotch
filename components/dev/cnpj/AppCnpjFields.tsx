"use client";

import React from "react";
import { Users } from "lucide-react";
import type { CompanyDetailsWithQsa } from "@/lib/dev/cnpj";
import { isFilled } from "@/lib/dev/cnpjView";
import AppCnpjFieldCard from "./AppCnpjFieldCard";

interface AppCnpjFieldsProps {
  company: CompanyDetailsWithQsa;
  isGenerating: boolean;
  copiedKey: string | null;
  onCopy: (text: string, key: string) => void;
}

export default function AppCnpjFields({ company, isGenerating, copiedKey, onCopy }: AppCnpjFieldsProps) {
  const common = { copiedKey, onCopy, loading: isGenerating };
  const e = company.endereco;
  const cnaeOk = isFilled(company.cnaePrincipal.codigo);
  const addrOk = isFilled(e?.logradouro);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
      <AppCnpjFieldCard {...common} label="CNPJ:" copyText={company.cnpj} copyKey="cnpj" skeletonClass="w-32">
        {company.cnpj || "--"}
      </AppCnpjFieldCard>

      <AppCnpjFieldCard
        {...common}
        label="Razão Social:"
        copyText={company.razaoSocial}
        copyKey="razao"
        skeletonClass="w-48"
        cardClass="sm:col-span-2"
        valueClass="truncate"
      >
        {company.razaoSocial || "--"}
      </AppCnpjFieldCard>

      <AppCnpjFieldCard
        {...common}
        label="Nome Fantasia:"
        copyText={company.nomeFantasia}
        copyKey="fantasia"
        skeletonClass="w-28"
        valueClass="truncate"
      >
        {company.nomeFantasia || "--"}
      </AppCnpjFieldCard>

      <AppCnpjFieldCard
        {...common}
        label="Situação Cadastral:"
        copyText={company.situacaoCadastral}
        copyKey="situacao"
        skeletonClass="w-20"
        valueClass="flex items-center gap-1.5"
      >
        {company.situacaoCadastral !== "-" && company.situacaoCadastral !== "--" ? (
          <>
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
            <span>{company.situacaoCadastral}</span>
          </>
        ) : (
          <span>--</span>
        )}
      </AppCnpjFieldCard>

      <AppCnpjFieldCard
        {...common}
        label="Data de Abertura:"
        copyText={company.dataAbertura}
        copyKey="data"
        skeletonClass="w-24"
      >
        {company.dataAbertura || "--"}
      </AppCnpjFieldCard>

      <AppCnpjFieldCard
        {...common}
        label="Natureza Jurídica:"
        copyText={company.naturezaJuridica}
        copyKey="natureza"
        skeletonClass="w-44"
        cardClass="sm:col-span-2"
        valueClass="truncate"
      >
        {company.naturezaJuridica || "--"}
      </AppCnpjFieldCard>

      <AppCnpjFieldCard
        {...common}
        label="Capital Social:"
        copyText={company.capitalSocial}
        copyKey="capital"
        skeletonClass="w-24"
      >
        {company.capitalSocial || "--"}
      </AppCnpjFieldCard>

      <AppCnpjFieldCard
        {...common}
        label="CNAE Principal:"
        copyText={cnaeOk ? `${company.cnaePrincipal.codigo} - ${company.cnaePrincipal.descricao}` : ""}
        copyKey="cnae"
        skeletonClass="w-56"
        cardClass="sm:col-span-2"
        valueClass="truncate"
      >
        {cnaeOk ? `${company.cnaePrincipal.codigo} • ${company.cnaePrincipal.descricao}` : "--"}
      </AppCnpjFieldCard>

      <AppCnpjFieldCard {...common} label="Regime Tributário:" skeletonClass="w-24">
        {company.regimeTributario || "--"}
      </AppCnpjFieldCard>

      <AppCnpjFieldCard
        {...common}
        label="Telefone:"
        copyText={company.telefone}
        copyKey="fone"
        skeletonClass="w-24"
      >
        {company.telefone || "--"}
      </AppCnpjFieldCard>

      <AppCnpjFieldCard
        {...common}
        label="E-mail:"
        copyText={company.email}
        copyKey="email"
        skeletonClass="w-32"
        valueClass="truncate"
      >
        {company.email || "--"}
      </AppCnpjFieldCard>

      <AppCnpjFieldCard
        {...common}
        label="Endereço / Localização:"
        copyText={
          addrOk ? `${e.logradouro}, ${e.numero} - ${e.bairro}, ${e.cidade}/${e.uf} - CEP: ${e.cep}` : ""
        }
        copyKey="endereco"
        skeletonClass="w-40"
        valueClass="truncate"
      >
        {e?.logradouro !== "-" && e?.logradouro !== "--" ? `${e.logradouro}, ${e.numero} • ${e.cidade}/${e.uf}` : "--"}
      </AppCnpjFieldCard>

      {company.qsa && company.qsa.length > 0 && (
        <div className="p-3.5 bg-background border border-border rounded-[2px] space-y-1 sm:col-span-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase font-mono text-foreground flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-primary" />
              Quadro de Sócios e Administradores (QSA):
            </span>
          </div>
          <div className="font-normal text-xs text-foreground font-mono flex flex-wrap gap-2 pt-1">
            {company.qsa.map((s, idx) => (
              <span key={idx} className="px-2 py-1 bg-tertiary border border-border/70 rounded-[2px]">
                <strong>{s.nome}</strong> ({s.qualificacao})
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
