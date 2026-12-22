import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router'

import { useApiQuery } from '../hooks/use-api-query.js'
import { getUnreadNotificationCount } from '../api/notifications.api.js'
import { signOut } from '../api/auth.api.js'

import TicketCreateLink from '../components/common/TicketCreateLink.jsx'
import StatusMessage from '../components/ui/StatusMessage.jsx'
import { authErrorMessage } from '../features/auth/messages.js'
import { roleOptions } from '../features/auth/roles.js'
import { useSession } from '../features/auth/use-session.js'

const navigationClass =
  'inline-flex min-h-11 items-center rounded-lg px-3 text-sm text-muted hover:bg-paper aria-[current=page]:bg-campus/10 aria-[current=page]:font-bold aria-[current=page]:text-campus'

export default function WorkspaceLayout() {
  const { user } = useSession()
  const navigate = useNavigate()
  const [logoutBusy, setLogoutBusy] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const [notificationRevision, setNotificationRevision] = useState(0)
  const notification = useApiQuery(getUnreadNotificationCount, null, {
    enabled: Boolean(user),
    revision: notificationRevision,
  })
  // Poll the unread count and refresh immediately after a read action.
  useEffect(() => {
    function refresh() {
      setNotificationRevision((revision) => revision + 1)
    }
    const timer = setInterval(refresh, 30000)
    window.addEventListener('ticket-notifications-read', refresh)
    return () => {
      clearInterval(timer)
      window.removeEventListener('ticket-notifications-read', refresh)
    }
  }, [])

  async function logout() {
    setLogoutBusy(true)
    setLogoutError('')
    try {
      await signOut()
      navigate('/login', { replace: true })
    } catch (error) {
      setLogoutError(authErrorMessage(error))
      setLogoutBusy(false)
    }
  }

  if (!user) return null
  const role = roleOptions.find(({ value }) => value === user.role)
  return (
    <div className="min-h-dvh">
      <a
        href="#main"
        className="sr-only z-20 rounded-lg bg-surface px-4 py-2 focus:not-sr-only focus:absolute focus:start-4 focus:top-4"
      >
        رفتن به محتوای اصلی
      </a>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex min-h-20 max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3 sm:px-8">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center font-bold text-campus"
          >
            سامانهٔ پشتیبانی دانشگاه
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <TicketCreateLink />
            <span className="rounded-full bg-paper px-3 py-1 text-sm font-bold text-campus">
              {role?.label}
            </span>
            <button
              type="button"
              className="min-h-11 cursor-pointer rounded-lg border border-line px-3 text-sm font-bold disabled:opacity-65"
              onClick={logout}
              disabled={logoutBusy}
            >
              {logoutBusy ? 'در حال خروج…' : 'خروج'}
            </button>
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-5 px-5 py-8 sm:px-8 md:grid-cols-[13rem_1fr]">
        <nav
          className="flex h-fit flex-wrap gap-1 rounded-2xl border border-line bg-surface p-3 md:flex-col"
          aria-label="پنل کاربری"
        >
          <NavLink
            to="/app"
            end
            className={navigationClass}
          >
            نمای کلی
          </NavLink>
          <NavLink
            to="/app/notifications"
            className={navigationClass}
          >
            اعلان‌ها{' '}
            {notification.data?.unread_count > 0 && (
              <span className="ms-2 rounded-full bg-campus px-2 py-0.5 text-xs text-surface">
                {notification.data.unread_count.toLocaleString('fa-IR')}
              </span>
            )}
          </NavLink>
          {user.role === 'SUPPORTER' && (
            <NavLink
              to="/app/saved-replies"
              className={navigationClass}
            >
              پاسخ‌های آماده
            </NavLink>
          )}
          <NavLink
            to="/app/tickets"
            end
            className={navigationClass}
          >
            {user.role === 'STUDENT' ? 'تیکت‌های من' : 'صندوق تیکت‌ها'}
          </NavLink>
          {user.capabilities.can_create_ticket && (
            <NavLink
              to="/app/tickets/new"
              className={navigationClass}
            >
              ثبت تیکت جدید
            </NavLink>
          )}
          <NavLink
            to="/app/profile/password"
            className={navigationClass}
          >
            تغییر رمز عبور
          </NavLink>
          {user.capabilities.can_view_admin_dashboard && (
            <NavLink
              to="/app/admin/analytics"
              className={navigationClass}
            >
              داشبورد مدیریت
            </NavLink>
          )}
        </nav>
        <main
          id="main"
          className="min-w-0 space-y-4"
        >
          {logoutError && <StatusMessage error>{logoutError}</StatusMessage>}
          <Outlet />
        </main>
      </div>
    </div>
  )
}
