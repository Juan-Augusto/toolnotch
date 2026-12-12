import AppNewsletterCta from "@/components/AppNewsletterCta";

jest.mock("next-intl/server", () => ({
  getTranslations: async () => (key: string) => key,
}));

describe("AppNewsletterCta", () => {
  const originalEnv = process.env.NEWSLETTER_API_KEY;

  afterEach(() => {
    if (originalEnv === undefined) delete process.env.NEWSLETTER_API_KEY;
    else process.env.NEWSLETTER_API_KEY = originalEnv;
  });

  it("renders nothing when NEWSLETTER_API_KEY is unset", async () => {
    delete process.env.NEWSLETTER_API_KEY;
    const el = await AppNewsletterCta({ locale: "en", source: "blog:x" });
    expect(el).toBeNull();
  });

  it("renders the form when NEWSLETTER_API_KEY is set", async () => {
    process.env.NEWSLETTER_API_KEY = "k";
    const el = await AppNewsletterCta({ locale: "en", source: "blog:x" });
    expect(el).not.toBeNull();
  });
});
