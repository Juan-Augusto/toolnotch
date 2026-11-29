import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowRight, Calculator, Brain } from "lucide-react";
import { buildAlternatesForLocale, localizedPath } from "@/lib/i18nMeta";
import {
  buildJsonLd,
  breadcrumbSchema,
  webAppSchema,
  buildLocalizedUrl,
} from "@/lib/schema";
import { AppCard } from "@/components/ui";
import GamesPageHeader from "@/components/games/GamesPageHeader";

const PATH = "/tools/games";

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "games.hub" });
  const localizedUrl = buildLocalizedUrl(PATH, locale);
  const ogLocale =
    locale === "pt" ? "pt_BR" : locale === "es" ? "es_ES" : "en_US";

  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: buildAlternatesForLocale(PATH, locale),
    robots: { index: true, follow: true },
    openGraph: {
      title: t("metaTitle"),
      description: t("metaDescription"),
      url: localizedUrl,
      locale: ogLocale,
      siteName: "ToolNotch",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: t("metaTitle"),
      description: t("metaDescription"),
    },
  };
}

export default async function GamesHubPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "games.hub" });
  const tq = await getTranslations({ locale, namespace: "games.mathSpeedQuiz" });
  const tm = await getTranslations({ locale, namespace: "games.memoryMatch" });
  const prefix = locale === "en" ? "" : `/${locale}`;

  const games = [
    {
      href: `${prefix}/tools/games/math-speed-quiz`,
      title: tq("title"),
      desc: tq("cardDescription"),
      icon: <Calculator className="w-5 h-5 text-secondary shrink-0" />,
    },
    {
      href: `${prefix}/tools/games/memory-match`,
      title: tm("title"),
      desc: tm("cardDescription"),
      icon: <Brain className="w-5 h-5 text-secondary shrink-0" />,
    },
  ];

  const jsonLd = buildJsonLd(
    breadcrumbSchema([
      { name: "ToolNotch", url: localizedPath("/", locale) },
      { name: t("title"), url: buildLocalizedUrl(PATH, locale) },
    ]),
    webAppSchema(t("title"), PATH, t("metaDescription"), locale, "EducationalApplication"),
  );

  return (
    <main className="container min-h-[calc(100vh-180px)] bg-background text-foreground py-3 sm:py-6 md:py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="w-full">
        <GamesPageHeader
          title={t("title")}
          description={t("description")}
          locale={locale}
        />
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {games.map((g) => (
            <li key={g.href}>
              <AppCard className="h-full">
                <div className="flex flex-col gap-3 h-full">
                  <div className="flex items-center gap-2">
                    {g.icon}
                    <h2 className="text-lg font-bold text-foreground">{g.title}</h2>
                  </div>
                  <p className="text-sm text-label leading-relaxed flex-1">{g.desc}</p>
                  <Link
                    href={g.href}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-secondary"
                  >
                    {t("playNow")} <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </AppCard>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
