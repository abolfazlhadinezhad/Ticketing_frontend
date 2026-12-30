import { Link, useLocation, useSearchParams } from 'react-router'

import { useApiQuery } from '../../hooks/use-api-query.js'
import { getTickets } from '../../api/tickets.api.js'

import { primaryButtonClass } from '../../components/ui/Button.jsx'
import StatusMessage from '../../components/ui/StatusMessage.jsx'
import { useSession } from '../../features/auth/use-session.js'
import Pagination from '../../components/common/Pagination.jsx'
import TicketFilters from '../../features/tickets/TicketFilters.jsx'
import { cardClass } from '../../components/ui/styles.js'
import { dateFormat } from '../../utils/formatters.js'
import { TicketBadges, TicketFeedback, TicketRoute } from '../../features/tickets/TicketUi.jsx'

const ticketScopes = {
  SUPPORTER: {
    queue: 'صندوق ورودی',
    team: 'تیکت‌های گروهی',
    individual: 'اختصاص‌یافته به من',
    mine: 'تیکت‌های ثبت‌شدهٔ من',
  },
  STUDENT: { mine: 'تیکت‌های من' },
}

export default function TicketListPage() {
  const { user } = useSession()
  const { state, search } = useLocation()
  const [params, setParams] = useSearchParams()
  const scopes = ticketScopes[user.role] || ticketScopes.STUDENT
  const scope = params.get('scope') || Object.keys(scopes)[0]
  const request = new URLSearchParams(params)
  request.set('scope', scope)
  const query = useApiQuery(getTickets, request.toString())
  const page = Math.max(1, Number(params.get('page')) || 1)

  const hasFilters = [...params.keys()].some((key) => key !== 'scope' && key !== 'page')

  function changePage(pageNumber) {
    const next = new URLSearchParams(params)
    next.set('page', pageNumber)
    setParams(next)
  }

  function selectScope(value) {
    const next = new URLSearchParams(params)
    next.delete('page')
    next.set('scope', value)
    setParams(next)
  }

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">{scopes[scope] || 'تیکت‌ها'}</h1>
          {query.data && (
            <p
              className="mt-2 text-sm text-muted"
              role="status"
            >
              {query.data.count.toLocaleString('fa-IR')} تیکت
            </p>
          )}
        </div>
        {user.capabilities.can_create_ticket && (
          <Link
            className={primaryButtonClass}
            to="/app/tickets/new"
          >
            ثبت تیکت جدید
          </Link>
        )}
      </header>
      {Object.keys(scopes).length > 1 && (
        <nav
          aria-label="صندوق‌های تیکت"
          className="flex flex-wrap gap-2"
        >
          {Object.entries(scopes).map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={scope === key}
              className="min-h-11 rounded-xl border border-line bg-surface px-3 text-sm font-bold aria-pressed:bg-campus aria-pressed:text-surface"
              onClick={() => selectScope(key)}
            >
              {label}
            </button>
          ))}
        </nav>
      )}
      {state?.notice && <StatusMessage>{state.notice}</StatusMessage>}
      <TicketFilters
        params={params}
        scope={scope}
        role={user.role}
        onApply={setParams}
      />
      {hasFilters && (
        <Link
          className="inline-flex min-h-11 items-center text-sm font-bold text-campus underline underline-offset-4"
          to={'?' + new URLSearchParams({ scope })}
        >
          پاک‌کردن جست‌وجو و فیلترها
        </Link>
      )}
      <TicketResults
        query={query}
        search={search}
        page={page}
        onPageChange={changePage}
      />
    </section>
  )
}

function TicketResults({ query, search, page, onPageChange }) {
  if (!query.data) return <TicketFeedback query={query} />
  if (!query.data.count) return <EmptyInbox />

  return (
    <>
      <ul
        className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface"
        aria-label="فهرست تیکت‌ها"
      >
        {query.data.results.map((ticket) => (
          <li key={ticket.id}>
            <Link
              className="ticket-row"
              to={'/app/tickets/' + ticket.id}
              state={{ listSearch: search }}
            >
              <TicketBadges ticket={ticket} />
              <h2 className="font-bold wrap-anywhere">{ticket.subject}</h2>
              <div className="flex flex-wrap justify-between gap-2 text-sm text-muted wrap-anywhere">
                <span>
                  <TicketRoute route={ticket.route} />
                </span>
                <time dateTime={ticket.updated_at}>
                  {dateFormat.format(new Date(ticket.updated_at))}
                </time>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <Pagination
        data={query.data}
        page={page}
        label="صفحه‌بندی تیکت‌ها"
        onChange={onPageChange}
      />
    </>
  )
}

function EmptyInbox() {
  return (
    <div className={cardClass + ' flex items-center gap-4'}>
      <svg
        aria-hidden="true"
        viewBox="0 0 48 48"
        className="size-12 shrink-0 text-campus"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path d="M5 27 13 12h22l8 15v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2Z" />
        <path d="M5 27h12l3 5h8l3-5h12M15 22h18" />
      </svg>
      <div>
        <h2 className="font-bold">تیکتی با این معیارها پیدا نشد.</h2>
        <p className="mt-1 text-sm leading-7 text-muted">
          صندوق انتخابی و فیلترهای جست‌وجو را بررسی کنید.
        </p>
      </div>
    </div>
  )
}
