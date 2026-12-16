import { Link, Navigate, Outlet, useLocation } from 'react-router'
import Button from '../../components/ui/Button.jsx'
import StatusMessage from '../../components/ui/StatusMessage.jsx'
import { startSession } from '../../services/auth-session.js'
import { useSession } from './use-session.js'

export function RequireSession() {
  const { status } = useSession()
  const { pathname, search } = useLocation()
  if (status === 'loading') {
    return <main className="mx-auto max-w-lg p-6"><StatusMessage>در حال بررسی نشست…</StatusMessage></main>
  }
  if (status === 'unavailable') {
    return (
      <main className="mx-auto max-w-lg space-y-4 p-6">
        <StatusMessage error>ارتباط با سامانه برقرار نشد.</StatusMessage>
        <Button onClick={() => startSession({ retry: true })}>تلاش دوباره</Button>
      </main>
    )
  }
  if (status === 'guest') return <Navigate to="/login" replace state={{ from: pathname + search }} />
  return <Outlet />
}

export function RequireAdministrator() {
  const { user } = useSession()
  if (!user?.capabilities.can_view_admin_dashboard) {
    return (
      <section className="space-y-4">
        <StatusMessage error>حساب شما به این بخش دسترسی ندارد.</StatusMessage>
        <Link className="inline-flex min-h-11 items-center font-bold text-campus underline" to="/app">
          بازگشت به پنل
        </Link>
      </section>
    )
  }
  return <Outlet />
}
