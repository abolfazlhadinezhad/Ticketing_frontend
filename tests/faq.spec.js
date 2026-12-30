import { expect, test } from '@playwright/test'
import { Buffer } from 'node:buffer'
import process from 'node:process'

const faqPath = '/faq/reporting-a-technical-problem'
const technicalQuestion = 'برای گزارش مشکل یک سامانه چه جزئیاتی لازم است؟'
const password = process.env.TICKETING_DEMO_PASSWORD

test('shows three real featured questions at once and links to the full archive on mobile', async ({ page }) => {
  await page.goto('/')
  const featured = page.getByRole('region', { name: 'سؤالات منتخب' })
  const cards = featured.getByRole('article')
  await expect(cards).toHaveCount(3)
  await expect(featured.getByRole('heading', { name: technicalQuestion })).toBeVisible()

  await page.setViewportSize({ width: 360, height: 800 })
  await expect(cards).toHaveCount(3)
  await featured.getByRole('link', { name: 'مشاهدهٔ همهٔ سؤالات متداول' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'آرشیو سؤالات متداول' })).toBeVisible()
})

test('fills featured slots with published questions without repeating a card', async ({ page }) => {
  await page.route('**/api/v1/faq/posts/featured/?page_size=3', async (route) => {
    const response = await route.fetch()
    const data = await response.json()
    await route.fulfill({ response, json: { ...data, results: data.results.slice(0, 1) } })
  })
  await page.goto('/')
  const questions = page.getByRole('region', { name: 'سؤالات منتخب' }).getByRole('heading', { level: 3 })
  await expect(questions).toHaveCount(3)
  expect(new Set(await questions.allTextContents()).size).toBe(3)
})

test('filters and searches the archive, retrieves a detail and handles a missing post', async ({ page }) => {
  await page.goto('/faq')
  await expect(page.getByRole('heading', { level: 1, name: 'آرشیو سؤالات متداول' })).toBeVisible()
  await page.getByLabel('دسته‌بندی').selectOption('technology')
  await expect(page.getByRole('heading', { name: technicalQuestion })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'برای طرح یک سؤال آموزشی از کجا شروع کنم؟' })).toHaveCount(0)
  await page.getByRole('searchbox').fill('مرورگر')
  await page.getByRole('button', { name: 'جست‌وجو', exact: true }).click()
  await expect(page).toHaveURL(/\/search\?/)

  await expect(page.getByRole('heading', { level: 1, name: 'نتایج جست‌وجو' })).toBeVisible()
  await page.getByRole('link', { name: technicalQuestion }).click()
  await expect(page).toHaveURL(new RegExp(faqPath + '$'))
  await expect(page.getByText('نام سامانه و کاری را که هنگام خطا انجام می‌دادید', { exact: false })).toBeVisible()
  await expect(page.getByRole('link', { name: 'ورود برای مشارکت' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'ارسال پاسخ' })).toHaveCount(0)

  await page.goto('/search?q=zero-match-34816')
  await expect(page.getByText('سؤالی با این معیارها پیدا نشد.')).toBeVisible()
  await page.goto('/faq/missing-test-question')
  await expect(page.getByRole('alert')).toHaveText('محتوای موردنظر پیدا نشد یا دیگر در دسترس نیست.')
})

test('shows loading and handles a backend network error with a real retry', async ({ page }) => {
  const pattern = '**/api/v1/faq/posts/?page=*'
  let proceed
  const pause = new Promise((resolve) => { proceed = resolve })
  await page.route(pattern, async (route) => {
    await pause
    await route.abort()
  })
  await page.goto('/faq')
  await expect(page.getByText('در حال دریافت فهرست سؤالات…')).toBeVisible()
  proceed()
  await expect(page.getByRole('alert')).toContainText('ارتباط با سامانه برقرار نشد')
  await page.unroute(pattern)
  await page.getByRole('button', { name: 'تلاش دوباره' }).click()
  await expect(page.getByRole('heading', { level: 3 }).first()).toBeVisible()
})

async function login(page, role) {
  await page.goto(faqPath)
  await page.getByRole('link', { name: 'ورود برای مشارکت' }).click()
  if (role === 'supporter') {
    await page.getByRole('radio', { name: 'پشتیبان', exact: true }).press('Space')
    await page.getByRole('textbox', { name: 'شناسه پشتیبان' }).fill('DEMO-IT')
  } else {
    await page.getByRole('textbox', { name: 'شماره دانشجویی' }).fill('۰۰۰۰۰۰۰۰۰۱')
  }
  await page.getByLabel('رمز عبور', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'ورود به حساب' }).click()
  await expect(page).toHaveURL(new RegExp(faqPath + '$'))
}

test('moderates a student reply, uploads an official attachment, and toggles a real vote', async ({ browser, page }) => {
  test.skip(!password, 'Seed the development accounts and set TICKETING_DEMO_PASSWORD.')
  const supporterContext = await browser.newContext({ acceptDownloads: true })
  const guestContext = await browser.newContext()
  const stamp = Date.now()
  const studentBody = 'پاسخ دانشجو در انتظار بررسی ' + stamp
  const officialBody = 'راهنمای رسمی آزمایشی ' + stamp
  try {
    await login(page, 'student')
    await page.getByRole('button', { name: 'ارسال پاسخ' }).click()
    await expect(page.getByRole('alert')).toContainText('متن پاسخ را وارد کنید.')
    await expect(page.getByLabel('پیوست پاسخ')).toBeVisible()
    await page.getByLabel('پیوست پاسخ').setInputFiles({
      name: 'bad.txt', mimeType: 'text/plain', buffer: Buffer.from('unsupported'),
    })
    await expect(page.getByRole('alert').filter({ hasText: 'پسوند یا حجم' })).toBeVisible()
    await page.getByRole('textbox', { name: 'متن پاسخ' }).fill(studentBody)
    await page.getByRole('button', { name: 'ارسال پاسخ' }).click()
    await expect(page.getByText('پاسخ شما ثبت شد و در انتظار بررسی مدیر است.')).toBeVisible()
    const own = page.getByRole('region', { name: 'پاسخ‌های منتشرنشدهٔ شما' })
    await expect(own.getByText(studentBody)).toBeVisible()
    await expect(own.getByText('در انتظار بررسی', { exact: true }).first()).toBeVisible()
    await expect(page.getByRole('region', { name: 'پاسخ‌ها', exact: true }).getByText(studentBody)).toHaveCount(0)

    const supporter = await supporterContext.newPage()
    await login(supporter, 'supporter')
    await supporter.getByRole('textbox', { name: 'متن پاسخ' }).fill(officialBody)
    await supporter.getByLabel('پیوست پاسخ').setInputFiles('src/assets/campus.jpg')
    await expect(supporter.getByRole('list', { name: 'پیش‌نمایش پیوست‌ها' }).getByText('campus.jpg')).toBeVisible()
    await supporter.getByRole('button', { name: 'ارسال پاسخ' }).click()
    await expect(supporter.getByText('پاسخ رسمی شما منتشر شد.')).toBeVisible()
    const official = supporter.getByRole('article').filter({ hasText: officialBody })
    await expect(official.getByText('پاسخ رسمی پشتیبان', { exact: false })).toBeVisible()
    await expect(official.getByRole('button', { name: 'رأی مثبت' })).toHaveCount(0)
    const downloadStarted = supporter.waitForEvent('download')
    await official.getByRole('link', { name: /campus.jpg/ }).click()
    expect((await downloadStarted).suggestedFilename()).toBe('campus.jpg')

    const guest = await guestContext.newPage()
    await guest.goto(faqPath)
    await expect(guest.getByText(officialBody)).toBeVisible()
    await expect(guest.getByText(studentBody)).toHaveCount(0)
    const guestCard = guest.getByRole('article').filter({ hasText: officialBody })
    const guestVote = guestCard.getByRole('button', { name: 'رأی مثبت' })
    await expect(guest.getByText('برای ثبت پاسخ وارد سامانه شوید.')).toBeVisible()
    await guestVote.click()
    await expect(guestVote).toHaveAttribute('aria-pressed', 'true')
    await expect(guestCard.getByText('۱ رأی مثبت')).toBeVisible()
    await guest.reload()
    await expect(guestVote).toHaveAttribute('aria-pressed', 'true')
    await guestVote.click()
    await expect(guestVote).toHaveAttribute('aria-pressed', 'false')
    await expect(guestCard.getByText('۰ رأی مثبت')).toBeVisible()
    await page.reload()
    const card = page.getByRole('article').filter({ hasText: officialBody })
    const vote = card.getByRole('button', { name: 'رأی مثبت' })
    await vote.click()
    await expect(vote).toHaveAttribute('aria-pressed', 'true')
    await expect(card.getByText('۱ رأی مثبت')).toBeVisible()
    await vote.click()
    await expect(vote).toHaveAttribute('aria-pressed', 'false')
    await expect(card.getByText('۰ رأی مثبت')).toBeVisible()
  } finally {
    await supporterContext.close()
    await guestContext.close()
  }
})

test('answers stay readable but voting waits for session recovery', async ({ page }) => {
  let resume
  const paused = new Promise((resolve) => {
    resume = resolve
  })
  await page.route('**/api/v1/auth/refresh/', async (route) => {
    await paused
    await route.fulfill({ status: 401, json: { code: 'invalid_refresh' } })
  })
  await page.route('**/api/v1/faq/posts/*/answers/?page=1', (route) =>
    route.fulfill({
      json: {
        count: 1,
        results: [
          {
            id: 'answer',
            body: 'پاسخ آزمایشی',
            created_at: '2026-01-01',
            vote_count: 0,
            viewer_has_voted: false,
          },
        ],
      },
    }),
  )

  const vote = page.getByRole('button', { name: 'رأی مثبت' })
  try {
    await page.goto(faqPath)
    await expect(page.getByText('پاسخ آزمایشی', { exact: true })).toBeVisible()
    await expect(vote).toBeDisabled()
  } finally {
    resume()
  }
  await expect(vote).toBeEnabled()
})
