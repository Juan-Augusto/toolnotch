import { test, expect } from '@playwright/test'

const HOME_PATHS = [
  { locale: 'en', path: '/', lang: 'en' },
  { locale: 'pt', path: '/pt', lang: 'pt' },
  { locale: 'es', path: '/es', lang: 'es' },
]

test.describe('home pages', () => {
  for (const { locale, path, lang } of HOME_PATHS) {
    test(`home loads in ${locale}`, async ({ page }) => {
      const response = await page.goto(path)
      expect(response?.status()).toBe(200)
      await expect(page.locator('html')).toHaveAttribute('lang', new RegExp(`^${lang}`))
      await expect(page.locator('h1').first()).toBeVisible()
    })
  }
})

test('percentage calculator computes X% of Y', async ({ page }) => {
  await page.goto('/tools/convert/percentage-calculator')
  await page.locator('#po-pct').fill('12.5')
  await page.locator('#po-num').fill('840')
  // 12.5% of 840 = 105
  await expect(page.getByText(/(^|\D)105(\D|$)/).first()).toBeVisible()
})

test('personality quiz flow completes', async ({ page }) => {
  await page.goto('/quiz/which-programming-language-are-you')
  await page.getByRole('button', { name: /start quiz/i }).click()

  // Answer until the last question's "SEE RESULT" button appears and is clicked.
  for (let i = 0; i < 50; i++) {
    await page.locator('div.space-y-3 > button').first().click()
    const finish = page.getByRole('button', { name: /see result/i })
    if (await finish.isVisible()) {
      await finish.click()
      break
    }
    await page.getByRole('button', { name: /^next/i }).click()
  }

  await expect(page.getByRole('button', { name: /retake quiz/i })).toBeVisible()
})

test('blocked bot user-agent gets 403', async ({ playwright, baseURL }) => {
  const ctx = await playwright.request.newContext({
    baseURL,
    extraHTTPHeaders: { 'user-agent': 'Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)' },
  })
  const res = await ctx.get('/')
  expect(res.status()).toBe(403)
  await ctx.dispose()
})

test('normal user-agent is not blocked', async ({ playwright, baseURL }) => {
  const ctx = await playwright.request.newContext({
    baseURL,
    extraHTTPHeaders: { 'user-agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' },
  })
  const res = await ctx.get('/')
  expect(res.status()).toBe(200)
  await ctx.dispose()
})
