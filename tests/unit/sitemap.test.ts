/**
 * @jest-environment node
 */
import fs from 'fs'
import path from 'path'
import sitemap from '@/app/sitemap'

const TOOLS_DIR = path.join(process.cwd(), 'app', '[locale]', 'tools')
const BASE_URL = (process.env.NEXT_PUBLIC_BASE_URL ?? 'https://toolnotch.com').trim()

/**
 * Tool pages intentionally absent from the sitemap (noindex stubs or not yet
 * listed). Anything NOT listed here must be in sitemap(). Review these: items
 * marked TODO look like genuine omissions that predate this test.
 */
const KNOWN_OMISSIONS = new Set<string>([
  '/tools/finance/crypto-portfolio-tracker', // coming-soon stub, noindex
  // TODO(review): pages below are live but missing from sitemap.ts
  '/tools/image',
  '/tools/dev',
  '/tools/dev/address-generator',
  '/tools/dev/base64-converter',
  '/tools/dev/cnpj-generator',
  '/tools/dev/cpf-generator',
  '/tools/dev/hash-generator',
  '/tools/dev/json-formatter',
  '/tools/dev/jwt-decoder',
  '/tools/dev/regex-tester',
  '/tools/dev/url-parser',
  '/tools/dev/uuid-generator',
  '/tools/pdf/delete-pdf-pages',
  '/tools/pdf/extract-pdf-images',
  '/tools/pdf/organize-pdf',
  '/tools/pdf/pdf-to-text',
  '/tools/resume/resume-builder',
])

/** Walk app/[locale]/tools and return static page routes (dynamic [slug] segments skipped). */
function collectToolRoutes(dir = TOOLS_DIR, route = '/tools'): string[] {
  const routes: string[] = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isFile() && entry.name === 'page.tsx') routes.push(route)
    if (entry.isDirectory() && !entry.name.startsWith('[') && entry.name !== 'components') {
      routes.push(...collectToolRoutes(path.join(dir, entry.name), `${route}/${entry.name}`))
    }
  }
  return routes
}

describe('sitemap()', () => {
  let entries: Awaited<ReturnType<typeof sitemap>>
  let byUrl: Map<string, (typeof entries)[number]>

  beforeAll(async () => {
    entries = await sitemap()
    byUrl = new Map(entries.map((e) => [e.url, e]))
  })

  it('finds tool pages on disk', () => {
    expect(collectToolRoutes().length).toBeGreaterThan(30)
  })

  it('includes every tool page route (except known omissions)', () => {
    const missing = collectToolRoutes().filter(
      (r) => !KNOWN_OMISSIONS.has(r) && !byUrl.has(`${BASE_URL}${r}`),
    )
    expect(missing).toEqual([])
  })

  it('known omissions are real pages and still omitted (keep list fresh)', () => {
    const routes = new Set(collectToolRoutes())
    const stale = [...KNOWN_OMISSIONS].filter((r) => !routes.has(r) || byUrl.has(`${BASE_URL}${r}`))
    expect(stale).toEqual([])
  })

  it('gives every tool entry en/pt/es/x-default hreflang alternates', () => {
    for (const route of collectToolRoutes()) {
      const entry = byUrl.get(`${BASE_URL}${route}`)
      if (!entry) continue
      expect(entry.alternates?.languages).toEqual({
        en: `${BASE_URL}${route}`,
        pt: `${BASE_URL}/pt${route}`,
        es: `${BASE_URL}/es${route}`,
        'x-default': `${BASE_URL}${route}`,
      })
    }
  })
})
