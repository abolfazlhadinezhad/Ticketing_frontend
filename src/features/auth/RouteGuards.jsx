import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'

import { startSession } from '../../api/auth.api.js'

import Button from '../../components/ui/Button.jsx'
import StatusMessage from '../../components/ui/StatusMessage.jsx'
import { useSession } from './use-session.js'

export function RequireSession() {
  const { status } = useSession()
  const { pathname, search } = useLocation()
  useEffect(() => {
    if (status === 'admin') window.location.replace('/admin/')
  }, [status])
  if (status === 'admin') return null
  if (status === 'loading') {
    return (
      <main className="mx-auto max-w-lg p-6">
        <StatusMessage>در حال بررسی نشست…</StatusMessage>
      </main>
    )
  }
  if (status === 'unavailable') {
    return (
      <main className="mx-auto max-w-lg space-y-4 p-6">
        <StatusMessage error>ارتباط با سامانه برقرار نشد.</StatusMessage>
        <Button onClick={() => startSession({ retry: true })}>تلاش دوباره</Button>
      </main>
    )
  }
  if (status === 'guest')
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: pathname + search }}
      />
    )
  // Outlet renders the child route that matches the current URL.
  if (status === 'authenticated') return <Outlet />
  return null
}
