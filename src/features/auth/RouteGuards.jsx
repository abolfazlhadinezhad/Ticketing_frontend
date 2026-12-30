import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'

import { startSession } from '../../api/auth.api.js'

import Button from '../../components/ui/Button.jsx'
import StatusMessage from '../../components/ui/StatusMessage.jsx'
import { useSession } from './use-session.js'

export function RequireSession() {
  const { status, user, signedOut, passwordChanged } = useSession()
  const [openedAsGuest] = useState(status === 'guest')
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
        <Button onClick={startSession}>تلاش دوباره</Button>
      </main>
    )
  }
  if (status === 'guest') {
    // بعد از خروج یا تغییر رمز، ورود بعدی از پنل شروع می‌شود.
    let loginState = { from: pathname + search }
    if (!openedAsGuest && signedOut) loginState = null
    if (!openedAsGuest && passwordChanged) loginState = { passwordChanged: true }

    return (
      <Navigate
        to="/login"
        replace
        state={loginState}
      />
    )
  }

  // هنگام تغییر حساب، داده‌های پنل قبلی نباید باقی بمانند.
  if (status === 'authenticated') return <Outlet key={user.id} />
  return null
}
