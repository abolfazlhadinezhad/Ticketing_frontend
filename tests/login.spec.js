import { expect, test } from '@playwright/test'
import process from 'node:process'

const demoPassword = process.env.TICKETING_DEMO_PASSWORD
const adminPassword = process.env.TICKETING_E2E_ADMIN_PASSWORD
const adminEntry = process.env.TICKETING_E2E_ADMIN_ENTRY

test('mobile sign-in shows exactly two public roles with their own credential fields', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/login')
  const roles = [
    { name: 'دانشجو', label: 'شماره دانشجویی', field: 'student_id' },
    { name: 'پشتیبان', label: 'شناسه پشتیبان', field: 'supporter_code' },
  ]
  await expect(page.getByRole('radio')).toHaveCount(roles.length)
  await expect(page.getByText('مدیر سامانه')).toHaveCount(0)
  for (const role of roles) {
    await page.getByRole('radio', { name: role.name, exact: true }).press('Space')
    await expect(page.getByRole('textbox', { name: role.label })).toHaveAttribute('name', role.field)
    await expect(page.locator('input[autocomplete="username"]')).toHaveCount(1)
    await expect(page.getByLabel('رمز عبور', { exact: true })).toHaveAttribute('type', 'password')
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

async function expectAdminDenied(page, authenticated) {
  const response = await page.goto('/app/admin/analytics')
  if (response.status() === 403 || authenticated) {
    await expect(page.getByText('حساب شما به این بخش دسترسی ندارد.')).toBeVisible()
  } else {
    await expect(page).toHaveURL(/\/login$/)
  }
  await expect(page.getByRole('heading', { name: 'داشبورد مدیریت' })).toHaveCount(0)
}

test.describe('university sign-in against the backend', () => {
  test.skip(!demoPassword, 'Seed the development accounts and set TICKETING_DEMO_PASSWORD.')

  test('student signs in with Persian digits and the real session cookie', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('navigation', { name: 'ناوبری اصلی' }).getByRole('link', { name: 'ثبت تیکت' }).click()
    await expect(page).toHaveURL(/\/login$/)
    await expect(page.getByRole('radio', { name: 'دانشجو', exact: true })).toBeChecked()
    await page.getByRole('textbox', { name: 'شماره دانشجویی' }).fill('۰۰۰۰۰۰۰۰۰۱')
    await page.getByLabel('رمز عبور', { exact: true }).fill(demoPassword)
    await page.getByRole('button', { name: 'ورود به حساب' }).click()
    await expect(page.getByRole('heading', { name: 'ثبت تیکت جدید' })).toBeVisible()
    const refresh = (await page.context().cookies()).find(({ name }) => name === 'ticketing_refresh')
    expect(refresh).toMatchObject({ httpOnly: true, sameSite: 'Lax', path: '/api/v1/auth/' })
    await expect(page.getByRole('navigation', { name: 'پنل کاربری' }).getByText('داشبورد مدیریت')).toHaveCount(0)
    const workspaceTicketLink = page.getByRole('banner').getByRole('link', { name: 'ثبت تیکت' })
    await expect(workspaceTicketLink).toHaveAttribute('href', '/app/tickets/new')
    await workspaceTicketLink.click()
    await expect(page.getByRole('heading', { name: 'ثبت تیکت جدید' })).toBeVisible()

    await page.setViewportSize({ width: 320, height: 800 })
    await page.goto('/')
    const publicTicketLink = page.getByRole('navigation', { name: 'ناوبری اصلی' }).getByRole('link', { name: 'ثبت تیکت' })
    await expect(publicTicketLink).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    await publicTicketLink.click()
    await expect(page.getByRole('heading', { name: 'ثبت تیکت جدید' })).toBeVisible()
    await expectAdminDenied(page, true)
  })

  test('supporter signs in with a roster code and can refresh and log out', async ({ page }) => {
    await page.goto('/login')
    await page.getByRole('radio', { name: 'پشتیبان', exact: true }).press('Space')
    await page.getByRole('textbox', { name: 'شناسه پشتیبان' }).fill('demo-it')
    await page.getByLabel('رمز عبور', { exact: true }).fill(demoPassword)
    await page.getByRole('button', { name: 'ورود به حساب' }).click()
    await expect(page.getByRole('heading', { name: 'پنل پشتیبان' })).toBeVisible()
    await expect(page.getByText('پشتیبان آزمایشی فناوری اطلاعات')).toBeVisible()
    const oldRefresh = (await page.context().cookies()).find(({ name }) => name === 'ticketing_refresh').value
    await page.reload()
    await expect(page.getByRole('heading', { name: 'پنل پشتیبان' })).toBeVisible()
    const newRefresh = (await page.context().cookies()).find(({ name }) => name === 'ticketing_refresh').value
    expect(newRefresh).not.toEqual(oldRefresh)
    await page.goto('/')
    await expect(page.getByRole('link', { name: 'پنل کاربری' })).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'ناوبری اصلی' }).getByRole('link', { name: 'ثبت تیکت' })).toHaveCount(0)
    await page.getByRole('link', { name: 'پنل کاربری' }).click()
    await expect(page.getByRole('banner').getByRole('link', { name: 'ثبت تیکت' })).toHaveCount(0)
    await page.getByRole('button', { name: 'خروج', exact: true }).click()
    await expect(page).toHaveURL(/\/login$/)
    await page.goto('/app')
    await expect(page).toHaveURL(/\/login$/)
  })

  test('shows validation and backend rejection without leaving login', async ({ page }) => {
    await page.goto('/login')
    await page.getByRole('textbox', { name: 'شماره دانشجویی' }).fill('۱۲۳')
    await page.getByLabel('رمز عبور', { exact: true }).fill('wrong-for-test')
    await page.getByRole('button', { name: 'ورود به حساب' }).click()
    await expect(page.getByText('شماره دانشجویی باید دقیقاً ۱۰ رقم باشد.')).toBeVisible()
    await page.getByRole('textbox', { name: 'شماره دانشجویی' }).fill('۰۰۰۰۰۰۰۰۰۱')
    await page.getByRole('button', { name: 'ورود به حساب' }).click()
    await expect(page.locator('form').getByRole('alert')).toContainText('شناسه یا رمز عبور درست نیست')
    await expect(page).toHaveURL(/\/login$/)
  })

  test('guest cannot open the protected administrator destination', async ({ page }) => {
    await expectAdminDenied(page, false)
  })

  test('administrator signs in through the private entry and logs out of both consoles', async ({ page }) => {
    test.skip(!adminPassword || !adminEntry, 'Configure the private integration inputs.')
    await expectAdminDenied(page, false)
    try {
      const response = await page.goto(adminEntry)
      expect(response.status()).toBe(200)
      expect(response.headers()['referrer-policy']).toBe('no-referrer')
      await expect(page.getByRole('heading', { name: 'ورود مدیر کل سامانه' })).toBeVisible()
      await expect(page.getByRole('radio')).toHaveCount(0)
      await page.getByRole('textbox', { name: 'نام کاربری' }).fill('demo-admin')
      const password = page.getByLabel('رمز عبور', { exact: true })
      await password.fill(adminPassword)
      await page.getByRole('button', { name: 'نمایش', exact: true }).click()
      await expect(password).toHaveAttribute('type', 'text')
      await page.getByRole('button', { name: 'پنهان', exact: true }).click()
      await expect(password).toHaveAttribute('type', 'password')
      await page.getByRole('button', { name: 'ورود به پنل مدیریت' }).click()
      await expect(page).toHaveURL(/\/app\/admin\/analytics$/)
    } catch {
      await page.close()
      throw new Error('Private administrator entry did not complete successfully.')
    }
    await expect(page.getByRole('heading', { name: 'داشبورد مدیریت' })).toBeVisible()
    await expect(page.getByRole('banner').getByRole('link', { name: 'ثبت تیکت' })).toHaveCount(0)
    await expect(page.getByRole('heading', { name: 'توزیع وضعیت تیکت‌ها' })).toBeVisible()
    await page.getByRole('button', { name: 'هفت روز اخیر' }).click()
    await expect(page.getByRole('button', { name: 'هفت روز اخیر' })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('heading', { name: 'بازخورد دانشجویان' })).toBeVisible()
    for (const width of [390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    }
    const native = await page.request.get('/admin/')
    expect(native.status()).toBe(200)
    await page.getByRole('button', { name: 'خروج', exact: true }).click()
    await expect(page).toHaveURL(/\/login$/)
    expect((await page.request.get('/admin/')).status()).toBe(404)
    await expectAdminDenied(page, false)
  })

  test('supporter receives the supporter workspace', async ({ page }) => {
    await page.goto('/login')
    await page.getByRole('radio', { name: 'پشتیبان', exact: true }).press('Space')
    await page.getByRole('textbox', { name: 'شناسه پشتیبان' }).fill('DEMO-EDU')
    await page.getByLabel('رمز عبور', { exact: true }).fill(demoPassword)
    await page.getByRole('button', { name: 'ورود به حساب' }).click()
    await expect(page.getByRole('heading', { name: 'پنل پشتیبان' })).toBeVisible()
    await expectAdminDenied(page, true)
  })

  test('supporter can change password and must sign in again', async ({ page }) => {
    const newPassword = `${demoPassword}-changed!`
    async function signInSupporter(password) {
      await page.getByRole('radio', { name: 'پشتیبان', exact: true }).press('Space')
      await page.getByRole('textbox', { name: 'شناسه پشتیبان' }).fill('DEMO-EDU')
      await page.getByLabel('رمز عبور', { exact: true }).fill(password)
      await page.getByRole('button', { name: 'ورود به حساب' }).click()
      await expect(page.getByRole('heading', { name: 'پنل پشتیبان' })).toBeVisible()
    }

    await page.goto('/login')
    await signInSupporter(demoPassword)
    await page.getByRole('link', { name: 'تغییر رمز عبور' }).click()
    await page.getByLabel('رمز فعلی', { exact: true }).fill(demoPassword)
    await page.getByLabel('رمز جدید', { exact: true }).fill(newPassword)
    await page.getByLabel('تکرار رمز جدید', { exact: true }).fill(newPassword)
    const saved = page.waitForResponse((response) => response.url().endsWith('/auth/password/change/'))
    await page.getByRole('button', { name: 'ذخیرهٔ رمز جدید' }).click()
    expect((await saved).status()).toBe(204)

    try {
      await expect(page).toHaveURL(/\/login$/)
      await signInSupporter(newPassword)
    } finally {
      const csrf = await page.request.get('/api/v1/auth/csrf/')
      const { csrf_token: csrfToken } = await csrf.json()
      const login = await page.request.post('/api/v1/auth/login/', {
        headers: { 'X-CSRFToken': csrfToken },
        data: { login_type: 'SUPPORTER', supporter_code: 'DEMO-EDU', password: newPassword },
      })
      expect(login.status()).toBe(200)
      const { access, csrf_token: updatedCsrf } = await login.json()
      const restore = await page.request.post('/api/v1/auth/password/change/', {
        headers: { 'X-CSRFToken': updatedCsrf, Authorization: `Bearer ${access}` },
        data: { current_password: newPassword, new_password: demoPassword },
      })
      expect(restore.status()).toBe(204)
    }
  })
})
