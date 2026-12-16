import { expect, test } from '@playwright/test'
import process from 'node:process'

const demoPassword = process.env.TICKETING_DEMO_PASSWORD
const adminPassword = process.env.TICKETING_E2E_ADMIN_PASSWORD

test.describe('university sign-in against the backend', () => {
  test.skip(!demoPassword, 'Seed the development accounts and set TICKETING_DEMO_PASSWORD.')

  test('student signs in with Persian digits and the real session cookie', async ({ page }) => {
    await page.goto('/login')
    await page.getByRole('textbox', { name: 'شماره دانشجویی' }).fill('۰۰۰۰۰۰۰۰۰۱')
    await page.getByLabel('رمز عبور', { exact: true }).fill(demoPassword)
    await page.getByRole('button', { name: 'ورود به حساب' }).click()
    await expect(page.getByRole('heading', { name: 'پنل دانشجو' })).toBeVisible()
    await expect(page.getByText('دانشجوی آزمایشی')).toBeVisible()
    const refresh = (await page.context().cookies()).find(({ name }) => name === 'ticketing_refresh')
    expect(refresh).toMatchObject({ httpOnly: true, sameSite: 'Lax', path: '/api/v1/auth/' })
    await expect(page.getByRole('navigation', { name: 'پنل کاربری' }).getByText('داشبورد مدیریت')).toHaveCount(0)
    await page.goto('/app/admin/analytics')
    await expect(page.getByRole('alert')).toContainText('حساب شما به این بخش دسترسی ندارد')
  })

  test('professor can select their account and sign in', async ({ page }) => {
    await page.goto('/login')
    await page.getByRole('radio', { name: 'استاد', exact: true }).press('Space')
    await page.getByRole('textbox', { name: 'کد استادی' }).fill('demo-01')
    await page.getByLabel('رمز عبور', { exact: true }).fill(demoPassword)
    await page.getByRole('button', { name: 'ورود به حساب' }).click()
    await expect(page.getByRole('heading', { name: 'پنل استاد' })).toBeVisible()
    await expect(page.getByText('استاد آزمایشی')).toBeVisible()
    const oldRefresh = (await page.context().cookies()).find(({ name }) => name === 'ticketing_refresh').value
    await page.reload()
    await expect(page.getByRole('heading', { name: 'پنل استاد' })).toBeVisible()
    const newRefresh = (await page.context().cookies()).find(({ name }) => name === 'ticketing_refresh').value
    expect(newRefresh).not.toEqual(oldRefresh)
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

  test('guest is redirected from a protected destination', async ({ page }) => {
    await page.goto('/app/admin/analytics')
    await expect(page).toHaveURL(/\/login$/)
  })

  test('administrator returns to their protected destination', async ({ page }) => {
    test.skip(!adminPassword, 'Set TICKETING_E2E_ADMIN_PASSWORD for demo-admin.')
    await page.goto('/app/admin/analytics')
    await expect(page).toHaveURL(/\/login$/)
    await page.getByRole('radio', { name: 'مدیر', exact: true }).press('Space')
    await page.getByRole('textbox', { name: 'نام کاربری' }).fill('demo-admin')
    await page.getByLabel('رمز عبور', { exact: true }).fill(adminPassword)
    await page.getByRole('button', { name: 'ورود به حساب' }).click()
    await expect(page).toHaveURL(/\/app\/admin\/analytics$/)
    await expect(page.getByRole('heading', { name: 'داشبورد مدیریت' })).toBeVisible()
  })

  test('supporter receives the supporter workspace', async ({ page }) => {
    await page.goto('/login')
    await page.getByRole('radio', { name: 'پشتیبان', exact: true }).press('Space')
    await page.getByRole('textbox', { name: 'نام کاربری' }).fill('demo-support')
    await page.getByLabel('رمز عبور', { exact: true }).fill(demoPassword)
    await page.getByRole('button', { name: 'ورود به حساب' }).click()
    await expect(page.getByRole('heading', { name: 'پنل پشتیبان' })).toBeVisible()
  })
})
