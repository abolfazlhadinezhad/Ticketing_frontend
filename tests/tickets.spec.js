import { expect, test } from '@playwright/test'
import process from 'node:process'

const password = process.env.TICKETING_DEMO_PASSWORD
test.use({ actionTimeout: 5000 })

async function signIn(page, supporter = '') {
  await page.goto('/login')
  if (supporter) {
    await page.getByRole('radio', { name: 'پشتیبان', exact: true }).press('Space')
    await page.getByRole('textbox', { name: 'شناسه پشتیبان' }).fill(supporter)
  } else {
    await page.getByRole('textbox', { name: 'شماره دانشجویی' }).fill('۰۰۰۰۰۰۰۰۰۱')
  }
  await page.getByLabel('رمز عبور', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'ورود به حساب' }).click()
  await expect(page.getByRole('heading', { name: supporter ? 'پنل پشتیبان' : 'پنل دانشجو' })).toBeVisible()
}

test('creates a routed ticket, exchanges messages and transfers access on the live backend', async ({ browser, page }) => {
  test.skip(!password, 'Seed demo accounts and the ticket catalog.')
  const supporterContext = await browser.newContext()
  const destinationContext = await browser.newContext()
  const subject = 'درخواست آزمایشی ' + Date.now()
  try {
    await page.setViewportSize({ width: 390, height: 844 })
    await signIn(page)
    await page.getByRole('link', { name: 'ثبت تیکت جدید', exact: true }).first().click()
    await page.getByRole('combobox', { name: 'سامانه', exact: true }).selectOption({ label: 'سامانه فناوری اطلاعات' })
    await page.getByRole('button', { name: 'ادامه' }).click()
    await page.getByRole('combobox', { name: 'بخش', exact: true }).selectOption({ label: 'حساب کاربری' })
    await expect(page.getByRole('list', { name: 'مراحل ثبت' }).getByText('زیربخش')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'ادامه' })).toBeEnabled()
    await page.getByRole('button', { name: 'ادامه' }).click()
    await expect(page.getByRole('combobox', { name: 'پشتیبان', exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'ادامه' }).click()
    await page.getByLabel('عنوان', { exact: true }).fill(subject)
    await page.getByLabel('شرح درخواست').fill('شرح کامل درخواست ثبت‌شده')
    await page.getByRole('combobox', { name: 'اولویت', exact: true }).selectOption('URGENT')
    await page.getByLabel('پیوست‌ها').setInputFiles('src/assets/campus.jpg')
    await expect(page.getByText('campus.jpg')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    await page.getByRole('button', { name: 'ادامه' }).click()
    await page.getByRole('button', { name: 'ثبت نهایی تیکت' }).click()
    await expect(page.getByRole('heading', { name: subject })).toBeVisible()
    await expect(page.getByText(/TK-[A-F0-9]+/)).toBeVisible()
    const detailUrl = page.url()
    const downloadStarted = page.waitForEvent('download')
    await page.getByRole('button', { name: 'دانلود campus.jpg' }).click()
    expect((await downloadStarted).suggestedFilename()).toBe('campus.jpg')

    const supporter = await supporterContext.newPage()
    await signIn(supporter, 'DEMO-IT')
    await supporter.getByRole('link', { name: 'صندوق تیکت‌ها' }).click()
    await supporter.getByLabel('شماره یا عنوان تیکت').fill(subject)
    await supporter.getByRole('combobox', { name: 'اولویت', exact: true }).selectOption('URGENT')
    await supporter.getByRole('combobox', { name: 'وضعیت', exact: true }).selectOption('OPEN')
    await supporter.getByRole('button', { name: 'اعمال فیلترها' }).click()
    await supporter.getByRole('heading', { name: subject }).click()
    await supporter.getByRole('combobox', { name: 'اولویت', exact: true }).selectOption('HIGH')
    await supporter.getByRole('button', { name: 'ذخیرهٔ اولویت' }).click()
    await expect(supporter.getByText('اولویت تغییر کرد.')).toBeVisible()
    await supporter.getByLabel('متن پیام').fill('لطفاً اطلاعات تکمیلی بفرستید.')
    await supporter.getByRole('button', { name: 'ارسال پیام' }).click()
    await expect(supporter.getByText('منتظر پاسخ دانشجو', { exact: true }).first()).toBeVisible()

    await page.reload()
    await expect(page.getByText('لطفاً اطلاعات تکمیلی بفرستید.')).toBeVisible()
    await page.getByLabel('متن پیام').fill('اطلاعات تکمیلی دانشجو')
    await page.getByRole('button', { name: 'ارسال پیام' }).click()
    await expect(page.getByText('اطلاعات تکمیلی دانشجو')).toBeVisible()

    await supporter.getByRole('button', { name: 'انتقال تیکت', exact: true }).click()
    await supporter.getByRole('combobox', { name: 'سامانه', exact: true }).selectOption({ label: 'سامانه گلستان' })
    await supporter.getByRole('combobox', { name: 'بخش', exact: true }).selectOption({ label: 'انتخاب واحد' })
    await supporter.getByRole('combobox', { name: 'زیربخش', exact: true }).selectOption({ label: 'پیش‌نیاز دروس' })
    await supporter.getByRole('combobox', { name: 'پشتیبان', exact: true }).selectOption({ label: 'نرگس محمدی' })
    await supporter.getByLabel('دلیل انتقال').fill('مربوط به آموزش است')
    await supporter.getByRole('button', { name: 'انتقال به مقصد' }).click()
    await expect(supporter.getByText('تیکت به مقصد جدید منتقل شد.')).toBeVisible()
    await supporter.goto(detailUrl)
    await expect(supporter.getByRole('alert')).toContainText('تیکت در دسترس نیست')

    const destination = await destinationContext.newPage()
    await signIn(destination, 'DEMO-EDU')
    await destination.goto(detailUrl)
    await expect(destination.getByRole('heading', { name: subject })).toBeVisible()
    await expect(destination.getByText(/مربوط به آموزش است/)).toBeVisible()
    await page.reload()
    await expect(page.getByRole('heading', { name: subject })).toBeVisible()
    await page.getByRole('button', { name: 'بستن تیکت', exact: true }).click()
    await page.getByRole('button', { name: 'تأیید بستن تیکت' }).click()
    await expect(page.getByText('تیکت بسته شد.')).toBeVisible()
    await expect(page.getByRole('button', { name: 'ارسال پیام' })).toHaveCount(0)
  } finally {
    await supporterContext.close()
    await destinationContext.close()
  }
})

test('supporter cannot open the ticket creation form', async ({ page }) => {
  test.skip(!password, 'Seed demo accounts and the ticket catalog.')
  await signIn(page, 'DEMO-IT')
  await expect(page.getByRole('link', { name: 'ثبت تیکت جدید', exact: true })).toHaveCount(0)
  await page.goto('/app/tickets/new')
  await expect(page).toHaveURL(/\/app\/tickets$/)
  await expect(page.getByRole('heading', { name: 'صندوق ورودی', exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: 'ثبت تیکت جدید', exact: true })).toHaveCount(0)
})
