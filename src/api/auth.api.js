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

// ورود، خروج، تمدید نشست و تغییر رمز نباید هم‌زمان کوکی را تغییر دهند.
function withCookieLock(action) {
  const locks = globalThis.navigator?.locks
  if (locks) {
    // این قفل بین همهٔ برگه‌های سایت مشترک است.
    return locks.request('ticketing-session', action)
  }

  // در مرورگرهای قدیمی فقط می‌توانیم کارهای همین برگه را به ترتیب انجام دهیم.
  // چه کار قبلی موفق شود چه شکست بخورد، نوبت کار بعدی می‌رسد.
  cookieQueue = cookieQueue.then(action, action)
  return cookieQueue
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

    // ممکن است کاربر در برگهٔ دیگری وارد حساب دیگری شده باشد.
    if (session.user && session.user.id !== data.user.id) {
      clearSession(data.user.role === 'ADMIN' ? 'admin' : 'guest')
      return null
    }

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

// درخواست را فقط در صورت انقضای توکن و فقط یک بار تکرار می‌کنیم.
async function withAccessToken(send) {
  if (!accessToken) throw new ApiError(401, { code: 'not_authenticated' })

  const version = sessionVersion
  const token = accessToken
  try {
    return await send(token)
  } catch (error) {
    // خطای درخواست قدیمی نباید کاربر جدید را از حسابش خارج کند.
    if (version !== sessionVersion) throw error
    await refreshExpiredToken(error, token)

    // در زمان انتظار ممکن است کاربر از حساب خارج شده باشد.
    if (version !== sessionVersion || !accessToken) throw error
    return send(accessToken)
  }
}

async function refreshExpiredToken(error, token) {
  if (error.code === 'invalid_token') {
    clearSession()
    throw error
  }
  if (error.code !== 'token_expired') throw error

  // اگر درخواست دیگری توکن را تمدید کرده باشد، همان توکن تازه کافی است.
  if (token === accessToken) await refreshSession()
}

export function sessionRequest(path, options) {
  function send(token) {
    return apiRequest(path, { ...options, access: token })
  }

  return withAccessToken(send)
}

export function changePassword(credentials) {
  function submit(token) {
    return withCookieLock(() => savePassword(credentials, token))
  }

  return withAccessToken(submit)
}

async function savePassword(credentials, token) {
  // ممکن است توکن در فاصلهٔ انتظار برای قفل عوض شده باشد.
  if (token !== accessToken) throw new ApiError(401, { code: 'token_expired' })

  await postWithCsrf('auth/password/change/', credentials, token)
  clearSession('guest', { passwordChanged: true })
}
