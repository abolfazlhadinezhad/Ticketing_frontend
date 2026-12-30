import { useEffect, useState } from 'react'

export function useApiQuery(request, params = null, options = {}) {
  const { enabled = true, page = 1, revision = 0, signedIn = false, viewer } = options
  const [result, setResult] = useState(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!enabled) return
    const controller = new AbortController()
    const { signal } = controller
    const source = { request, params, page, signedIn, viewer, attempt }

    async function load() {
      try {
        const data = await request(params, { page, signal, signedIn })
        if (!signal.aborted) setResult({ ...source, data, error: null })
      } catch (error) {
        if (!signal.aborted) setResult({ ...source, data: null, error })
      }
    }

    load()
    return () => controller.abort()
  }, [request, params, page, signedIn, viewer, enabled, attempt, revision])

  function retry() {
    setAttempt((previous) => previous + 1)
  }

  const loading = { status: 'loading', data: null, error: null, retry }
  if (!enabled || !result) return loading

  // هنگام تازه‌سازی، فقط نتیجهٔ همان درخواست و همان کاربر را نگه می‌داریم.
  if (result.request !== request || result.params !== params) return loading
  if (result.page !== page || result.attempt !== attempt) return loading
  if (result.viewer !== viewer || result.signedIn !== signedIn) return loading

  if (result.error) return { status: 'error', data: null, error: result.error, retry }
  return { status: 'ready', data: result.data, error: null, retry }
}
