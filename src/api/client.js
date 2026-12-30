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
    return uploadRequest(url, { method, headers, body, signal, onUploadProgress })
  }
  if (body !== undefined && !isForm) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(body)
  }

  let response
  try {
    response = await fetch(url, {
      method,
      headers,
      signal,
      body,
      credentials: 'same-origin',
      cache: 'no-store',
      redirect: 'error',
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError(0, { code: 'network_error', detail: 'Network request failed.' })
  }

  return readResponse(response, responseType)
}

async function readResponse(response, responseType) {
  if (response.status === 204) return null
  if (response.ok && responseType === 'blob') return response.blob()
  let payload = null
  if (response.headers.get('Content-Type')?.includes('application/json')) {
    payload = await response.json().catch(() => null)
  }

  return checkResponse(response.status, payload, response.headers.get('Retry-After'))
}

function checkResponse(status, payload, retryAfter) {
  if (status < 200 || status >= 300) throw new ApiError(status, payload, retryAfter)
  if (payload === null) throw new ApiError(502, { code: 'unexpected_response' })
  return payload
}

// فقط پیوندهای صفحه‌بندی همین سرویس را دنبال می‌کنیم.
export async function getAllPages(request, path, options) {
  let page = await request(path, options)
  const results = [...page.results]
  while (page.next?.startsWith(API_BASE_PATH)) {
    const nextPath = page.next.slice(API_BASE_PATH.length)
    page = await request(nextPath, options)
    results.push(...page.results)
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

// برای نمایش درصد پیشرفت، ارسال فایل را جداگانه انجام می‌دهیم.
function uploadRequest(url, { method, headers, body, signal, onUploadProgress }) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason)
      return
    }

    const request = new XMLHttpRequest()
    request.open(method, url)
    request.responseType = 'json'
    request.timeout = 90_000
    for (const [name, value] of Object.entries(headers)) {
      request.setRequestHeader(name, value)
    }

    request.upload.onprogress = (event) => {
      if (!event.lengthComputable) return
      const percent = Math.round((event.loaded / event.total) * 100)
      onUploadProgress(percent)
    }

    const abort = () => request.abort()
    signal?.addEventListener('abort', abort, { once: true })
    request.onloadend = () => signal?.removeEventListener('abort', abort)
    request.onabort = () => reject(new DOMException('Request aborted.', 'AbortError'))

    function networkError() {
      reject(new ApiError(0, { code: 'network_error' }))
    }
    request.onerror = networkError
    request.ontimeout = networkError

    request.onload = () => {
      try {
        const retryAfter = request.getResponseHeader('Retry-After')
        resolve(checkResponse(request.status, request.response, retryAfter))
      } catch (error) {
        reject(error)
      }
    }
    request.send(body)
  })
}
