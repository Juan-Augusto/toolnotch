"use client";

import React from "react";
import { Copy, Check } from "lucide-react";
import type { CompanyDetailsWithQsa } from "@/lib/dev/cnpj";

interface AppCnpjBulkListProps {
  isGenerating: boolean;
  quantity: number;
  bulkCnpjOnly: string[];
  bulkList: CompanyDetailsWithQsa[];
  company: CompanyDetailsWithQsa;
  copiedKey: string | null;
  copyLabel: string;
  onCopy: (text: string, key: string) => void;
}

function CopyIcon({ active }: { active: boolean }) {
  return active ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />;
}

export default function AppCnpjBulkList({
  isGenerating,
  quantity,
  bulkCnpjOnly,
  bulkList,
  company,
  copiedKey,
  copyLabel,
  onCopy,
}: AppCnpjBulkListProps) {
  const btnClass =
    "p-1.5 hover:bg-background rounded text-label hover:text-primary transition-colors shrink-0";
  const rowClass =
    "p-3 bg-tertiary border border-border/70 rounded-[2px] flex items-center justify-between gap-3";

  return (
    <div className="space-y-2.5 max-h-96 overflow-y-auto p-3 bg-background border border-border rounded-[2px]">
      {isGenerating ? (
        Array.from({ length: Math.min(quantity, 5) }).map((_, idx) => (
          <div key={`skeleton-${idx}`} className={`${rowClass} animate-pulse`}>
            <div className="space-y-2 w-full">
              <div className="h-4 bg-border/60 rounded-[2px] w-3/4" />
              <div className="h-3 bg-border/40 rounded-[2px] w-1/3" />
            </div>
          </div>
        ))
      ) : bulkCnpjOnly.length > 0 ? (
        bulkCnpjOnly.map((cnpjStr, i) => (
          <div key={i} className={rowClass}>
            <div className="font-mono text-sm font-semibold select-all text-foreground">{cnpjStr}</div>
            <button
              onClick={() => onCopy(cnpjStr, `bulk-cnpj-${i}`)}
              className={btnClass}
              title={copyLabel}
            >
              <CopyIcon active={copiedKey === `bulk-cnpj-${i}`} />
            </button>
          </div>
        ))
      ) : (
        (bulkList.length > 0 ? bulkList : [company]).map((item, i) => (
          <div key={i} className={rowClass}>
            <div className="space-y-0.5 min-w-0">
              <div className="font-mono text-sm font-semibold select-all text-foreground truncate">
                {item.cnpj} {item.razaoSocial !== "-" ? `• ${item.razaoSocial}` : ""}
              </div>
              <div className="text-xs font-mono text-label">
                {item.nomeFantasia !== "-" ? item.nomeFantasia : item.situacaoCadastral} • {item.endereco.cidade}/
                {item.endereco.uf}
              </div>
            </div>
            <button
              onClick={() => onCopy(`${item.cnpj} - ${item.razaoSocial}`, `bulk-c-${i}`)}
              className={btnClass}
              title={copyLabel}
            >
              <CopyIcon active={copiedKey === `bulk-c-${i}`} />
            </button>
          </div>
        ))
      )}
    </div>
  );
}
