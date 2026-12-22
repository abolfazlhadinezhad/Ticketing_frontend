import { useEffect } from 'react'
import { BrowserRouter, Link, Route, Routes } from 'react-router'

import { startSession } from './api/auth.api.js'

import { RequireAdministrator, RequireSession } from './features/auth/RouteGuards.jsx'
import PublicLayout from './layouts/PublicLayout.jsx'
import WorkspaceLayout from './layouts/WorkspaceLayout.jsx'
import AdminPage from './pages/admin/AdminPage.jsx'
import AuditPage from './pages/admin/AuditPage.jsx'
import FaqArchivePage from './pages/public/FaqArchivePage.jsx'
import FaqDetailPage from './pages/public/FaqDetailPage.jsx'
import HomePage from './pages/public/HomePage.jsx'
import LoginPage from './pages/auth/LoginPage.jsx'
import PasswordPage from './pages/auth/PasswordPage.jsx'
import NotificationsPage from './pages/workspace/NotificationsPage.jsx'
import SavedRepliesPage from './pages/tickets/SavedRepliesPage.jsx'
import TicketDetailPage from './pages/tickets/TicketDetailPage.jsx'
import TicketListPage from './pages/tickets/TicketListPage.jsx'
import TicketNewPage from './pages/tickets/TicketNewPage.jsx'
import WorkspacePage from './pages/workspace/WorkspacePage.jsx'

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
