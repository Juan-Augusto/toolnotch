"use client";

import React, { useState } from "react";
import { Check, ShieldCheck, AlertTriangle } from "lucide-react";
import { AppCard } from "@/components/ui";
import { validateCnpj } from "@/lib/dev/cnpj";

interface AppCnpjValidatorProps {
  title: string;
  placeholder: string;
  validLabel: string;
  invalidLabel: string;
}

export default function AppCnpjValidator({ title, placeholder, validLabel, invalidLabel }: AppCnpjValidatorProps) {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<{ isValid: boolean; message?: string } | null>(null);

  const handleValidate = (val: string) => {
    setInput(val);
    setResult(val.trim() ? validateCnpj(val) : null);
  };

  return (
    <AppCard border cornerAccents className="p-5 sm:p-7 bg-tertiary space-y-4">
      <div className="flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 text-primary" />
        <h2 className="text-xs font-semibold uppercase font-mono text-foreground">{title}</h2>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <input
          type="text"
          value={input}
          onChange={(e) => handleValidate(e.target.value)}
          maxLength={18}
          placeholder={placeholder}
          className="flex-1 bg-background border border-border rounded-[2px] px-3.5 py-2 text-xs sm:text-sm font-mono text-foreground focus:outline-none focus:border-primary placeholder:text-muted"
        />

        <div className="flex items-center gap-2 shrink-0">
          {result && (
            <div
              className={`px-3 py-1.5 rounded-[2px] font-mono text-xs uppercase font-semibold flex items-center gap-1.5 border ${
                result.isValid
                  ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30"
                  : "bg-red-500/10 text-red-500 border-red-500/30"
              }`}
            >
              {result.isValid ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>{validLabel}</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>{result.message || invalidLabel}</span>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </AppCard>
  );
}
