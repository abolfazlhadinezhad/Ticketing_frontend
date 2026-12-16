import { expect, test } from '@playwright/test'
import process from 'node:process'

const password = process.env.TICKETING_DEMO_PASSWORD
test.use({ actionTimeout: 6500 })

async function login(page, code) {
  await page.goto('/login')
  if (code) {
    await page.getByRole('radio', { name: 'پشتیبان', exact: true }).press('Space')
    await page.getByRole('textbox', { name: 'شناسه پشتیبان' }).fill(code)
  } else {
    await page.getByRole('textbox', { name: 'شماره دانشجویی' }).fill('۰۰۰۰۰۰۰۰۰۱')
  }
  await page.getByLabel('رمز عبور', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'ورود به حساب' }).click()
  await expect(page.getByRole('heading', { name: code ? 'پنل پشتیبان' : 'پنل دانشجو' })).toBeVisible()
}

test('protects notes, applies saved replies and preserves feedback when reopening', async ({ browser, page }) => {
  test.skip(!password, 'Seed the development accounts and ticket catalog.')
  const context = await browser.newContext()
  const subject = 'تست تکمیلی ' + Date.now()
  const message = 'شرح تکمیلی برای بررسی رسید مشاهده'
  const note = 'متن محرمانهٔ تیم پشتیبانی'
  const personal = 'پاسخ شخصی ' + Date.now()
  try {
    await page.setViewportSize({ width: 390, height: 844 })
    await login(page)
    await page.goto('/app/tickets/new')
    await page.getByRole('combobox', { name: 'سامانه', exact: true }).selectOption({ label: 'سامانه فناوری اطلاعات' })
    await page.getByRole('button', { name: 'ادامه' }).click()
    await page.getByRole('combobox', { name: 'بخش', exact: true }).selectOption({ label: 'حساب کاربری' })
    await page.getByRole('button', { name: 'ادامه' }).click()
    await expect(page.getByRole('combobox', { name: 'پشتیبان', exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'ادامه' }).click()
    await page.getByLabel('عنوان', { exact: true }).fill(subject)
    await page.getByLabel('شرح درخواست').fill(message)
    await page.getByRole('button', { name: 'ادامه' }).click()
    await page.getByRole('button', { name: 'ثبت نهایی تیکت' }).click()
    await expect(page.getByRole('heading', { level: 1, name: subject })).toBeVisible()
    const detail = page.url()
    const staff = await context.newPage()
    await staff.setViewportSize({ width: 800, height: 950 })
    await login(staff, 'DEMO-IT')
    await staff.goto('/app/saved-replies')
    await staff.getByRole('button', { name: 'پاسخ آمادهٔ جدید' }).click()
    await staff.getByLabel('عنوان', { exact: true }).fill(personal)
    await staff.getByLabel('دسته', { exact: true }).fill('آزمون تکمیلی')
    await staff.getByLabel('متن پاسخ آماده').fill(note)
    await staff.getByRole('button', { name: 'ذخیرهٔ پاسخ' }).click()
    await expect(staff.getByText('پاسخ آماده ذخیره شد.')).toBeVisible()
    await staff.goto(detail)
    await staff.getByText(message).scrollIntoViewIfNeeded()
    await staff.getByRole('combobox', { name: 'نوع پیام' }).selectOption('internal')
    await staff.getByRole('button', { name: 'درج پاسخ آماده' }).click()
    await staff.getByLabel('جست‌وجوی پاسخ آماده').fill(personal)
    await staff.getByRole('button', { name: new RegExp(personal) }).click()
    await expect(staff.getByLabel('متن پیام')).toHaveValue(note)
    await staff.getByRole('button', { name: 'ثبت یادداشت داخلی' }).click()
    await expect(staff.getByText('یادداشت داخلی ثبت شد.')).toBeVisible()
    expect(await staff.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    await page.reload()
    await expect(page.getByText(message)).toBeVisible()
    await expect(page.getByText(note)).toHaveCount(0)
    await expect(page.getByText(/^مشاهده شد/)).toBeVisible()
    await expect(page.getByRole('combobox', { name: 'نوع پیام' })).toHaveCount(0)
    await page.getByRole('button', { name: 'بستن تیکت', exact: true }).click()
    await page.getByRole('button', { name: 'تأیید بستن تیکت' }).click()
    await page.getByRole('radio', { name: '۵ ستاره' }).check()
    await page.getByLabel('نظر شما').fill('راهنمایی دقیق بود')
    await page.getByRole('button', { name: 'ثبت بازخورد' }).click()
    await expect(page.getByText('بازخورد ذخیره شد.')).toBeVisible()
    await page.getByRole('button', { name: 'بازگشایی تیکت' }).click()
    await expect(page.getByText('تیکت دوباره باز شد.')).toBeVisible()
    await expect(page.getByText('چرخهٔ ۱ · ۵ ستاره')).toBeVisible()
    await staff.goto('/app/notifications')
    await expect(staff.getByRole('heading', { name: 'اعلان‌ها' })).toBeVisible()
    await expect(staff.getByRole('link', { name: 'تیکت دوباره باز شد' }).first()).toBeVisible()
    await staff.getByRole('button', { name: 'خواندن همه' }).click()
    await staff.getByLabel('فقط خوانده‌نشده‌ها').check()
    await expect(staff.getByText('اعلانی برای نمایش وجود ندارد.')).toBeVisible()
  } finally { await context.close() }
})
