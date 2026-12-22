import { useEffect, useState } from 'react'

const loading = { status: 'loading', data: null, error: null }

export function useApiQuery(
  request,
  params = null,
  { enabled = true, revision = 0, signedIn = false, viewer = '' } = {},
) {
  // Serialize request parameters so equivalent objects do not trigger duplicate fetches.
  const key = JSON.stringify([params, signedIn, viewer, enabled])
  const [result, setResult] = useState(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!enabled) return
    const controller = new AbortController()
    const [requestParams] = JSON.parse(key)
    request(requestParams, { signal: controller.signal, signedIn }).then(
      (data) => {
        if (!controller.signal.aborted)
          setResult({ request, key, status: 'ready', data, error: null })
      },
      (error) => {
        if (!controller.signal.aborted)
          setResult({ request, key, status: 'error', data: null, error })
      },
    )
    // Prevent a late response from replacing data for a different page or viewer.
    return () => controller.abort()
  }, [request, key, enabled, signedIn, revision, attempt])

  return {
    ...(result?.request === request && result.key === key ? result : loading),
    retry: () => setAttempt((previous) => previous + 1),
  }
}
