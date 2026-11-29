# ToolNotch — Monorepo Claude Context

## What This Repo Is
This is the single Next.js monorepo for **toolnotch.com** — all free online tools live here.
One Vercel project, one domain, one deployment. Do NOT create separate repos for new tool categories.

## Domain: toolnotch.com
- Vercel project: toolnotch (connected to this repo)
- All tools are routes under this one project
- One GA4 property (G-S4FLQ2B972), one AdSense account (ca-pub-6392082764157185)

## Stack
- Framework: Next.js 16 (App Router, TypeScript), i18n via next-intl (en/pt/es)
- Styling: Tailwind CSS v4
- Hosting: Vercel (free tier)
- Analytics: Google Analytics 4 (via NEXT_PUBLIC_GA_ID env var)
- Ads: Google AdSense (via NEXT_PUBLIC_ADSENSE_CLIENT env var)
- Package manager: **npm only** (`package-lock.json` is the single lockfile; do not add `pnpm-lock.yaml`/`yarn.lock`)
- Dependency versions: pin exact versions — never `latest`

## Key Commands
```bash
npm run dev                          # localhost:3000
npm run build                        # production build — run before every deploy
npm run lint
npm run test                         # all unit + integration tests (Jest)
npm run test:unit                    # unit tests only
npm run test:integration             # integration tests only
npm run test:e2e                     # Playwright (config exists; tests/e2e/ not yet created)
npm run storybook                    # Storybook on :6006
```

## Testing Infrastructure
- **Unit / Integration**: Jest (`jest.config.js`) + `@swc/jest` + `@testing-library/react` — runs in `tests/unit/` and `tests/integration/`. This is what `npm test` runs.
- **Vitest (Storybook only)**: `vitest.config.ts` exists solely for `@storybook/addon-vitest` (story/a11y tests in Chromium via Playwright). It is not used by `npm test`; do not write app tests for it.
- **E2E**: Playwright config is `playwright.config.ts` (`testDir: ./tests/e2e`). The directory does not exist yet — no E2E tests are written.
- **Pre-commit hook** (husky, `.husky/pre-commit`): `npm audit --audit-level=high --omit=dev → test:unit → test:integration` (lint step is currently commented out).
- **CI** (`.github/workflows/ci.yml`): `npm ci → lint → build`.
- **Test setup**: `tests/setup.ts` — imports `@testing-library/jest-dom` and clears `localStorage`/`sessionStorage` before each test.

## Environment Variables
```
# .env.local (never commit this file)
NEXT_PUBLIC_GA_ID=G-S4FLQ2B972
NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-6392082764157185
NEXT_PUBLIC_BASE_URL=https://toolnotch.com
```
Same vars must be set in Vercel project settings → Environment Variables.

## Folder Structure
All pages live under `app/[locale]/`. Shared/UI components are prefixed `App*`.
```
/app
  /layout.tsx, /page.tsx             # Root layout + redirect shell
  /sitemap.ts                        # Add every new tool route here
  /robots.ts
  /api/                              # Route handlers
  /[locale]/                         # en | pt | es
    /layout.tsx, /page.tsx           # Locale layout + homepage
    /tools/
      /page.tsx                      # Tools hub
      /<category>/page.tsx           # Category hub (where present)
      /<category>/<tool>/page.tsx    # Tool page (server: metadata + buildAlternates)
      /<category>/components/        # Category-local client components
      categories: agile, convert, dev, education, finance, fun,
                  health, image, math, pdf, resume, text, utilities
    /quiz/[slug]/                    # Quiz player (+ result/, opengraph-image.tsx)
    /quizzes/                        # Quiz hub
    /blog, /interview, /about, /contact, /privacy, /terms, /disclosure,
    /partners, /design-system

/components
  /AppToolWrapper.tsx                # Shared tool page layout (breadcrumb + header + ad + FAQ)
  /AppAdUnit.tsx                     # Shared ad unit — uses NEXT_PUBLIC_ADSENSE_CLIENT
  /AppFaqSection.tsx                 # Shared FAQ accordion
  /App*.tsx                          # Other shared pieces (Header, Footer, Breadcrumb, Dropfile, ...)
  /ui/                               # Design-system primitives (AppButton, AppCard, AppTabs, ... + stories)
  /education/                        # AppGpaCalculator, AppGradeCalculator, AppCitationGenerator, ...
  /health/                           # AppBmiCalculator, AppTdeeCalculator
  /math/                             # AppAgeCalculator
  /utilities/                        # AppQrCodeGenerator, AppElectionCountdown, ...
  /quiz/                             # AppQuizPlayer, AppTriviaPlayer, AppResultCard, ...
  /image/, /converter/, /dev/, /finance/, /fun/, /text-counter/, /tools/,
  /home/, /blog/, /interview/        # Feature-specific components

/lib                                 # Pure logic + types (flat files: pdf*.ts, image*.ts,
                                     #   gpaMath.ts, healthMath.ts, ageMath.ts, loanMath.ts,
                                     #   citationFormatter.ts, quizEngine.ts, triviaEngine.ts,
                                     #   quizRegistry.ts, toolCatalog.ts, schema.ts, ...)
  /dev/                              # Developer-tool logic (cpf, cnpj, uuid, json, jwt, eventLoop, ...)
  /content/                          # blogRepository.ts, quizRepository.ts

/hooks                               # useQuiz.ts, useTriviaQuiz.ts
/composables                         # useClickOutside.ts
/data                                # conversion pages, units, currencies, faq/, blog/, interview/
  /quizzes/                          # flat EN-only personality quizzes + en/ pt/ es/ subdirs
/messages                            # en.json, pt.json, es.json (next-intl)
/i18n.ts, /proxy.ts                  # i18n config, edge proxy (bot blocking)
/stories                             # Storybook demo stories; component stories sit beside components
/.storybook                          # Storybook config
/tests/unit, /tests/integration      # Jest tests
/scripts                             # One-off/maintenance node scripts (translate-quiz, seo-crawl-check, ...)
/public                              # Static assets incl. pdf.worker.min.mjs (required for PDF rendering)
```

## Adding a New Tool — Checklist
1. Create `app/[locale]/tools/[category]/[tool-name]/page.tsx` (server component — exports metadata + `buildAlternates`)
2. Create `components/[category]/App[ToolName].tsx` (client component — `'use client'`, all interactivity here)
3. Add lib logic to `lib/[toolName]Types.ts` + `lib/[toolName]Math.ts` (or similar)
4. Add i18n keys to `messages/en.json`, `messages/pt.json`, `messages/es.json` under a matching namespace
5. Use `<AppToolWrapper>` from `@/components/AppToolWrapper` for consistent layout
6. Use `<AppAdUnit>` from `@/components/AppAdUnit` for ads (above FAQ only — never mid-tool)
7. Add the route to `app/sitemap.ts` (with `alternates.languages` for hreflang)
8. Update `progress.txt` in the relevant plan folder under `plans/` (`plans/` is gitignored/local)

## i18n Agent Pattern (for new tools)
Every new tool requires an **i18n Agent** that adds keys to all three message files simultaneously:
- `messages/en.json` — English (primary)
- `messages/pt.json` — Portuguese Brazil (pt-BR)
- `messages/es.json` — Spanish Latin America (es-LA)
Keys go under a namespace matching the tool category (e.g. `education.gpa`, `health.bmi`, `math.percentage`).

## Shared Components
- `AppToolWrapper` — wraps every tool page: breadcrumb, h1, description, privacy badge, top ad, tool content, FAQ
- `AppAdUnit` — renders AdSense unit or a placeholder when NEXT_PUBLIC_ADSENSE_CLIENT is not set (`components/image/AppAdUnit.tsx` is legacy)
- `AppFaqSection` — collapsible FAQ accordion, used inside AppToolWrapper

## Pattern: Server + Client Split
Every tool page uses this pattern to allow metadata export (server) while keeping interactivity (client):
```
app/[locale]/tools/education/gpa-calculator/page.tsx   ← server, exports metadata, renders <AppGpaCalculator />
components/education/AppGpaCalculator.tsx              ← 'use client', all state/handlers here
```
Some tools keep a client component beside the page or in `tools/<category>/components/`.

## Conventions
- Never hardcode GA_ID or ADSENSE_CLIENT — always read from env vars
- All imports use `@/` alias (tsconfig paths: `"@/*": ["./*"]`)
- pdfjs-dist worker path: `/pdf.worker.min.mjs` (served from /public)
- sitemap.ts must be updated every time a new tool route is added
- Dependencies: exact pins, npm only; run `npm audit` / the `fix-deps-vulnerabilities` skill for security fixes (use `overrides` in package.json, not `npm audit fix`)

## Quiz Platform

### Two quiz types
| Type | Schema | Engine | Hook | Result |
|---|---|---|---|---|
| `personality` | `Quiz` (scores per option) | `quizEngine.ts` | `useQuiz.ts` | `QuizResult` — named result with description + traits |
| `trivia` | `TriviaQuiz` (correctAnswerId per question) | `triviaEngine.ts` | `useTriviaQuiz.ts` | `TriviaScoreTier` — % score + tier label (Legend/Expert/Fan/Rookie) |

### Quiz data conventions
- **Personality quizzes** (English-only): `data/quizzes/{slug}.json`
- **Translated quizzes**: `data/quizzes/{locale}/{slug}.json` — one file per locale
- Fallback: if locale file not found, load `data/quizzes/{slug}.json` (English)
- `lib/quizRegistry.ts` is the single source of truth for all quiz slugs, types, categories, locales

### Adding a new quiz
1. Write JSON file(s) in `data/quizzes/` (flat for EN-only, locale subdirs for multilingual)
2. Add entry to `lib/quizRegistry.ts`
3. Add quiz links to `app/[locale]/page.tsx` (homepage Quizzes section)
4. Add routes to `app/sitemap.ts`
5. No component changes needed — engine handles any valid JSON

### SEO for quizzes
- Every quiz page exports `metadata` with keyword-rich `title` + `description`
- JSON-LD: `Quiz` schema type + `breadcrumbSchema` + `faqSchema` (topic FAQs)
- `buildAlternates()` on every quiz page for hreflang (en/pt/es)
- Result/tier pages at `/quiz/[slug]/result/[resultId]` are indexable — 80–120 words of body text
- OG image generated per result via `opengraph-image.tsx`
- Trivia tier page title pattern: "[Score Tier] — [Quiz Title] | ToolNotch"

### Score tiers (trivia quizzes)
| % | EN | PT | ES |
|---|---|---|---|
| 80–100 | Legend | Lenda | Leyenda |
| 60–79 | Expert | Especialista | Experto |
| 40–59 | Fan | Fã | Fanático |
| 0–39 | Rookie | Iniciante | Novato |

## Do Not
- Do not create a new Vercel project for a new tool — add it as a route here
- Do not commit .env.local — it contains real API keys
- Do not import pdfjs-dist at module level — dynamic import only (it's large)
- Do not add inline styles — Tailwind only
- Do not modify existing `Quiz`, `Question`, `Option`, `QuizResult` interfaces — only extend alongside them
- Do not show ads during the quiz question flow — only on hub page and result/tier pages
- Do not hardcode quiz content in components — all content from JSON files
- Do not add a tool without also adding i18n keys for EN + PT + ES
- Do not use non-locale routes for new tools — all new tools go under `app/[locale]/tools/`
- Do not call external APIs for calculator tools — all math is pure TypeScript, client-side
- Do not add ABNT citation format to EN or ES locales — ABNT is PT-only
- Do not add a second lockfile or use `latest` version specifiers
