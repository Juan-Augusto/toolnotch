"use client";

import { useTranslations } from "next-intl";
import { Award } from "lucide-react";
import type { GradeScale } from "@/lib/gpaMath";
import { getSemesterStanding } from "@/lib/gpaStanding";
import { AppBadge } from "@/components/ui";

interface Props {
  gpa: number;
  totalCredits: number;
  category: string | null;
  scale: GradeScale;
  maxGrade: number;
  locale: string;
}

export default function AppGpaSemesterResult({ gpa, totalCredits, category, scale, maxGrade, locale }: Props) {
  const t = useTranslations("gpaCalculator");
  const standing = getSemesterStanding(gpa, scale, locale);

  return (
    <div className="mt-6 pt-5 border-t border-border/80">
      <div className="p-4 sm:p-5 bg-tertiary border border-border rounded-[2px] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="block text-xs font-mono font-semibold uppercase text-label tracking-wide mb-1">
              {t("yourGpa")}
            </span>
            <div className="flex items-baseline gap-2.5 flex-wrap">
              <span className="text-3xl sm:text-4xl font-mono font-bold text-primary tracking-tight">
                {gpa.toFixed(2)}
              </span>
              {category && (
                <AppBadge bg="bg-primary/10" text="text-primary" icon={<Award className="w-3 h-3" />}>
                  {category}
                </AppBadge>
              )}
              <AppBadge bg={standing.badgeBg} text={standing.badgeText}>
                {standing.standing}
              </AppBadge>
            </div>
          </div>

          <div className="sm:text-right pt-2 sm:pt-0 border-t sm:border-t-0 border-border/50 text-xs font-mono text-label">
            <span className="block text-xs font-mono font-semibold uppercase text-label tracking-wide mb-0.5">
              {t("totalCredits")}
            </span>
            <span className="text-xl sm:text-2xl font-mono font-bold text-foreground">{totalCredits}</span>
          </div>
        </div>

        {/* Progress bar across scale */}
        <div className="space-y-1.5 pt-3 border-t border-border/60">
          <div className="flex items-center justify-between text-xs font-mono text-label">
            <span>
              {locale === "pt"
                ? "Aproveitamento na Escala"
                : locale === "es"
                  ? "Aprovechamiento en Escala"
                  : "Scale Performance"}
            </span>
            <span className="font-semibold text-foreground font-mono">
              {((gpa / maxGrade) * 100).toFixed(1)}% ({gpa.toFixed(2)} / {maxGrade})
            </span>
          </div>

          <div className="relative w-full h-3 bg-background border border-border rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300 rounded-full"
              style={{
                width: `${Math.min(100, Math.max(0, (gpa / maxGrade) * 100))}%`,
              }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-label pt-0.5">
            <span>0</span>
            <span>{scale === "us4" ? "2.0 (C)" : scale === "pt20" ? "10 (Suficiente)" : "5 (Aprobado)"}</span>
            <span>{scale === "us4" ? "3.0 (B)" : scale === "pt20" ? "14 (Bom)" : "7 (Notable)"}</span>
            <span className="font-semibold text-foreground">
              {maxGrade} {scale === "us4" ? "(A)" : scale === "pt20" ? "(Excelente)" : "(Sobresaliente)"}
            </span>
          </div>
        </div>

        <p className="text-xs font-mono text-label pt-1 leading-relaxed border-t border-border/40">
          {standing.description}
        </p>
      </div>
    </div>
  );
}
