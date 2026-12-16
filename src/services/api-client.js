export class ApiError extends Error {
  constructor(status, payload, retryAfter = null) {
    super(payload?.detail || 'Request failed.')
    this.name = 'ApiError'
    this.status = status
    this.code = payload?.code || 'request_failed'
    this.fields = payload?.fields || {}
    this.retryAfter = retryAfter
  }
}

export async function apiRequest(path, { method = 'GET', body, access, csrf, signal } = {}) {
  const headers = { Accept: 'application/json' }
  if (access) headers.Authorization = `Bearer ${access}`
  if (csrf) headers['X-CSRFToken'] = csrf
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  let response
  try {
    response = await fetch(`/api/v1/${path}`, {
      method, headers, signal,
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: 'same-origin',
      cache: 'no-store',
      redirect: 'error',
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError(0, { code: 'network_error', detail: 'Network request failed.' })
  }

  if (response.status === 204) return null
  const json = response.headers.get('Content-Type')?.includes('application/json')
  const payload = json ? await response.json().catch(() => null) : null
  if (!response.ok) throw new ApiError(response.status, payload, response.headers.get('Retry-After'))
  if (payload === null) throw new ApiError(502, { code: 'unexpected_response' })
  return payload
}
