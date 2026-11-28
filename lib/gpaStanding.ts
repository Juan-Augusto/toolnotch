import type { GradeScale } from "@/lib/gpaMath";

type L3 = { pt: string; es: string; en: string };

interface StandingTier {
  /** Tier applies when gpa >= min. The last tier uses -Infinity. */
  min: number;
  badgeBg: string;
  badgeText: string;
  standing: L3;
  description: L3;
}

const EMERALD = { badgeBg: "bg-emerald-500/10", badgeText: "text-emerald-600 dark:text-emerald-400" };
const PRIMARY = { badgeBg: "bg-primary/10", badgeText: "text-primary" };
const AMBER = { badgeBg: "bg-amber-500/10", badgeText: "text-amber-600 dark:text-amber-400" };
const ROSE = { badgeBg: "bg-rose-500/10", badgeText: "text-rose-600 dark:text-rose-400" };

export const SCALE_MAX: Record<GradeScale, number> = {
  us4: 4,
  pt20: 20,
  es10: 10,
};

export function defaultScale(locale: string): GradeScale {
  if (locale === "pt") return "pt20";
  if (locale === "es") return "es10";
  return "us4";
}

const TIERS: Record<GradeScale, StandingTier[]> = {
  us4: [
    {
      min: 3.8,
      ...EMERALD,
      standing: { pt: "Summa Cum Laude", es: "Summa Cum Laude", en: "Summa Cum Laude" },
      description: {
        pt: "Rendimento excepcional! Qualifica para listas de honra (Dean's List) e bolsas competitivas.",
        es: "¡Rendimiento excepcional! Califica para listas de honor (Dean's List) y becas.",
        en: "Outstanding performance! Qualifies for Dean's List and top-tier scholarships.",
      },
    },
    {
      min: 3.5,
      ...PRIMARY,
      standing: { pt: "Magna Cum Laude", es: "Magna Cum Laude", en: "Magna Cum Laude" },
      description: {
        pt: "Excelente aproveitamento acadêmico, bem acima da média institucional.",
        es: "Excelente rendimiento académico, muy por encima del promedio.",
        en: "Excellent academic record, well above average for most institutions.",
      },
    },
    {
      min: 3.0,
      ...PRIMARY,
      standing: { pt: "Cum Laude", es: "Cum Laude", en: "Cum Laude" },
      description: {
        pt: "Desempenho sólido que atende aos pré-requisitos da maioria das pós-graduações.",
        es: "Rendimiento sólido que cumple los requisitos de la mayoría de posgrados.",
        en: "Solid performance meeting requirements for most graduate programs.",
      },
    },
    {
      min: 2.0,
      ...AMBER,
      standing: { pt: "Média Regular", es: "Promedio Regular", en: "Satisfactory" },
      description: {
        pt: "Atende aos critérios de aprovação, com margem justa para exigências de bolsas.",
        es: "Cumple para aprobar, con margen justo para requisitos de becas.",
        en: "Passing grade, but close to minimum requirements for scholarships.",
      },
    },
    {
      min: -Infinity,
      ...ROSE,
      standing: { pt: "Risco Acadêmico", es: "Riesgo Académico", en: "Academic Warning" },
      description: {
        pt: "Média abaixo do mínimo aceitável. Requer recuperação nos próximos períodos.",
        es: "Promedio por debajo del mínimo aceptable. Requiere recuperación académica.",
        en: "GPA below acceptable minimum. Academic recovery plan recommended.",
      },
    },
  ],
  pt20: [
    {
      min: 18,
      ...EMERALD,
      standing: { pt: "Excelente (Distinção)", es: "Excelente (Distinción)", en: "Excellent (With Honors)" },
      description: {
        pt: "Nível de excelência raro no ensino superior, perfil de topo de turma.",
        es: "Nivel de excelencia excepcional en educación superior, cuadro de honor.",
        en: "Top-tier university achievement, placing you among top graduates.",
      },
    },
    {
      min: 16,
      ...PRIMARY,
      standing: { pt: "Muito Bom", es: "Muy Bueno", en: "Very Good" },
      description: {
        pt: "Rendimento muito forte e competitivo para bolsas e candidaturas internacionais.",
        es: "Rendimiento muy fuerte y competitivo para becas y programas internacionales.",
        en: "Strong and highly competitive record for international graduate admissions.",
      },
    },
    {
      min: 14,
      ...PRIMARY,
      standing: { pt: "Bom", es: "Bueno", en: "Good" },
      description: {
        pt: "Média consistente, superando com tranquilidade as exigências de conclusão.",
        es: "Promedio consistente, superando con holgura los requisitos de graduación.",
        en: "Consistent performance comfortably surpassing graduation requirements.",
      },
    },
    {
      min: 10,
      ...AMBER,
      standing: { pt: "Suficiente", es: "Suficiente", en: "Passing" },
      description: {
        pt: "Aprovado na escala de 0 a 20. Oportunidade de elevar notas para estágios competitivos.",
        es: "Aprobado en escala de 0 a 20. Oportunidad de mejora para pasantías y posgrados.",
        en: "Passing on the 0-20 scale. Opportunity to raise grades for competitive roles.",
      },
    },
    {
      min: -Infinity,
      ...ROSE,
      standing: { pt: "Reprovado", es: "Reprobado", en: "Failing" },
      description: {
        pt: "Média abaixo do limiar de aprovação (mínimo 10 valores).",
        es: "Promedio por debajo del umbral de aprobación (mínimo 10).",
        en: "Grade below passing threshold (minimum 10 points).",
      },
    },
  ],
  es10: [
    {
      min: 9,
      ...EMERALD,
      standing: { pt: "Sobresaliente", es: "Sobresaliente", en: "Outstanding" },
      description: {
        pt: "Desempenho no estrato mais alto da escala 0 a 10.",
        es: "Rendimiento en el estrato superior de la escala 0 a 10.",
        en: "Highest tier performance on the 0-10 grading scale.",
      },
    },
    {
      min: 7,
      ...PRIMARY,
      standing: { pt: "Notable", es: "Notable", en: "Notable" },
      description: {
        pt: "Excelente aproveitamento acadêmico e perfil competitivo.",
        es: "Excelente aprovechamiento académico y perfil muy competitivo.",
        en: "Strong academic record and competitive graduate profile.",
      },
    },
    {
      min: 5,
      ...AMBER,
      standing: { pt: "Aprovado", es: "Aprobado", en: "Passed" },
      description: {
        pt: "Atinge os critérios mínimos para aprovação nas disciplinas.",
        es: "Alcanza los criterios mínimos de aprobación de asignaturas.",
        en: "Meets minimum passing requirements across subjects.",
      },
    },
    {
      min: -Infinity,
      ...ROSE,
      standing: { pt: "Suspenso", es: "Suspenso", en: "Failing" },
      description: {
        pt: "Média abaixo do mínimo necessário para aprovação (mínimo 5.0).",
        es: "Promedio inferior al mínimo de aprobación (mínimo 5.0).",
        en: "Grade below the minimum passing bar (5.0 minimum).",
      },
    },
  ],
};

export function getSemesterStanding(gpa: number, scale: GradeScale, locale: string) {
  const key: keyof L3 = locale === "pt" ? "pt" : locale === "es" ? "es" : "en";
  const tier = TIERS[scale].find((t) => gpa >= t.min) as StandingTier;
  return {
    standing: tier.standing[key],
    badgeBg: tier.badgeBg,
    badgeText: tier.badgeText,
    description: tier.description[key],
  };
}
