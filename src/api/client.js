export const API_BASE_PATH = '/api/v1/'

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

// XMLHttpRequest exposes upload progress while Fetch handles ordinary requests.
function uploadRequest(url, method, headers, body, signal, onProgress) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason)
      return
    }
    const request = new XMLHttpRequest()
    request.open(method, url)
    request.responseType = 'json'
    request.timeout = 90_000
    for (const [name, value] of Object.entries(headers)) request.setRequestHeader(name, value)
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100))
    }
    const abort = () => request.abort()
    signal?.addEventListener('abort', abort, { once: true })
    request.onloadend = () => signal?.removeEventListener('abort', abort)
    request.onabort = () => reject(new DOMException('Request aborted.', 'AbortError'))
    request.onerror = request.ontimeout = () => reject(new ApiError(0, { code: 'network_error' }))
    request.onload = () => {
      if (request.status < 200 || request.status >= 300) {
        reject(
          new ApiError(request.status, request.response, request.getResponseHeader('Retry-After')),
        )
      } else if (request.response === null) {
        reject(new ApiError(502, { code: 'unexpected_response' }))
      } else {
        resolve(request.response)
      }
    }
    request.send(body)
  })
}

export async function apiRequest(
  path,
  { method = 'GET', body, access, csrf, signal, onUploadProgress, responseType } = {},
) {
  const headers = { Accept: 'application/json' }
  if (access) headers.Authorization = `Bearer ${access}`
  if (csrf) headers['X-CSRFToken'] = csrf
  const isForm = body instanceof FormData
  const url = API_BASE_PATH + path
  if (isForm && onUploadProgress && typeof XMLHttpRequest !== 'undefined') {
    return uploadRequest(url, method, headers, body, signal, onUploadProgress)
  }
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json'

  let response
  try {
    response = await fetch(url, {
      method,
      headers,
      signal,
      body: body === undefined || isForm ? body : JSON.stringify(body),
      credentials: 'same-origin',
      cache: 'no-store',
      redirect: 'error',
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError(0, { code: 'network_error', detail: 'Network request failed.' })
  }

  if (response.status === 204) return null
  if (response.ok && responseType === 'blob') return response.blob()
  const json = response.headers.get('Content-Type')?.includes('application/json')
  const payload = json ? await response.json().catch(() => null) : null
  if (!response.ok)
    throw new ApiError(response.status, payload, response.headers.get('Retry-After'))
  if (payload === null) throw new ApiError(502, { code: 'unexpected_response' })
  return payload
}

// Keep pagination on the same origin and pass the same cancellation signal to every page.
export async function getAllPages(request, path, options) {
  const first = await request(path, options)
  const results = [...first.results]
  let next = first.next
  while (next?.startsWith(API_BASE_PATH)) {
    const page = await request(next.slice(API_BASE_PATH.length), options)
    results.push(...page.results)
    next = page.next
  }
  return results
}

export function attachmentBody(data, files = []) {
  if (!files.length) return data

  const body = new FormData()
  for (const [key, value] of Object.entries(data)) {
    if (value) body.append(key, value)
  }
  for (const file of files) body.append('attachments', file)
  return body
}
