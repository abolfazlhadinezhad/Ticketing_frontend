import { ApiError, apiRequest } from './client.js'

const listeners = new Set() // مجموعه ای از تابع ها که باید از تغییر وضعیت باخبر باشن
let session = { status: 'loading', user: null, error: null } //اخرین وضعیت ورود کاربر
let access
let csrf
let pendingRefresh
let initialSession
let sessionVersion = 0
let cookieQueue = Promise.resolve()

function updateSession(status, user = null, error = null) {
  session = { status, user, error }
  listeners.forEach((listener) => listener())
}

export function getSession() {
  return session
}

export function subscribeSession(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function clearSession(status = 'guest') {
  sessionVersion += 1
  access = undefined
  csrf = undefined
  updateSession(status)
}

function saveSession(data) {
  if (data.user.role === 'ADMIN') {
    clearSession('admin')
    return null
  }
  access = data.access
  if (data.csrf_token) csrf = data.csrf_token
  updateSession('authenticated', data.user)
  return data.user
}

// ورود، خروج و تمدید نشست یک کوکی مشترک دارند و باید به ترتیب انجام شوند.
function withCookieLock(callback) {
  const locks = globalThis.navigator?.locks
  if (locks) return locks.request('ticketing-session', callback)
  // بدون Web Locks فقط درخواست‌های همین تب در صف قرار می‌گیرند.
  const task = cookieQueue.then(callback)
  cookieQueue = task.catch(() => {})
  return task
}

export async function getCsrfToken() {
  const data = await apiRequest('auth/csrf/')
  return data.csrf_token
}

async function postWithCsrf(path, body, token) {
  async function send() {
    if (!csrf) csrf = await getCsrfToken()
    return apiRequest(path, { method: 'POST', body, access: token, csrf })
  }

  try {
    return await send()
  } catch (error) {
    if (error.code !== 'csrf_failed') throw error
    // اگر کوکی تغییر کرده، فقط یک بار با توکن جدید تلاش می‌کنیم.
    csrf = undefined
    return send()
  }
}

async function requestNewToken() {
  try {
    const data = await postWithCsrf('auth/refresh/')
    return saveSession(data)
  } catch (error) {
    if (error.code !== 'invalid_refresh') throw error
    clearSession()
    return null
  }
}

async function refreshSession() {
  // درخواست‌های هم‌زمان منتظر همان تمدید اول می‌مانند.
  if (pendingRefresh) return pendingRefresh

  const requestVersion = sessionVersion
  pendingRefresh = withCookieLock(() => {
    if (requestVersion !== sessionVersion) return null
    return requestNewToken()
  })

  try {
    return await pendingRefresh
  } finally {
    pendingRefresh = undefined
  }
}

export function startSession({ retry = false } = {}) {
  if (initialSession && !retry) return initialSession
  updateSession('loading')
  initialSession = refreshSession().catch((error) => updateSession('unavailable', null, error))
  return initialSession
}

export function signIn(credentials) {
  return withCookieLock(async () => {
    const data = await postWithCsrf('auth/login/', credentials)
    sessionVersion += 1
    return saveSession(data)
  })
}

export function signOut() {
  return withCookieLock(async () => {
    await postWithCsrf('auth/logout/')
    clearSession()
  })
}

async function withAccessToken(request) {
  // درخواست قبلی نباید با حساب کاربر جدید تکرار شود.
  const requestVersion = sessionVersion
  const requestToken = access
  if (!requestToken) throw new ApiError(401, { code: 'not_authenticated' })
  try {
    return await request(requestToken)
  } catch (error) {
    if (requestVersion !== sessionVersion) throw error
    if (error.code === 'invalid_token') clearSession()
    if (error.code !== 'token_expired') throw error
    // ممکن است درخواست دیگری قبلاً توکن را تمدید کرده باشد.
    if (access === requestToken) await refreshSession()
    if (!access || requestVersion !== sessionVersion) throw error
    return request(access)
  }
}

export function sessionRequest(path, options) {
  return withAccessToken((token) => apiRequest(path, { ...options, access: token }))
}

export function changePassword(credentials) {
  function submit(token) {
    return withCookieLock(async () => {
      if (token !== access) throw new ApiError(401, { code: 'token_expired' })
      await postWithCsrf('auth/password/change/', credentials, token)
      clearSession()
    })
  }

  return withAccessToken(submit)
}
