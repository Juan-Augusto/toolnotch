"use client";

import { useTranslations } from "next-intl";
import { GraduationCap, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { AppBadge } from "@/components/ui";

interface Props {
  cGpa: number;
  cCred: number;
  nGpa: number;
  nCred: number;
  cumulativeGpa: number;
  cumulativeCategory: string | null;
  delta: number;
  maxGrade: number;
  locale: string;
}

export default function AppGpaCumulativeResult({
  cGpa,
  cCred,
  nGpa,
  nCred,
  cumulativeGpa,
  cumulativeCategory,
  delta,
  maxGrade,
  locale,
}: Props) {
  const t = useTranslations("gpaCalculator");

  return (
    <div className="pt-2 border-t border-border/80">
      <div className="p-4 sm:p-5 bg-tertiary border border-border rounded-[2px] space-y-4">
        {/* Comparativo Visual Lado a Lado: 3 cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3 bg-background border border-border rounded-[2px] space-y-1">
            <span className="block text-[11px] font-mono font-semibold uppercase text-label tracking-wider">
              {locale === "pt" ? "GPA Anterior" : locale === "es" ? "GPA Anterior" : "Previous GPA"}
            </span>
            <div className="text-xl sm:text-2xl font-mono font-bold text-foreground">{cGpa.toFixed(2)}</div>
            <span className="block text-xs font-mono text-label">
              {cCred} {locale === "en" ? "credits / weight" : "créditos / peso"}
            </span>
          </div>

          <div className="p-3 bg-background border border-border rounded-[2px] space-y-1">
            <span className="block text-[11px] font-mono font-semibold uppercase text-label tracking-wider">
              {locale === "pt" ? "Novo Semestre" : locale === "es" ? "Nuevo Semestre" : "New Semester"}
            </span>
            <div className="text-xl sm:text-2xl font-mono font-bold text-foreground">{nGpa.toFixed(2)}</div>
            <span className="block text-xs font-mono text-label">
              {nCred} {locale === "en" ? "credits / weight" : "créditos / peso"}
            </span>
          </div>

          <div className="p-3 bg-primary/5 border border-primary/40 rounded-[2px] space-y-1">
            <span className="block text-[11px] font-mono font-semibold uppercase text-primary tracking-wider">
              {t("newCumulativeGpa")}
            </span>
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-2xl sm:text-3xl font-mono font-bold text-primary">
                {cumulativeGpa.toFixed(2)}
              </span>
              {cumulativeCategory && (
                <AppBadge bg="bg-primary/10" text="text-primary" icon={<GraduationCap className="w-3 h-3" />}>
                  {cumulativeCategory}
                </AppBadge>
              )}
            </div>
            <span className="block text-xs font-mono text-label">
              {cCred + nCred}{" "}
              {locale === "pt"
                ? "créditos / peso totais"
                : locale === "es"
                  ? "créditos / peso totales"
                  : "total credits / weight"}
            </span>
          </div>
        </div>

        {/* Variação / Delta e Impacto */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-border/60">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-mono text-label uppercase font-semibold">
              {locale === "pt"
                ? "Impacto na Média:"
                : locale === "es"
                  ? "Impacto en Promedio:"
                  : "Cumulative Impact:"}
            </span>
            {delta > 0.001 ? (
              <AppBadge
                bg="bg-emerald-500/10"
                text="text-emerald-600 dark:text-emerald-400"
                icon={<TrendingUp className="w-3.5 h-3.5" />}
              >
                +{delta.toFixed(2)} pts {cGpa > 0 ? `(+${((delta / cGpa) * 100).toFixed(1)}%)` : ""}
              </AppBadge>
            ) : delta < -0.001 ? (
              <AppBadge
                bg="bg-amber-500/10"
                text="text-amber-600 dark:text-amber-400"
                icon={<TrendingDown className="w-3.5 h-3.5" />}
              >
                {delta.toFixed(2)} pts {cGpa > 0 ? `(${((delta / cGpa) * 100).toFixed(1)}%)` : ""}
              </AppBadge>
            ) : (
              <AppBadge bg="bg-tertiary" text="text-foreground" icon={<Minus className="w-3.5 h-3.5" />}>
                0.00 pts ({locale === "pt" ? "Estável" : locale === "es" ? "Estable" : "Stable"})
              </AppBadge>
            )}
          </div>

          <span className="text-xs font-mono text-label">
            {delta > 0.001
              ? locale === "pt"
                ? "O novo semestre elevou sua média acumulada."
                : locale === "es"
                  ? "¡El nuevo semestre aumentó tu promedio acumulado!"
                  : "The new semester increased your cumulative GPA!"
              : delta < -0.001
                ? locale === "pt"
                  ? "O novo semestre reduziu sua média acumulada."
                  : locale === "es"
                    ? "El nuevo semestre redujo tu promedio acumulado."
                    : "The new semester reduced your cumulative GPA."
                : locale === "pt"
                  ? "Sua média acumulada permaneceu estável."
                  : locale === "es"
                    ? "Tu promedio acumulado se mantuvo en el mismo nivel."
                    : "Your cumulative GPA remained unchanged."}
          </span>
        </div>

        {/* Progress bar across scale */}
        <div className="space-y-1.5 pt-2 border-t border-border/60">
          <div className="flex items-center justify-between text-xs font-mono text-label">
            <span>
              {locale === "pt"
                ? "Aproveitamento Acumulado"
                : locale === "es"
                  ? "Aprovechamiento Acumulado"
                  : "Cumulative Standing"}
              : {((cumulativeGpa / maxGrade) * 100).toFixed(1)}%
            </span>
            <span className="font-semibold text-foreground font-mono">
              {cumulativeGpa.toFixed(2)} / {maxGrade}
            </span>
          </div>

          <div className="relative w-full h-3 bg-background border border-border rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300 rounded-full"
              style={{
                width: `${Math.min(100, Math.max(0, (cumulativeGpa / maxGrade) * 100))}%`,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
