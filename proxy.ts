import createMiddleware from 'next-intl/middleware'
import type { NextRequest } from 'next/server'
import { locales, defaultLocale } from './i18n'
import { isBlockedBot } from './lib/blockedBots'
import { buildCsp, generateNonce, CSP_HEADER_NAME } from './lib/csp'

const intlMiddleware = createMiddleware({
  locales,
  defaultLocale,
  localePrefix: 'as-needed', // EN = no prefix; PT/ES get /pt/ and /es/
})

const isDev = process.env.NODE_ENV !== 'production'

export default function proxy(request: NextRequest) {
  if (isBlockedBot(request.headers.get('user-agent'))) {
    return new Response('Blocked', { status: 403 })
  }

  const nonce = generateNonce()
  const csp = buildCsp(nonce, isDev)

  // Forward nonce to the render. Next.js reads the nonce from the CSP request header
  // (Content-Security-Policy or -Report-Only) and applies it to its own scripts;
  // layout.tsx reads x-nonce for GA/GTM/AdSense <Script> tags.
  request.headers.set('x-nonce', nonce)
  request.headers.set(CSP_HEADER_NAME, csp)

  const response = intlMiddleware(request)
  response.headers.set(CSP_HEADER_NAME, csp)
  return response
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|pdf.worker.min.mjs|robots.txt|sitemap.xml|ads.txt).*)'],
}
