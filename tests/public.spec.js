import { expect, test } from '@playwright/test'

test('renders the Persian university homepage responsively', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'fa')
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await expect(page.getByRole('heading', { name: 'سامانهٔ پشتیبانی دانشگاه' })).toBeVisible()
  expect(await page.evaluate(() => document.fonts.load('800 32px "Yekan Bakh FaNum"').then((fonts) => fonts.length))).toBeGreaterThan(0)

  const campusImages = [
    page.getByRole('banner').locator('img'),
    page.getByRole('img', { name: /تصویرسازی آبرنگی ساختمان مرکزی/ }),
    page.getByRole('img', { name: /عکس ساختمان مرکزی/ }),
    page.getByRole('img', { name: /عکس سردر قوسی/ }),
  ]
  for (const campusImage of campusImages) {
    await campusImage.scrollIntoViewIfNeeded()
    await expect.poll(() => campusImage.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0)
  }

  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `viewport: ${width}px`).toBe(true)
  }

  await page.getByRole('link', { name: 'مشاهدهٔ سؤالات متداول' }).click()
  await expect(page).toHaveURL(/#frequently-asked$/)
  await expect(page.getByRole('region', { name: 'سؤالات منتخب' })).toBeInViewport()
})
