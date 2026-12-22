import { Link } from 'react-router'

import { useApiQuery } from '../../hooks/use-api-query.js'
import { getTicketOverview } from '../../api/tickets.api.js'

import { primaryButtonClass } from '../../components/ui/Button.jsx'
import { useSession } from '../../features/auth/use-session.js'
import { cardClass } from '../../components/ui/styles.js'
import { TicketFeedback } from '../../features/tickets/TicketUi.jsx'

const workspaceTitles = {
  STUDENT: 'پنل دانشجو',
  SUPPORTER: 'پنل پشتیبان',
  ADMIN: 'پنل مدیر',
}

export default function WorkspacePage() {
  const { user } = useSession()
  const overview = useApiQuery(getTicketOverview)
  const summaries =
    user.role === 'STUDENT'
      ? [
          ['total', 'همهٔ تیکت‌ها', ''],
          ['open', 'تیکت‌های باز', '?closed=false'],
          ['closed', 'تیکت‌های بسته‌شده', '?closed=true'],
        ]
      : [
          ['new', 'تیکت‌های جدید', '?status=OPEN'],
          ['urgent', 'تیکت‌های فوری', '?priority=URGENT&closed=false'],
          ['waiting', 'منتظر پاسخ دانشجو', '?status=WAITING_FOR_STUDENT'],
        ]
  return (
    <>
      <section className="campus-pattern relative isolate overflow-hidden rounded-3xl px-6 py-11 text-surface sm:px-10">
        <div className="relative z-10">
          <h1 className="text-3xl font-bold">{workspaceTitles[user.role]}</h1>
          <p className="mt-4 leading-8 text-surface/85">
            <bdi>{user.display_name}</bdi>، به سامانه خوش آمدید.
          </p>
          {user.capabilities.can_view_admin_dashboard && (
            <Link
              to="/app/admin/analytics"
              className={`${primaryButtonClass} mt-5 border border-surface/35`}
            >
              داشبورد مدیریت
            </Link>
          )}
        </div>
        <div className="relative z-10 mt-6 flex flex-wrap gap-3">
          <Link
            to="/app/tickets"
            className="rounded-xl border border-surface/50 px-4 py-3 font-bold"
          >
            مشاهدهٔ تیکت‌ها
          </Link>
          {user.capabilities.can_create_ticket && (
            <Link
              to="/app/tickets/new"
              className="rounded-xl bg-copper px-4 py-3 font-bold text-ink"
            >
              ثبت تیکت جدید
            </Link>
          )}
        </div>
      </section>
      {!overview.data ? (
        <TicketFeedback query={overview} />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-3">
          {summaries.map(([key, title, filter]) => (
            <li key={key}>
              <Link
                to={'/app/tickets' + filter}
                className={cardClass + ' grid gap-2 hover:border-campus'}
              >
                <span className="text-sm font-bold text-muted">{title}</span>
                <span className="text-2xl font-bold text-campus">
                  {overview.data[key].toLocaleString('fa-IR')}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
