import { NextRequest, NextResponse } from "next/server";
import { isValidEmail, rateLimit } from "@/lib/newsletter";

const PROVIDER_URL = "https://api.buttondown.com/v1/subscribers";

function clientIp(request: NextRequest): string {
  const fwd = request.headers.get("x-forwarded-for");
  return (
    fwd?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown"
  );
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.NEWSLETTER_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "disabled" }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== "object") throw new Error("bad body");
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  // Honeypot: real users never fill this hidden field.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim() : body.email;
  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  if (!rateLimit(clientIp(request))) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  const source = typeof body.source === "string" ? body.source.slice(0, 100) : "";

  try {
    const res = await fetch(PROVIDER_URL, {
      method: "POST",
      headers: {
        Authorization: `Token ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email_address: email,
        ...(source ? { tags: [source] } : {}),
      }),
    });
    // 409 = already subscribed; treat as success (no email enumeration).
    if (res.ok || res.status === 409) {
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: "provider" }, { status: 502 });
  } catch {
    return NextResponse.json({ error: "provider" }, { status: 502 });
  }
}
