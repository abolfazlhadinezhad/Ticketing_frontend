import { useEffect, useState } from 'react'
import { Link, Navigate, Outlet, useLocation } from 'react-router'

import { checkAdminAccess, startSession } from '../../api/auth.api.js'

import Button from '../../components/ui/Button.jsx'
import StatusMessage from '../../components/ui/StatusMessage.jsx'
import { useSession } from './use-session.js'

export function RequireSession() {
  const { status } = useSession()
  const { pathname, search } = useLocation()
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
  return <Outlet />
}

export function RequireAdministrator() {
  const { user } = useSession()
  const administrator = user?.role === 'ADMIN' && user.capabilities.can_view_admin_dashboard
  const userId = user?.id
  const [verification, setVerification] = useState(null)
  const [attempt, setAttempt] = useState(0)
  // The backend verifies the administrator session independently of the visible role.
  useEffect(() => {
    if (!administrator) return
    const controller = new AbortController()
    checkAdminAccess(controller.signal).then(
      () => {
        if (!controller.signal.aborted) setVerification({ userId, attempt })
      },
      (error) => {
        if (!controller.signal.aborted) setVerification({ userId, attempt, error })
      },
    )
    return () => controller.abort()
  }, [administrator, userId, attempt])
  if (!administrator || verification?.error?.status === 403) {
    return (
      <section className="space-y-4">
        <StatusMessage error>حساب شما به این بخش دسترسی ندارد.</StatusMessage>
        <Link
          className="inline-flex min-h-11 items-center font-bold text-campus underline"
          to="/app"
        >
          بازگشت به پنل
        </Link>
      </section>
    )
  }
  if (verification?.userId !== userId || verification.attempt !== attempt) {
    return <StatusMessage>در حال بررسی دسترسی مدیریت…</StatusMessage>
  }
  if (verification.error) {
    return (
      <div className="space-y-4">
        <StatusMessage error>بررسی دسترسی مدیریت ممکن نشد.</StatusMessage>
        <Button onClick={() => setAttempt((value) => value + 1)}>تلاش دوباره</Button>
      </div>
    )
  }
  return <Outlet />
}
