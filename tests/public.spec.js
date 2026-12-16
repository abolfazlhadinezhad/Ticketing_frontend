import { expect, test } from '@playwright/test'

test('renders the Persian university homepage responsively', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'fa')
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await expect(page.getByRole('heading', { name: 'سامانهٔ پشتیبانی دانشگاه' })).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  expect(await page.evaluate(() => ({
    fontLoaded: document.fonts.check('700 16px "Yekan Bakh FaNum"'),
    overflow: document.documentElement.scrollWidth > window.innerWidth,
  }))).toEqual({ fontLoaded: true, overflow: false })
})
