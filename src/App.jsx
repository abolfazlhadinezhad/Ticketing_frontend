import { lazy, useEffect } from 'react'
import { BrowserRouter, Link, Route, Routes } from 'react-router'

import { startSession } from './api/auth.api.js'

import Button from './components/ui/Button.jsx'
import StatusMessage from './components/ui/StatusMessage.jsx'
import { RequireAdministrator, RequireSession } from './features/auth/RouteGuards.jsx'
import PublicLayout from './layouts/PublicLayout.jsx'
import WorkspaceLayout from './layouts/WorkspaceLayout.jsx'
import FaqArchivePage from './pages/public/FaqArchivePage.jsx'
import FaqDetailPage from './pages/public/FaqDetailPage.jsx'
import HomePage from './pages/public/HomePage.jsx'
import LoginPage from './pages/auth/LoginPage.jsx'
import WorkspacePage from './pages/workspace/WorkspacePage.jsx'

function PageLoadError() {
  return (
    <div className="space-y-3">
      <StatusMessage error>
        صفحه بارگذاری نشد. اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.
      </StatusMessage>
      <Button onClick={() => window.location.reload()}>بارگذاری دوبارهٔ صفحه</Button>
    </div>
  )
}

// A deployment can replace a chunk while an older tab is still open.
function lazyPage(load) {
  return lazy(() => load().catch(() => ({ default: PageLoadError })))
}

const AdminPage = lazyPage(() => import('./pages/admin/AdminPage.jsx'))
const AuditPage = lazyPage(() => import('./pages/admin/AuditPage.jsx'))
const PasswordPage = lazyPage(() => import('./pages/auth/PasswordPage.jsx'))
const NotificationsPage = lazyPage(() => import('./pages/workspace/NotificationsPage.jsx'))
const SavedRepliesPage = lazyPage(() => import('./pages/tickets/SavedRepliesPage.jsx'))
const TicketDetailPage = lazyPage(() => import('./pages/tickets/TicketDetailPage.jsx'))
const TicketListPage = lazyPage(() => import('./pages/tickets/TicketListPage.jsx'))
const TicketNewPage = lazyPage(() => import('./pages/tickets/TicketNewPage.jsx'))

export default function App() {
  useEffect(() => {
    startSession()
  }, [])

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route
            index
            element={<HomePage />}
          />
          <Route
            path="faq"
            element={<FaqArchivePage />}
          />
          <Route
            path="faq/:slug"
            element={<FaqDetailPage />}
          />
          <Route
            path="search"
            element={<FaqArchivePage search />}
          />
          <Route
            path="login"
            element={<LoginPage />}
          />
          <Route
            path="*"
            element={
              <div className="space-y-4">
                <h1 className="text-3xl font-bold">صفحه پیدا نشد</h1>
                <Link
                  to="/"
                  className="inline-flex min-h-11 items-center font-bold text-campus underline"
                >
                  بازگشت به صفحهٔ اصلی
                </Link>
              </div>
            }
          />
        </Route>
        <Route element={<RequireSession />}>
          <Route
            path="app"
            element={<WorkspaceLayout />}
          >
            <Route
              index
              element={<WorkspacePage />}
            />
            <Route
              path="profile/password"
              element={<PasswordPage />}
            />
            <Route
              path="notifications"
              element={<NotificationsPage />}
            />
            <Route
              path="saved-replies"
              element={<SavedRepliesPage />}
            />
            <Route
              path="tickets"
              element={<TicketListPage />}
            />
            <Route
              path="tickets/new"
              element={<TicketNewPage />}
            />
            <Route
              path="tickets/:ticketId"
              element={<TicketDetailPage />}
            />
            <Route element={<RequireAdministrator />}>
              <Route
                path="admin/analytics"
                element={<AdminPage />}
              />
              <Route
                path="admin/audit"
                element={<AuditPage />}
              />
            </Route>
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
