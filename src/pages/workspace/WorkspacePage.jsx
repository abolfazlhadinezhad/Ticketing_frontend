import { Link } from 'react-router'

import { useApiQuery } from '../../hooks/use-api-query.js'
import { TicketBadges, TicketFeedback } from '../../features/tickets/TicketUi.jsx'
import { dateFormat } from '../../utils/formatters.js'
import { getTickets, getTicketOverview } from '../../api/tickets.api.js'

import { useSession } from '../../features/auth/use-session.js'
import { cardClass } from '../../components/ui/styles.js'

const studentSummaries = [
  { key: 'total', title: 'همهٔ تیکت‌ها', filter: '' },
  { key: 'open', title: 'تیکت‌های باز', filter: '?closed=false' },
  { key: 'closed', title: 'تیکت‌های بسته‌شده', filter: '?closed=true' },
]

const supporterSummaries = [
  { key: 'new', title: 'تیکت‌های جدید', filter: '?status=OPEN' },
  { key: 'urgent', title: 'تیکت‌های فوری', filter: '?priority=URGENT&closed=false' },
  { key: 'waiting', title: 'منتظر پاسخ دانشجو', filter: '?status=WAITING_FOR_STUDENT' },
]

export default function WorkspacePage() {
  const { user } = useSession()
  const overview = useApiQuery(getTicketOverview)
  const isStudent = user.role === 'STUDENT'
  const summaries = isStudent ? studentSummaries : supporterSummaries
  const scope = isStudent ? 'mine' : 'queue'
  const recent = useApiQuery(getTickets, `scope=${scope}&ordering=-updated_at&page_size=5`)

  return (
    <>
      <section className="workspace-hero relative isolate overflow-hidden rounded-3xl px-6 py-9 text-surface sm:px-10">
        <div className="relative z-10">
          <h1 className="text-3xl font-bold">{isStudent ? 'پنل دانشجو' : 'پنل پشتیبان'}</h1>
          <p className="mt-4 leading-8 text-surface/85">
            <bdi>{user.display_name}</bdi>، به سامانه خوش آمدید.
          </p>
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
          {summaries.map(({ key, title, filter }) => (
            <li key={key}>
              <Link
                to={'/app/tickets' + filter}
                className={
                  cardClass +
                  ' summary-item flex flex-wrap items-center justify-between gap-2 hover:border-campus'
                }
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
      <section className="overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <h2 className="text-xl font-extrabold">تیکت‌های اخیر</h2>
          <Link
            className="inline-flex min-h-11 items-center font-bold text-campus"
            to="/app/tickets"
          >
            مشاهدهٔ همه ←
          </Link>
        </div>
        {!recent.data && <TicketFeedback query={recent} />}
        {recent.data?.count === 0 && (
          <p className="p-6 text-muted">هنوز تیکتی برای نمایش وجود ندارد.</p>
        )}
        {recent.data?.count > 0 && (
          <ul className="divide-y divide-line">
            {recent.data.results.map((ticket) => (
              <li key={ticket.id}>
                <Link
                  to={'/app/tickets/' + ticket.id}
                  className="recent-row"
                >
                  <bdi className="text-sm text-muted">{ticket.ticket_number}</bdi>
                  <span className="font-bold wrap-anywhere">{ticket.subject}</span>
                  <TicketBadges ticket={ticket} />
                  <time
                    className="text-sm text-muted"
                    dateTime={ticket.updated_at}
                  >
                    {dateFormat.format(new Date(ticket.updated_at))}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
