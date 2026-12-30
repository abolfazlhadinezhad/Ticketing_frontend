import assert from 'node:assert/strict'
import { test } from 'node:test'
import { changePassword, getSession, sessionRequest, signIn, signOut } from '../src/api/auth.api.js'

const student = { id: 'first', role: 'STUDENT' }

function json(data, status = 200) {
  return globalThis.Response.json(data, { status })
}

function mockSession(t, handleRequest) {
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.endsWith('auth/csrf/')) return json({ csrf_token: 'csrf' })
    if (url.endsWith('auth/login/')) return json({ user: student, access: 'first-token' })
    if (url.endsWith('auth/logout/')) return new globalThis.Response(null, { status: 204 })
    return handleRequest(url, options)
  })
}

test('cookie changes wait their turn even if the previous operation fails without browser locks', async (t) => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'navigator')
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: {} })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'navigator', original)
    else delete globalThis.navigator
  })

  const events = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.endsWith('auth/csrf/')) return json({ csrf_token: 'csrf' })
    if (url.endsWith('auth/logout/')) return new globalThis.Response(null, { status: 204 })
    const { student_id } = JSON.parse(options.body)
    events.push('start ' + student_id)
    await new Promise((resolve) => globalThis.setImmediate(resolve))
    events.push('end ' + student_id)
    if (student_id === 'a') return json({ code: 'invalid_credentials' }, 401)
    return json({ user: student, access: 'second-token' })
  })

  const first = signIn({ student_id: 'a' })
  const second = signIn({ student_id: 'b' })
  await assert.rejects(first, { code: 'invalid_credentials' })
  await second
  assert.deepEqual(events, ['start a', 'end a', 'start b', 'end b'])
  await signOut()
})

test('refresh cannot replay a request with another account from a shared cookie', async (t) => {
  const attempts = []
  mockSession(t, (url, options) => {
    if (url.endsWith('auth/refresh/')) {
      return json({ user: { id: 'second', role: 'STUDENT' }, access: 'other-token' })
    }
    attempts.push(options.headers.Authorization)
    return json({ code: 'token_expired' }, 401)
  })

  await signIn({})
  await assert.rejects(sessionRequest('tickets/'), { code: 'token_expired' })
  assert.deepEqual(attempts, ['Bearer first-token'])
  assert.equal(getSession().status, 'guest')
})

test('a second expiration is reported without a third attempt', async (t) => {
  const attempts = []
  mockSession(t, (url, options) => {
    if (url.endsWith('auth/refresh/')) return json({ user: student, access: 'renewed' })
    attempts.push(options.headers.Authorization)
    return json({ code: 'token_expired' }, 401)
  })

  await signIn({})
  await assert.rejects(sessionRequest('tickets/'), { code: 'token_expired' })
  assert.deepEqual(attempts, ['Bearer first-token', 'Bearer renewed'])
  await signOut()
})

test('password change releases the cookie lock before refreshing an expired token', async (t) => {
  const attempts = []
  mockSession(t, (url, options) => {
    if (url.endsWith('auth/refresh/')) return json({ user: student, access: 'renewed' })
    attempts.push(options.headers.Authorization)
    if (attempts.length === 1) return json({ code: 'token_expired' }, 401)
    return new globalThis.Response(null, { status: 204 })
  })

  await signIn({})
  await changePassword({ current_password: 'old', new_password: 'new' })
  assert.deepEqual(attempts, ['Bearer first-token', 'Bearer renewed'])
  assert.equal(getSession().passwordChanged, true)
  assert.equal(getSession().status, 'guest')
})
