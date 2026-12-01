import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { buildAlternatesForLocale, localizedPath } from "@/lib/i18nMeta";
import {
  buildJsonLd,
  webAppSchema,
  breadcrumbSchema,
  buildLocalizedUrl,
} from "@/lib/schema";
import AppMathSpeedQuiz from "@/components/games/AppMathSpeedQuiz";
import GamesPageHeader from "@/components/games/GamesPageHeader";

const PATH = "/tools/games/math-speed-quiz";

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "games.mathSpeedQuiz" });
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

export default async function MathSpeedQuizPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "games.mathSpeedQuiz" });
  const tHub = await getTranslations({ locale, namespace: "games.hub" });

  const jsonLd = buildJsonLd(
    breadcrumbSchema([
      { name: "ToolNotch", url: localizedPath("/", locale) },
      { name: tHub("title"), url: localizedPath("/tools/games", locale) },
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
          gameLabel={t("title")}
          locale={locale}
        />
        <AppMathSpeedQuiz />
      </div>
    </main>
  );
}
