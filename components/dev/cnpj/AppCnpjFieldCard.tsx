"use client";

import React from "react";
import { Copy, Check } from "lucide-react";
import { isFilled } from "@/lib/dev/cnpjView";

interface AppCnpjFieldCardProps {
  label: React.ReactNode;
  /** When filled (and copyKey set), shows a copy button that copies this text. */
  copyText?: string;
  copyKey?: string;
  copiedKey: string | null;
  onCopy: (text: string, key: string) => void;
  loading: boolean;
  skeletonClass: string;
  cardClass?: string;
  valueClass?: string;
  children: React.ReactNode;
}

export default function AppCnpjFieldCard({
  label,
  copyText,
  copyKey,
  copiedKey,
  onCopy,
  loading,
  skeletonClass,
  cardClass = "",
  valueClass = "",
  children,
}: AppCnpjFieldCardProps) {
  return (
    <div className={`p-3.5 bg-background border border-border rounded-[2px] space-y-1 ${cardClass}`.trim()}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase font-mono text-foreground">{label}</span>
        {copyKey && isFilled(copyText) && (
          <button
            onClick={() => onCopy(copyText as string, copyKey)}
            disabled={loading}
            className="text-label hover:text-primary p-0.5"
          >
            {copiedKey === copyKey ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
          </button>
        )}
      </div>
      <div className={`font-normal text-sm text-foreground select-all font-mono ${valueClass}`.trim()}>
        {loading ? (
          <div className={`h-5 ${skeletonClass} bg-border/60 rounded-[2px] animate-pulse my-0.5`} />
        ) : (
          children
        )}
      </div>
    </div>
  );
}
