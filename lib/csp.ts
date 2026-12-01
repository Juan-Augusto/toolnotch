/**
 * Content-Security-Policy builder. Used by proxy.ts to emit a per-request nonce.
 *
 * Shipped as Report-Only first (see CSP_HEADER_NAME). Flip to
 * 'Content-Security-Policy' once the console shows zero violations in production.
 */
export const CSP_HEADER_NAME = 'Content-Security-Policy-Report-Only'

const USERCENTRICS = 'https://m946j758awk6gaqx.server.usercentrics-sst.io'

export function generateNonce(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin)
}

export function buildCsp(nonce: string, isDev: boolean): string {
  return [
    "default-src 'self'",
    // 'strict-dynamic' lets nonce-trusted GTM/AdSense scripts load their own dependencies.
    // Host sources are kept as a fallback for browsers without strict-dynamic support.
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ''} https://www.googletagmanager.com https://pagead2.googlesyndication.com https://www.googletagservices.com https://partner.googleadservices.com ${USERCENTRICS}`,
    "style-src 'self' 'unsafe-inline'",
    [
      "img-src 'self' blob: data:",
      'https://www.google-analytics.com',
      'https://www.googletagmanager.com',
      'https://stats.g.doubleclick.net',
      'https://pagead2.googlesyndication.com',
      'https://googleads.g.doubleclick.net',
      'https://tpc.googlesyndication.com',
      'https://www.google.com',
      USERCENTRICS,
    ].join(' '),
    `connect-src 'self' https://www.google-analytics.com https://analytics.google.com https://stats.g.doubleclick.net https://cdn.jsdelivr.net https://latest.currency-api.pages.dev ${USERCENTRICS} https://brasilapi.com.br https://pagead2.googlesyndication.com`,
    "worker-src 'self' blob:",
    `frame-src https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://pagead2.googlesyndication.com ${USERCENTRICS}`,
    "font-src 'self' https://fonts.gstatic.com",
  ].join('; ')
}
