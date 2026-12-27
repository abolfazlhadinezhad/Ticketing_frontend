import { Suspense, useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router'

import { useApiQuery } from '../hooks/use-api-query.js'
import { getUnreadNotificationCount } from '../api/notifications.api.js'
import { signOut } from '../api/auth.api.js'

import TicketCreateLink from '../components/common/TicketCreateLink.jsx'
import StatusMessage from '../components/ui/StatusMessage.jsx'
import { authErrorMessage } from '../features/auth/messages.js'
import { roleOptions } from '../features/auth/roles.js'
import { useSession } from '../features/auth/use-session.js'

import mark from '../assets/university-mark.svg'

const paths = {
  overview: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  bell: 'M5 10a7 7 0 0 1 14 0v5l2 3H3l2-3z M10 21h4',
  reply: 'M9 5 2 11l7 6v-4q9-1 12 6Q21 8 9 9z',
  tickets: 'M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4z M14 6v2m0 3v2m0 3v2',
  new: 'M4 12h16 M12 4v16',
  lock: 'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
  chart: 'M4 3v18h17M9 16v-4m5 4V6m5 10V9',
}
function NavIcon({ name }) {
  return (
    <svg
      aria-hidden="true"
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={paths[name]} />
    </svg>
  )
}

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
        <div className="flex min-h-16 flex-wrap items-center justify-between gap-2 px-3 py-2 sm:min-h-20 sm:px-8">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center font-bold text-campus"
          >
            <img
              src={mark}
              alt=""
              className="me-2 h-9 sm:h-11"
            />
            <span className="max-sm:sr-only">سامانهٔ پشتیبانی دانشگاه</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2">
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
      <div className="workspace-grid">
        <nav
          className="workspace-menu"
          aria-label="پنل کاربری"
        >
          <div className="workspace-profile">
            <span aria-hidden="true">{user.display_name?.[0]}</span>
            <div>
              <bdi>{user.display_name}</bdi>
              <p>{role?.label}</p>
            </div>
          </div>
          <NavLink
            to="/app"
            end
            className="workspace-link"
          >
            <NavIcon name="overview" />
            نمای کلی
          </NavLink>
          <NavLink
            to="/app/notifications"
            className="workspace-link"
          >
            <NavIcon name="bell" />
            اعلان‌ها{' '}
            {notification.data?.unread_count > 0 && (
              <span className="ms-auto rounded-full bg-copper px-2 py-0.5 text-xs text-ink">
                {notification.data.unread_count.toLocaleString('fa-IR')}
              </span>
            )}
          </NavLink>
          {user.role === 'SUPPORTER' && (
            <NavLink
              to="/app/saved-replies"
              className="workspace-link"
            >
              <NavIcon name="reply" />
              پاسخ‌های آماده
            </NavLink>
          )}
          <NavLink
            to="/app/tickets"
            end
            className="workspace-link"
          >
            <NavIcon name="tickets" />
            {user.role === 'STUDENT' ? 'تیکت‌های من' : 'صندوق تیکت‌ها'}
          </NavLink>
          {user.capabilities.can_create_ticket && (
            <NavLink
              to="/app/tickets/new"
              className="workspace-link"
            >
              <NavIcon name="new" />
              ثبت تیکت جدید
            </NavLink>
          )}
          <NavLink
            to="/app/profile/password"
            className="workspace-link"
          >
            <NavIcon name="lock" />
            تغییر رمز عبور
          </NavLink>
          {user.capabilities.can_view_admin_dashboard && (
            <NavLink
              to="/app/admin/analytics"
              className="workspace-link"
            >
              <NavIcon name="chart" />
              داشبورد مدیریت
            </NavLink>
          )}
        </nav>
        <main
          id="main"
          className="workspace-main min-w-0 space-y-5"
        >
          {logoutError && <StatusMessage error>{logoutError}</StatusMessage>}
          <Suspense fallback={<StatusMessage>در حال بارگذاری صفحه…</StatusMessage>}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  )
}
