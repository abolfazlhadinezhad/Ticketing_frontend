import { useEffect, useState } from 'react'

const loading = { status: 'loading', data: null, error: null }

export function useApiQuery(
  request,
  params = null,
  { enabled = true, revision = 0, signedIn = false, viewer = '' } = {},
) {
  const [result, setResult] = useState(null)
  const [attempt, setAttempt] = useState(0)

  // پارامترها ممکن است در هر رندر یک شیء جدید با همان مقادیر باشند.
  const key = JSON.stringify({ params, signedIn, viewer, enabled, attempt })

  useEffect(() => {
    if (!enabled) return
    const controller = new AbortController()
    const { signal } = controller

    async function load() {
      const { params } = JSON.parse(key)
      try {
        const data = await request(params, { signal, signedIn })
        if (signal.aborted) return
        setResult({ request, key, status: 'ready', data, error: null })
      } catch (error) {
        if (signal.aborted) return
        setResult({ request, key, status: 'error', data: null, error })
      }
    }

    load()
    return () => controller.abort()
  }, [request, key, enabled, signedIn, revision])

  function retry() {
    setAttempt((previous) => previous + 1)
  }

  // هنگام تغییر صفحه یا کاربر، نتیجه قبلی را حتی برای یک رندر نشان نده.
  // تغییر revision فقط داده‌های فعلی را در پس‌زمینه به‌روز می‌کند.
  if (result?.request !== request || result.key !== key) {
    return { ...loading, retry }
  }
  return { ...result, retry }
}
