import { ApiError, apiRequest } from './client.js'

const listeners = new Set()
let snapshot = { status: 'loading', user: null, error: null }
let access
let csrf
let refreshPending
let initialization
let generation = 0
let cookieQueue = Promise.resolve()

function publish(status, user = null, error = null) {
  snapshot = { status, user, error }
  listeners.forEach((listener) => listener())
}

export function getSession() {
  return snapshot
}

export function subscribeSession(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function clearSession() {
  generation += 1
  access = undefined
  csrf = undefined
  publish('guest')
}

function acceptSession(data) {
  access = data.access
  if (data.csrf_token) csrf = data.csrf_token
  publish('authenticated', data.user)
  return data.user
}

// Serialize refresh-cookie mutations across tabs when Web Locks are available.
function withCookieLock(callback) {
  const locks = globalThis.navigator?.locks
  if (locks) return locks.request('ticketing-session', callback)
  const task = cookieQueue.then(callback)
  cookieQueue = task.catch(() => {})
  return task
}

export async function getCsrfToken() {
  const data = await apiRequest('auth/csrf/')
  return data.csrf_token
}

async function postWithCsrf(path, body, token, retry = true) {
  if (!csrf) {
    csrf = await getCsrfToken()
  }
  try {
    return await apiRequest(path, { method: 'POST', body, access: token, csrf })
  } catch (error) {
    if (error.code !== 'csrf_failed' || !retry) throw error
    csrf = undefined
    return postWithCsrf(path, body, token, false)
  }
}

// Share one refresh request between concurrent callers.
function refreshSession() {
  if (refreshPending) return refreshPending
  const started = generation
  refreshPending = withCookieLock(async () => {
    if (started !== generation) return null
    try {
      return acceptSession(await postWithCsrf('auth/refresh/'))
    } catch (error) {
      if (error.code !== 'invalid_refresh') throw error
      clearSession()
      return null
    }
  }).finally(() => {
    refreshPending = undefined
  })
  return refreshPending
}

export function startSession({ retry = false } = {}) {
  if (initialization && !retry) return initialization
  publish('loading')
  initialization = refreshSession().catch((error) => publish('unavailable', null, error))
  return initialization
}

export function signIn(credentials) {
  return withCookieLock(async () => {
    const data = await postWithCsrf('auth/login/', credentials)
    generation += 1
    return acceptSession(data)
  })
}

export function signOut() {
  return withCookieLock(async () => {
    await postWithCsrf('auth/logout/')
    clearSession()
  })
}

async function withAccess(request) {
  // A generation change prevents an old request from retrying with a different user.
  const started = generation
  const original = access
  if (!original) throw new ApiError(401, { code: 'not_authenticated' })
  try {
    return await request(original)
  } catch (error) {
    if (started !== generation) throw error
    if (error.code === 'invalid_token') clearSession()
    if (error.code !== 'token_expired') throw error
    if (access === original) await refreshSession()
    if (!access || started !== generation) throw error
    return request(access)
  }
}

export function changePassword(credentials) {
  return withAccess((token) =>
    withCookieLock(async () => {
      if (token !== access) throw new ApiError(401, { code: 'token_expired' })
      await postWithCsrf('auth/password/change/', credentials, token)
      clearSession()
    }),
  )
}

export function checkAdminAccess(signal) {
  return withAccess((token) => apiRequest('auth/admin-access/', { access: token, signal }))
}

export function sessionRequest(path, options) {
  return withAccess((token) => apiRequest(path, { ...options, access: token }))
}
