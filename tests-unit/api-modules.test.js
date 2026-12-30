import assert from 'node:assert/strict'
import { test } from 'node:test'

import { getSession, signIn, signOut } from '../src/api/auth.api.js'
import { getSections } from '../src/api/catalog.api.js'
import {
  createTicket,
  getTicketDetails,
  getTicketMessages,
  getTicketHistory,
} from '../src/api/tickets.api.js'
import { getNotifications, getUnreadNotificationCount } from '../src/api/notifications.api.js'
import { changeFaqVote, getFaqAnswers, getMyFaqAnswers } from '../src/api/faq.api.js'

function json(data, status = 200) {
  return new globalThis.Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

test('domain requests share token refresh, cancellation, pagination and upload behavior', async (t) => {
  const user = { id: 'student', role: 'STUDENT' }
  let refreshCount = 0
  const calls = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push({ url, options })
    if (url.endsWith('auth/csrf/')) return json({ csrf_token: 'csrf' })
    if (url.endsWith('auth/login/')) return json({ user, access: 'expired', csrf_token: 'csrf' })
    if (url.endsWith('auth/refresh/')) {
      refreshCount += 1
      return json({ user, access: 'fresh' })
    }
    if (url.endsWith('auth/logout/')) return new globalThis.Response(null, { status: 204 })
    if (options.headers.Authorization === 'Bearer expired') {
      return json({ code: 'token_expired' }, 401)
    }
    if (url.includes('catalog/sections/')) {
      return url.includes('&page=2')
        ? json({ results: [{ id: 'second' }], next: null })
        : json({
            results: [{ id: 'first' }],
            next: '/api/v1/catalog/sections/?page_size=100&system_id=system&page=2',
          })
    }
    return json({ id: 'ticket', unread_count: 2 })
  })

  await signIn({ login_type: 'STUDENT', student_id: '0000000001', password: 'test' })
  const controller = new globalThis.AbortController()
  const [detail, notification] = await Promise.all([
    getTicketDetails('ticket', { signal: controller.signal }),
    getUnreadNotificationCount(),
  ])
  assert.equal(detail.id, 'ticket')
  assert.equal(notification.unread_count, 2)
  assert.equal(refreshCount, 1)
  const detailAttempts = calls.filter(({ url }) => url.endsWith('tickets/ticket/'))
  assert.deepEqual(
    detailAttempts.map(({ options }) => options.headers.Authorization),
    ['Bearer expired', 'Bearer fresh'],
  )
  assert.ok(detailAttempts.every(({ options }) => options.signal === controller.signal))

  assert.deepEqual(await getSections('system', { signal: controller.signal }), [
    { id: 'first' },
    { id: 'second' },
  ])
  const pageCalls = calls.filter(({ url }) => url.includes('catalog/sections/'))
  assert.equal(pageCalls.length, 2)
  assert.ok(pageCalls.every(({ options }) => options.signal === controller.signal))

  await createTicket({ subject: 'Subject', body: 'Message', assignee_id: '' }, [
    new globalThis.File(['text'], 'note.txt'),
  ])
  const upload = calls.at(-1)
  assert.equal(upload.url, '/api/v1/tickets/')
  assert.equal(upload.options.method, 'POST')
  assert.equal(upload.options.body.get('subject'), 'Subject')
  assert.equal(upload.options.body.get('attachments').name, 'note.txt')
  assert.equal(upload.options.body.has('assignee_id'), false)
  assert.equal(upload.options.headers['Content-Type'], undefined)
  await signOut()
})

test('guest FAQ votes use CSRF and no bearer token', async (t) => {
  const backend = t.mock.method(globalThis, 'fetch', async (url) => {
    if (url.endsWith('auth/csrf/')) return json({ csrf_token: 'guest-csrf' })
    return json({ viewer_has_voted: true, vote_count: 1 })
  })
  const result = await changeFaqVote('answer', { signedIn: false, voted: false })
  assert.equal(result.viewer_has_voted, true)
  const [url, options] = backend.mock.calls[1].arguments
  assert.equal(url, '/api/v1/faq/answers/answer/vote/')
  assert.equal(options.method, 'PUT')
  assert.equal(options.headers['X-CSRFToken'], 'guest-csrf')
  assert.equal(options.headers.Authorization, undefined)
})

test('login retries a rejected CSRF token only once', async (t) => {
  const tokens = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.endsWith('auth/csrf/')) return json({ csrf_token: 'csrf-' + tokens.length })
    tokens.push(options.headers['X-CSRFToken'])
    return json({ code: 'csrf_failed' }, 403)
  })

  await assert.rejects(signIn({}), { code: 'csrf_failed' })
  assert.deepEqual(tokens, ['csrf-0', 'csrf-1'])
})

test('an expired request cannot retry under a different account', async (t) => {
  let finishRequest
  const pending = new Promise((resolve) => {
    finishRequest = resolve
  })
  const tokens = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.endsWith('auth/csrf/')) return json({ csrf_token: 'csrf' })
    if (url.endsWith('auth/login/')) {
      const { student_id } = JSON.parse(options.body)
      return json({ user: { id: student_id, role: 'STUDENT' }, access: student_id })
    }
    if (url.endsWith('auth/logout/')) return new globalThis.Response(null, { status: 204 })
    tokens.push(options.headers.Authorization)
    return pending
  })

  await signIn({ student_id: 'first' })
  const detail = getTicketDetails('ticket')
  await signOut()
  await signIn({ student_id: 'second' })
  finishRequest(json({ code: 'token_expired' }, 401))

  await assert.rejects(detail, { code: 'token_expired' })
  assert.deepEqual(tokens, ['Bearer first'])
  assert.equal(getSession().user.id, 'second')
  await signOut()
})

test('paged requests keep the page, account and cancellation signal', async (t) => {
  const calls = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.endsWith('auth/csrf/')) return json({ csrf_token: 'csrf' })
    if (url.endsWith('auth/login/'))
      return json({ user: { id: 'student', role: 'STUDENT' }, access: 'token' })
    if (url.endsWith('auth/logout/')) return new globalThis.Response(null, { status: 204 })
    calls.push({ url, options })
    return json({ results: [] })
  })

  await signIn({ student_id: '0000000001' })
  const { signal } = new globalThis.AbortController()
  const options = { page: 3, signal, signedIn: true }
  await getTicketMessages('ticket', options)
  await getTicketHistory('ticket', options)
  await getNotifications(true, options)
  await getNotifications(false, options)
  await getMyFaqAnswers('question', options)
  await getFaqAnswers('question', { page: 2, signal, signedIn: false })
  await signOut()

  assert.deepEqual(
    calls.map((call) => call.url),
    [
      '/api/v1/tickets/ticket/messages/?page=3',
      '/api/v1/tickets/ticket/history/?page=3',
      '/api/v1/notifications/?page=3&unread=true',
      '/api/v1/notifications/?page=3',
      '/api/v1/faq/posts/question/my-answers/?page=3',
      '/api/v1/faq/posts/question/answers/?page=2',
    ],
  )
  for (const call of calls) assert.equal(call.options.signal, signal)
  for (const call of calls.slice(0, -1))
    assert.equal(call.options.headers.Authorization, 'Bearer token')
  assert.equal(calls.at(-1).options.headers.Authorization, undefined)
})
