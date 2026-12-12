import { getTranslations } from "next-intl/server";
import { isNewsletterEnabled } from "@/lib/newsletter";
import AppNewsletterForm from "./AppNewsletterForm";

interface Props {
  locale: string;
  source: string;
}

/**
 * Server component: renders nothing when NEWSLETTER_API_KEY is unset.
 * Place at the END of blog posts / interview pages only. Never mid-tool,
 * and never render an ad unit inside this block.
 */
export default async function AppNewsletterCta({ locale, source }: Props) {
  if (!isNewsletterEnabled()) return null;
  const t = await getTranslations({ locale, namespace: "newsletter" });
  return (
    <AppNewsletterForm
      source={source}
      labels={{
        title: t("title"),
        description: t("description"),
        emailLabel: t("emailLabel"),
        placeholder: t("placeholder"),
        submit: t("submit"),
        submitting: t("submitting"),
        success: t("success"),
        error: t("error"),
        invalid: t("invalid"),
        rateLimited: t("rateLimited"),
        consent: t("consent"),
      }}
    />
  );
}
