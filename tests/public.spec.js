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

  const navigation = page.getByRole('navigation', { name: 'ناوبری اصلی' })
  await expect(navigation.getByRole('link', { name: /سؤالات متداول/ })).toHaveCount(1)
  await expect(navigation.getByRole('link', { name: 'آرشیو سؤالات متداول' })).toHaveAttribute('href', '/faq')
  await expect(navigation.getByRole('link', { name: 'ثبت تیکت' })).toHaveAttribute('href', '/app/tickets/new')
  await expect(page.getByRole('banner').locator('img')).toHaveAttribute('src', /^(?:data:image\/svg\+xml,)|university-mark[^/]*\.svg$/)

  const universityServices = page.getByRole('region', { name: 'سامانه‌های دانشگاه' })
  await expect(universityServices.getByRole('link', { name: /بهستان/ })).toHaveAttribute('href', 'https://ems.nit.ac.ir/')
  await expect(universityServices.getByRole('link', { name: /ویانا/ })).toHaveAttribute('href', 'https://elearning.nit.ac.ir/')
  await expect(universityServices.getByRole('link', { name: /سلف/ })).toHaveAttribute('href', 'https://food.nit.ac.ir/')
  await expect(page.locator('#guide figcaption')).toHaveCount(0)

  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `viewport: ${width}px`).toBe(true)
  }

  await page.getByRole('link', { name: 'مشاهدهٔ سؤالات متداول' }).click()
  await expect(page).toHaveURL(/#frequently-asked$/)
  await expect(page.getByRole('region', { name: 'سؤالات منتخب' })).toBeInViewport()

  await navigation.getByRole('link', { name: 'ثبت تیکت' }).click()
  await expect(page).toHaveURL(/\/login$/)
  await expect(page.getByRole('radio', { name: 'دانشجو', exact: true })).toBeChecked()
  await expect(page.getByRole('heading', { name: 'ثبت تیکت جدید' })).toHaveCount(0)
})
