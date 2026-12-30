import { expect, test } from '@playwright/test'
import process from 'node:process'

const demoPassword = process.env.TICKETING_DEMO_PASSWORD
const adminPassword = process.env.TICKETING_E2E_ADMIN_PASSWORD
const adminEntry = process.env.TICKETING_E2E_ADMIN_ENTRY

test('mobile sign-in shows exactly two public roles with their own credential fields', async ({
  page,
}) => {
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
    await expect(page.getByRole('textbox', { name: role.label })).toHaveAttribute(
      'name',
      role.field,
    )
    await expect(page.locator('input[autocomplete="username"]')).toHaveCount(1)
    await expect(page.getByLabel('رمز عبور', { exact: true })).toHaveAttribute('type', 'password')
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
})

test('an existing administrator session leaves the React workspace', async ({ page }) => {
  await page.route('**/api/v1/auth/csrf/', (route) =>
    route.fulfill({ json: { csrf_token: 'test' } }),
  )
  await page.route('**/api/v1/auth/refresh/', (route) =>
    route.fulfill({ json: { user: { role: 'ADMIN' } } }),
  )
  await page.route('**/admin/', (route) =>
    route.fulfill({ contentType: 'text/html', body: 'مدیریت' }),
  )
  await page.goto('/app')
  await expect(page).toHaveURL(/\/admin\/$/)
  await expect(page.getByText('پنل مدیر')).toHaveCount(0)
})

async function expectAdminDenied(page) {
  const response = await page.goto('/app/admin/analytics')
  expect(response.status()).toBe(404)
}

test.describe('university sign-in against the backend', () => {
  test.skip(!demoPassword, 'Seed the development accounts and set TICKETING_DEMO_PASSWORD.')

  test('student signs in with Persian digits and the real session cookie', async ({ page }) => {
    await page.goto('/')
    await page
      .getByRole('navigation', { name: 'ناوبری اصلی' })
      .getByRole('link', { name: 'ثبت تیکت' })
      .click()
    await expect(page).toHaveURL(/\/login$/)
    await expect(page.getByRole('radio', { name: 'دانشجو', exact: true })).toBeChecked()
    await page.getByRole('textbox', { name: 'شماره دانشجویی' }).fill('۰۰۰۰۰۰۰۰۰۱')
    await page.getByLabel('رمز عبور', { exact: true }).fill(demoPassword)
    await page.getByRole('button', { name: 'ورود به حساب' }).click()
    await expect(page.getByRole('heading', { name: 'ثبت تیکت جدید' })).toBeVisible()
    const refresh = (await page.context().cookies()).find(
      ({ name }) => name === 'ticketing_refresh',
    )
    expect(refresh).toMatchObject({ httpOnly: true, sameSite: 'Lax', path: '/api/v1/auth/' })
    await expect(
      page.getByRole('navigation', { name: 'پنل کاربری' }).getByText('داشبورد مدیریت'),
    ).toHaveCount(0)
    const workspaceTicketLink = page.getByRole('banner').getByRole('link', { name: 'ثبت تیکت' })
    await expect(workspaceTicketLink).toHaveAttribute('href', '/app/tickets/new')
    await workspaceTicketLink.click()
    await expect(page.getByRole('heading', { name: 'ثبت تیکت جدید' })).toBeVisible()

    await page.setViewportSize({ width: 320, height: 800 })
    await page.goto('/')
    const publicTicketLink = page
      .getByRole('navigation', { name: 'ناوبری اصلی' })
      .getByRole('link', { name: 'ثبت تیکت' })
    await expect(publicTicketLink).toBeVisible()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true)
    await publicTicketLink.click()
    await expect(page.getByRole('heading', { name: 'ثبت تیکت جدید' })).toBeVisible()
    await expectAdminDenied(page)
  })

  test('supporter signs in with a roster code and can refresh and log out', async ({ page }) => {
    await page.goto('/login')
    await page.getByRole('radio', { name: 'پشتیبان', exact: true }).press('Space')
    await page.getByRole('textbox', { name: 'شناسه پشتیبان' }).fill('demo-it')
    await page.getByLabel('رمز عبور', { exact: true }).fill(demoPassword)
    await page.getByRole('button', { name: 'ورود به حساب' }).click()
    await expect(page.getByRole('heading', { name: 'پنل پشتیبان' })).toBeVisible()
    await expect(page.getByRole('main').getByText('سینا کریمی')).toBeVisible()
    const oldRefresh = (await page.context().cookies()).find(
      ({ name }) => name === 'ticketing_refresh',
    ).value
    await page.reload()
    await expect(page.getByRole('heading', { name: 'پنل پشتیبان' })).toBeVisible()
    const newRefresh = (await page.context().cookies()).find(
      ({ name }) => name === 'ticketing_refresh',
    ).value
    expect(newRefresh).not.toEqual(oldRefresh)
    await page.goto('/')
    await expect(page.getByRole('link', { name: 'پنل کاربری' })).toBeVisible()
    await expect(
      page.getByRole('navigation', { name: 'ناوبری اصلی' }).getByRole('link', { name: 'ثبت تیکت' }),
    ).toHaveCount(0)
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
    await expect(page.locator('form').getByRole('alert')).toContainText(
      'شناسه یا رمز عبور درست نیست',
    )
    await expect(page).toHaveURL(/\/login$/)
  })

  test('guest cannot open the protected administrator destination', async ({ page }) => {
    await expectAdminDenied(page)
  })

  test('administrator signs in through the private entry and uses only Django admin', async ({
    page,
  }) => {
    test.skip(!adminPassword || !adminEntry, 'Configure the private integration inputs.')
    await expectAdminDenied(page)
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
      await expect(page).toHaveURL(/\/admin\/$/)
    } catch {
      await page.close()
      throw new Error('Private administrator entry did not complete successfully.')
    }
    await expect(page.locator('link[rel="icon"]').first()).toHaveAttribute(
      'href',
      /university-mark/,
    )
    await expect(page.getByText('افزودن پاسخ آماده', { exact: true }).first()).toBeVisible()
    await expect(page.getByRole('link', { name: 'ثبت تیکت', exact: true }).first()).toBeVisible()
    await page.goto('/app')
    await expect(page).toHaveURL(/\/login$/)
    await page.goto('/admin/')
    await page.getByRole('link', { name: 'گزارش پشتیبانی' }).click()
    await expect(page.getByRole('heading', { name: 'گزارش پشتیبانی' })).toBeVisible()
    const csrf = await page.locator('input[name="csrfmiddlewaretoken"]').first().inputValue()
    await page.request.post('/admin/logout/', { form: { csrfmiddlewaretoken: csrf } })
    expect((await page.request.get('/admin/')).status()).toBe(404)
    await expectAdminDenied(page)
  })

  test('supporter receives the supporter workspace', async ({ page }) => {
    await page.goto('/login')
    await page.getByRole('radio', { name: 'پشتیبان', exact: true }).press('Space')
    await page.getByRole('textbox', { name: 'شناسه پشتیبان' }).fill('DEMO-EDU')
    await page.getByLabel('رمز عبور', { exact: true }).fill(demoPassword)
    await page.getByRole('button', { name: 'ورود به حساب' }).click()
    await expect(page.getByRole('heading', { name: 'پنل پشتیبان' })).toBeVisible()
    await expectAdminDenied(page)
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
    const saved = page.waitForResponse((response) =>
      response.url().endsWith('/auth/password/change/'),
    )
    await page.getByRole('button', { name: 'ذخیرهٔ رمز جدید' }).click()
    expect((await saved).status()).toBe(204)

    try {
      await expect(page).toHaveURL(/\/login$/)
      await expect(page.getByText('رمز عبور تغییر کرد. با رمز جدید وارد شوید.')).toBeVisible()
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

test('session retry restores the workspace and an invalid token returns to login', async ({ page }) => {
  let refreshes = 0
  await page.route('**/api/v1/auth/csrf/', (route) =>
    route.fulfill({ json: { csrf_token: 'test' } }),
  )
  await page.route('**/api/v1/auth/refresh/', (route) => {
    refreshes += 1
    if (refreshes === 1) return route.abort()
    return route.fulfill({
      json: {
        access: 'test-token',
        user: { id: 'student', role: 'STUDENT', display_name: 'دانشجو', capabilities: {} },
      },
    })
  })
  await page.route('**/api/v1/notifications/unread-count/', (route) =>
    route.fulfill({ json: { unread_count: 0 } }),
  )
  await page.route('**/api/v1/tickets/overview/', (route) =>
    route.fulfill({ json: { total: 0, open: 0, closed: 0 } }),
  )
  await page.route('**/api/v1/tickets/?*', (route) =>
    route.fulfill({ json: { count: 0, results: [] } }),
  )
  await page.route('**/api/v1/notifications/?*', (route) =>
    route.fulfill({ status: 401, json: { code: 'invalid_token' } }),
  )

  await page.goto('/app')
  await page.getByRole('button', { name: 'تلاش دوباره' }).click()
  await expect(page.getByRole('heading', { name: 'پنل دانشجو' })).toBeVisible()
  await page.getByRole('link', { name: 'اعلان‌ها' }).click()
  await expect(page).toHaveURL(/\/login$/)
  await expect(page.getByRole('button', { name: 'ورود به حساب' })).toBeVisible()
  expect(refreshes).toBe(2)
})
