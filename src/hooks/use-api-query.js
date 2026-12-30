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

  // هنگام تازه‌سازی، فقط نتیجهٔ همان درخواست و همان کاربر را نگه می‌داریم.
  const sameRequest =
    result?.request === request && result.params === params && result.page === page
  const sameUser = result?.viewer === viewer && result?.signedIn === signedIn
  if (!enabled || !sameRequest || !sameUser || result.attempt !== attempt) {
    return { status: 'loading', data: null, error: null, retry }
  }

  if (result.error) return { status: 'error', data: null, error: result.error, retry }
  return { status: 'ready', data: result.data, error: null, retry }
}
