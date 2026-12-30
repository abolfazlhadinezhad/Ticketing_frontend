import { ApiError, apiRequest } from './client.js'

let session = { status: 'loading', user: null, error: null }
let notifyApp
let accessToken
let csrf
let pendingRefresh
let sessionVersion = 0
let cookieQueue = Promise.resolve()

export function getSession() {
  return session
}

// تغییر نشست را فقط به ریشهٔ برنامه اطلاع می‌دهیم.
export function connectSession(setSession) {
  notifyApp = setSession
  startSession()
  return () => {
    notifyApp = undefined
  }
}

function updateSession(status, details = {}) {
  session = { status, user: null, error: null, ...details }
  notifyApp?.(session)
}

function clearSession(status = 'guest', details) {
  sessionVersion += 1
  accessToken = undefined
  csrf = undefined
  updateSession(status, details)
}

function saveSession(data) {
  if (data.user.role === 'ADMIN') {
    clearSession('admin')
    return null
  }
  accessToken = data.access
  if (data.csrf_token) csrf = data.csrf_token
  updateSession('authenticated', { user: data.user })
  return data.user
}

// ورود، خروج و تمدید نشست یک کوکی مشترک دارند و باید به ترتیب انجام شوند.
function withCookieLock(callback) {
  const locks = globalThis.navigator?.locks
  if (locks) return locks.request('ticketing-session', callback)
  // اگر مرورگر قفل مشترک ندارد، فقط درخواست‌های همین برگه را در صف می‌گذاریم.
  const task = cookieQueue.then(callback)
  cookieQueue = task.catch(() => {})
  return task
}

export async function getCsrfToken() {
  const data = await apiRequest('auth/csrf/')
  return data.csrf_token
}

async function postWithCsrf(path, body, token) {
  if (!csrf) csrf = await getCsrfToken()
  const options = { method: 'POST', body, access: token }
  try {
    return await apiRequest(path, { ...options, csrf })
  } catch (error) {
    if (error.code !== 'csrf_failed') throw error
    // اگر کوکی تغییر کرده، فقط یک بار با توکن جدید تلاش می‌کنیم.
    csrf = undefined
    csrf = await getCsrfToken()
    return apiRequest(path, { ...options, csrf })
  }
}

async function requestNewToken(version) {
  if (version !== sessionVersion) return null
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

  const version = sessionVersion
  pendingRefresh = withCookieLock(() => requestNewToken(version))
  try {
    return await pendingRefresh
  } finally {
    pendingRefresh = undefined
  }
}

export async function startSession() {
  if (pendingRefresh) return
  if (session.status !== 'loading' && session.status !== 'unavailable') return

  updateSession('loading')

  try {
    await refreshSession()
  } catch (error) {
    updateSession('unavailable', { error })
  }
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
    clearSession('guest', { signedOut: true })
  })
}

async function withAccessToken(request) {
  // درخواست قبلی نباید با حساب کاربر جدید تکرار شود.
  const requestVersion = sessionVersion
  const requestToken = accessToken
  if (!requestToken) throw new ApiError(401, { code: 'not_authenticated' })

  try {
    return await request(requestToken)
  } catch (error) {
    if (requestVersion !== sessionVersion) throw error
    if (error.code === 'invalid_token') clearSession()
    if (error.code !== 'token_expired') throw error

    // ممکن است درخواست دیگری قبلاً توکن را تمدید کرده باشد.
    if (accessToken === requestToken) await refreshSession()
    if (!accessToken || requestVersion !== sessionVersion) throw error
  }

  return request(accessToken)
}

export function sessionRequest(path, options) {
  return withAccessToken((token) => apiRequest(path, { ...options, access: token }))
}

export function changePassword(credentials) {
  function submit(token) {
    return withCookieLock(() => savePassword(credentials, token))
  }

  return withAccessToken(submit)
}

async function savePassword(credentials, token) {
  if (token !== accessToken) throw new ApiError(401, { code: 'token_expired' })
  await postWithCsrf('auth/password/change/', credentials, token)
  clearSession('guest', { passwordChanged: true })
}
