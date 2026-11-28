"use client";

import React from "react";
import { Search, Loader2 } from "lucide-react";
import AppButton from "@/components/ui/AppButton";
import { SAMPLE_REAL_COMPANIES, formatCnpjInput } from "@/lib/dev/cnpjView";

interface AppCnpjSearchBarProps {
  isPt: boolean;
  isEs: boolean;
  query: string;
  onQueryChange: (value: string) => void;
  onSearch: (target?: string) => void;
  busy: boolean;
  searching: boolean;
  searchBtn: string;
  placeholder: string;
}

export default function AppCnpjSearchBar({
  isPt,
  isEs,
  query,
  onQueryChange,
  onSearch,
  busy,
  searching,
  searchBtn,
  placeholder,
}: AppCnpjSearchBarProps) {
  return (
    <div className="pb-5 border-b border-border/70 space-y-3">
      <label className="block text-xs font-semibold uppercase font-mono text-foreground">
        {isPt ? "Buscar por CNPJ Específico:" : isEs ? "Consultar por CNPJ:" : "Lookup Specific CNPJ:"}
      </label>
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div className="relative flex-1">
          <input
            type="text"
            value={query}
            onChange={(e) => onQueryChange(formatCnpjInput(e.target.value))}
            onKeyDown={(e) => {
              if (e.key === "Enter") onSearch();
            }}
            maxLength={18}
            placeholder={placeholder}
            className="w-full bg-background border border-border rounded-[2px] px-3.5 py-2 text-xs sm:text-sm font-mono text-foreground focus:outline-none focus:border-primary placeholder:text-muted"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-foreground text-xs font-mono p-1"
            >
              ✕
            </button>
          )}
        </div>

        <AppButton
          color="primary"
          onClick={() => onSearch()}
          disabled={busy || searching || !query.trim()}
          className="gap-2 text-xs sm:text-sm font-semibold font-mono uppercase !py-2 !px-4 shrink-0"
        >
          {searching || busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          <span>{searchBtn}</span>
        </AppButton>
      </div>

      {/* Quick Sample CNPJs */}
      <div className="flex flex-wrap items-center gap-2 pt-0.5">
        <span className="text-xs font-mono text-label uppercase font-semibold mr-1">
          {isPt ? "Exemplos:" : "Samples:"}
        </span>
        {SAMPLE_REAL_COMPANIES.map((item) => (
          <AppButton
            key={item.cnpj}
            color="tertiary"
            small
            className="!bg-background text-xs font-mono !font-medium !normal-case !py-1 !px-2.5"
            onClick={() => {
              onQueryChange(item.cnpj);
              onSearch(item.cnpj);
            }}
          >
            {item.name}
          </AppButton>
        ))}
      </div>
    </div>
  );
}
