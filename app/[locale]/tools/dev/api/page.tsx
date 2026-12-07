import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import AppToolWrapper from "@/components/AppToolWrapper";
import type { FaqItem } from "@/components/AppFaqSection";
import { buildAlternatesForLocale, localizedPath } from "@/lib/i18nMeta";
import { buildJsonLd, faqSchema, breadcrumbSchema, webAppSchema } from "@/lib/schema";
import { ANON_LIMIT_PER_DAY, KEYED_LIMIT_PER_DAY } from "@/lib/apiAuth";

const PATH = "/tools/dev/api";
const CONTACT_EMAIL = "contact@toolnotch.com";

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "apiDocs" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: buildAlternatesForLocale(PATH, locale),
    openGraph: {
      title: t("metaTitle"),
      description: t("metaDescription"),
      url: localizedPath(PATH, locale),
      siteName: "ToolNotch",
      type: "website",
    },
  };
}

const CEP_EXAMPLE = "https://toolnotch.com/api/cep/01310100";
const CNPJ_EXAMPLE = "https://toolnotch.com/api/cnpj/00.000.000/0001-91";

export default async function ApiDocsPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "apiDocs" });
  const faqs = (t.raw("faqs") as FaqItem[]) || [];

  const jsonLd = buildJsonLd(
    webAppSchema(t("title"), PATH, t("metaDescription"), locale, "DeveloperApplication"),
    faqSchema(faqs),
    breadcrumbSchema([
      { name: "ToolNotch", url: localizedPath("/", locale) },
      { name: t("breadcrumb"), url: localizedPath(PATH, locale) },
    ]),
  );

  const waitlistHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    t("waitlistSubject"),
  )}&body=${encodeURIComponent(t("waitlistMailBody"))}`;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <AppToolWrapper
        title={t("title")}
        description={t("description")}
        breadcrumbLabel={t("breadcrumb")}
        faqs={faqs}
        suppressHowToSchema
      >
        <div className="space-y-8 text-sm leading-relaxed">
          <section aria-labelledby="endpoints-heading" className="space-y-2">
            <h2 id="endpoints-heading" className="text-lg font-semibold">
              {t("endpointsHeading")}
            </h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <code>GET /api/cep/{"{cep}"}</code> — {t("endpointCep")}
              </li>
              <li>
                <code>GET /api/cnpj/{"{cnpj}"}</code> — {t("endpointCnpj")}
              </li>
            </ul>
          </section>

          <section aria-labelledby="examples-heading" className="space-y-3">
            <h2 id="examples-heading" className="text-lg font-semibold">
              {t("examplesHeading")}
            </h2>
            <p className="font-medium">{t("exampleAnon")}</p>
            <pre className="overflow-x-auto rounded-lg bg-muted p-3 text-xs">
              <code>{`curl ${CEP_EXAMPLE}\ncurl ${CNPJ_EXAMPLE}`}</code>
            </pre>
            <p className="font-medium">{t("exampleKey")}</p>
            <pre className="overflow-x-auto rounded-lg bg-muted p-3 text-xs">
              <code>{`curl -H "x-api-key: YOUR_API_KEY" ${CEP_EXAMPLE}`}</code>
            </pre>
          </section>

          <section aria-labelledby="auth-heading" className="space-y-2">
            <h2 id="auth-heading" className="text-lg font-semibold">
              {t("authHeading")}
            </h2>
            <p>{t("authBody")}</p>
          </section>

          <section aria-labelledby="pricing-heading" className="space-y-3">
            <h2 id="pricing-heading" className="text-lg font-semibold">
              {t("pricingHeading")}
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b">
                    <th scope="col" className="py-2 pr-4">{t("colPlan")}</th>
                    <th scope="col" className="py-2 pr-4">{t("colLimit")}</th>
                    <th scope="col" className="py-2 pr-4">{t("colAuth")}</th>
                    <th scope="col" className="py-2">{t("colPrice")}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="py-2 pr-4 font-medium">{t("planFree")}</td>
                    <td className="py-2 pr-4">{t("limitFree")}</td>
                    <td className="py-2 pr-4">{t("authFree")}</td>
                    <td className="py-2">{t("priceFree")}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2 pr-4 font-medium">{t("planPro")}</td>
                    <td className="py-2 pr-4">{t("limitPro")}</td>
                    <td className="py-2 pr-4">{t("authPro")}</td>
                    <td className="py-2">{t("pricePro")}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs opacity-70">
              {ANON_LIMIT_PER_DAY}/day anonymous · {KEYED_LIMIT_PER_DAY.toLocaleString("en-US")}/day keyed
            </p>
          </section>

          <section aria-labelledby="waitlist-heading" className="space-y-2">
            <h2 id="waitlist-heading" className="text-lg font-semibold">
              {t("waitlistHeading")}
            </h2>
            <p>{t("waitlistBody")}</p>
            <a
              href={waitlistHref}
              className="inline-block rounded-lg border px-4 py-2 font-medium hover:underline"
            >
              {t("waitlistCta")}
            </a>
          </section>
        </div>
      </AppToolWrapper>
    </>
  );
}
