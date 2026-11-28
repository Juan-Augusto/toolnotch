"use client";

import { useState, type FormEvent } from "react";
import { isValidEmail } from "@/lib/newsletter";

interface Labels {
  title: string;
  description: string;
  emailLabel: string;
  placeholder: string;
  submit: string;
  submitting: string;
  success: string;
  error: string;
  invalid: string;
  rateLimited: string;
  consent: string;
}

type Status = "idle" | "loading" | "success" | "error" | "invalid" | "limited";

export default function AppNewsletterForm({
  source,
  labels,
}: {
  source: string;
  labels: Labels;
}) {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!isValidEmail(email.trim())) {
      setStatus("invalid");
      return;
    }
    setStatus("loading");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), website, source }),
      });
      if (res.ok) setStatus("success");
      else if (res.status === 429) setStatus("limited");
      else if (res.status === 400) setStatus("invalid");
      else setStatus("error");
    } catch {
      setStatus("error");
    }
  }

  const message =
    status === "invalid"
      ? labels.invalid
      : status === "limited"
        ? labels.rateLimited
        : status === "error"
          ? labels.error
          : "";

  return (
    <section
      aria-label={labels.title}
      data-testid="newsletter-cta"
      className="no-print not-prose relative my-8 w-full p-4 sm:p-6 border border-border bg-tertiary rounded-[2px]"
    >
      <h2 className="text-base sm:text-lg font-bold font-mono text-foreground">
        {labels.title}
      </h2>
      <p className="mt-1 text-xs sm:text-sm font-mono text-label leading-relaxed">
        {labels.description}
      </p>

      {status === "success" ? (
        <p role="status" className="mt-4 text-sm font-mono text-primary">
          {labels.success}
        </p>
      ) : (
        <form onSubmit={onSubmit} noValidate className="mt-4 space-y-2">
          <div className="flex flex-col sm:flex-row gap-2">
            <label htmlFor="newsletter-email" className="sr-only">
              {labels.emailLabel}
            </label>
            <input
              id="newsletter-email"
              type="email"
              name="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={labels.placeholder}
              className="flex-1 px-3 py-2.5 bg-background text-foreground border border-border rounded-[2px] font-mono text-sm focus:outline-none focus:border-primary"
            />
            {/* Honeypot: hidden from users and assistive tech */}
            <div
              aria-hidden="true"
              className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
            >
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>
            <button
              type="submit"
              disabled={status === "loading"}
              className="px-5 py-2.5 bg-primary text-white dark:text-black font-mono font-medium text-xs sm:text-sm uppercase tracking-wide rounded-[2px] cursor-pointer disabled:opacity-60"
            >
              {status === "loading" ? labels.submitting : labels.submit}
            </button>
          </div>
          {message && (
            <p role="alert" className="text-xs font-mono text-red-500">
              {message}
            </p>
          )}
          <p className="text-[11px] font-mono text-label/70">{labels.consent}</p>
        </form>
      )}
    </section>
  );
}
