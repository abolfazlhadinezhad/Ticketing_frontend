import assert from 'node:assert/strict'
import { test } from 'node:test'
import { apiRequest } from '../src/services/api-client.js'

test('sends same-origin cookies and the required security headers', async (t) => {
  const backend = t.mock.method(globalThis, 'fetch', async () => (
    new globalThis.Response(JSON.stringify({ user: { role: 'STUDENT' } }), {
      headers: { 'Content-Type': 'application/json' },
    })
  ))
  const data = await apiRequest('auth/login/', {
    method: 'POST', body: { login_type: 'STUDENT', student_id: '1'.padStart(10, '0') }, csrf: 'csrf-token',
  })
  assert.equal(data.user.role, 'STUDENT')
  const [[path, init]] = backend.mock.calls.map((call) => call.arguments)
  assert.equal(path, '/api/v1/auth/login/')
  assert.equal(init.credentials, 'same-origin')
  assert.equal(init.headers['X-CSRFToken'], 'csrf-token')
})

test('handles empty success and structured validation errors', async (t) => {
  const backend = t.mock.method(globalThis, 'fetch', async () => new globalThis.Response(null, { status: 204 }))
  assert.equal(await apiRequest('auth/logout/', { method: 'POST' }), null)
  backend.mock.mockImplementation(async () => new globalThis.Response(JSON.stringify({
    code: 'validation_error', fields: { student_id: [{ code: 'invalid' }] },
  }), { status: 400, headers: { 'Content-Type': 'application/json' } }))
  await assert.rejects(apiRequest('auth/login/'), {
    code: 'validation_error', fields: { student_id: [{ code: 'invalid' }] },
  })
})
