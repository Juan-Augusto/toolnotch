import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./i18n.ts')

const securityHeaders = [
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  // CSP lives in proxy.ts (per-request nonce) — see lib/csp.ts
]

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ]
  },
  async redirects() {
    return [
      {
        source: '/tools/text/sentence-counter',
        destination: '/tools/text/word-counter',
        permanent: true,
      },
      {
        source: '/:locale(pt|es)/tools/text/sentence-counter',
        destination: '/:locale/tools/text/word-counter',
        permanent: true,
      },
      {
        source: '/tools/text/word-frequency-counter',
        destination: '/tools/text/keyword-density-checker',
        permanent: true,
      },
      {
        source: '/:locale(pt|es)/tools/text/word-frequency-counter',
        destination: '/:locale/tools/text/keyword-density-checker',
        permanent: true,
      },
    ]
  },
}

export default withNextIntl(nextConfig)
