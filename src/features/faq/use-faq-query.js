import { useEffect, useState } from 'react'
import { faqRequest } from './faq-api.js'

const empty = { status: 'loading', data: null, error: null }

export function useFaqQuery(path, { signedIn = false, revision = 0, viewer = '' } = {}) {
  const key = JSON.stringify([path, signedIn, viewer])
  const [result, setResult] = useState(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!path) return
    const controller = new AbortController()
    faqRequest(path, { signedIn, signal: controller.signal }).then(
      (data) => {
        if (!controller.signal.aborted) setResult({ key, status: 'ready', data, error: null })
      },
      (error) => {
        if (!controller.signal.aborted) setResult({ key, status: 'error', data: null, error })
      },
    )
    return () => controller.abort()
  }, [path, signedIn, key, revision, attempt])

  return {
    ...(result?.key === key ? result : empty),
    retry: () => setAttempt((previous) => previous + 1),
  }
}
