import { Link, useLocation, useSearchParams } from 'react-router'

import { useApiQuery } from '../../hooks/use-api-query.js'
import { getTickets, getTicketFilterOptions } from '../../api/tickets.api.js'

import { primaryButtonClass } from '../../components/ui/Button.jsx'
import StatusMessage from '../../components/ui/StatusMessage.jsx'
import { useSession } from '../../features/auth/use-session.js'
import Pagination from '../../components/common/Pagination.jsx'
import { priorities, statuses } from '../../features/tickets/ticket-utils.js'
import { cardClass, fieldClass } from '../../components/ui/styles.js'
import { dateFormat } from '../../utils/formatters.js'
import { TicketBadges, TicketFeedback, TicketRoute } from '../../features/tickets/TicketUi.jsx'

const dateInputs = { date_from: 'از تاریخ', date_to: 'تا تاریخ' }

function SelectFilter({ title, name, values, params }) {
  return (
    <label className="block space-y-2 text-sm font-bold">
      <span>{title}</span>
      <select
        name={name}
        defaultValue={params.get(name) || ''}
        className={fieldClass}
      >
        <option value="">همه</option>
        {Object.entries(values).map(([id, label]) => (
          <option
            key={id}
            value={id}
          >
            {label}
          </option>
        ))}
      </select>
    </label>
  )
}

const names = {
  system_id: 'سامانه',
  section_id: 'بخش',
  subsection_id: 'زیربخش',
  team_id: 'تیم پشتیبانی',
  assignee_id: 'مسئول فردی',
}

const ticketScopes = {
  SUPPORTER: {
    queue: 'صندوق ورودی',
    team: 'تیکت‌های گروهی',
    individual: 'اختصاص‌یافته به من',
    mine: 'تیکت‌های ثبت‌شدهٔ من',
  },
  ADMIN: { all: 'همهٔ تیکت‌ها' },
  STUDENT: { mine: 'تیکت‌های من' },
}

export default function TicketListPage() {
  const { user } = useSession()
  const { state } = useLocation()
  const [params, setParams] = useSearchParams()
  const scopes = ticketScopes[user.role] || ticketScopes.STUDENT
  const scope = params.get('scope') || Object.keys(scopes)[0]
  const request = new URLSearchParams(params)
  request.set('scope', scope)
  const query = useApiQuery(getTickets, request.toString())
  const options = useApiQuery(getTicketFilterOptions)
  const page = Math.max(1, Number(params.get('page')) || 1)

  function setFilter(key, value) {
    const next = new URLSearchParams(params)
    next.delete('page')
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next)
  }

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">{scopes[scope] || 'تیکت‌ها'}</h1>
          {query.data && (
            <p className="mt-2 text-sm text-muted">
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
              onClick={() => setFilter('scope', key)}
            >
              {label}
            </button>
          ))}
        </nav>
      )}
      {state?.notice && <StatusMessage>{state.notice}</StatusMessage>}
      <form
        key={params.toString()}
        className={cardClass + ' grid gap-3 sm:grid-cols-2 xl:grid-cols-3'}
        onSubmit={(event) => {
          event.preventDefault()
          const fields = new FormData(event.currentTarget)
          setParams(
            Object.fromEntries([
              ['scope', scope],
              ...Array.from(fields).filter(([, value]) => value),
            ]),
          )
        }}
      >
        <label className="block space-y-2 text-sm font-bold">
          <span>شماره یا عنوان تیکت</span>
          <input
            type="search"
            maxLength={200}
            name="q"
            defaultValue={params.get('q') || ''}
            className={fieldClass}
          />
        </label>
        <SelectFilter
          title="وضعیت"
          name="status"
          values={statuses}
          params={params}
        />
        <SelectFilter
          title="باز یا بسته"
          name="closed"
          values={{ false: 'باز و در جریان', true: 'بسته‌شده' }}
          params={params}
        />
        {user.role === 'SUPPORTER' && (
          <>
            <SelectFilter
              title="پیام جدید"
              name="unread"
              values={{ true: 'دارای پیام جدید' }}
              params={params}
            />
            <SelectFilter
              title="در انتظار پشتیبان"
              name="awaiting_support"
              values={{ true: 'منتظر پاسخ پشتیبان' }}
              params={params}
            />
          </>
        )}
        <SelectFilter
          title="اولویت"
          name="priority"
          values={priorities}
          params={params}
        />
        <SelectFilter
          title="ترتیب"
          name="ordering"
          values={{
            '-updated_at': 'آخرین تغییر',
            '-priority': 'اولویت بیشتر',
            '-created_at': 'جدیدترین',
          }}
          params={params}
        />
        {Object.entries(dateInputs).map(([key, label]) => (
          <label
            key={key}
            className="block space-y-2 text-sm font-bold"
          >
            <span>{label}</span>
            <input
              type="date"
              name={key}
              defaultValue={params.get(key) || ''}
              className={fieldClass}
            />
          </label>
        ))}
        {options.data &&
          Object.entries(names).map(([key, title]) => (
            <SelectFilter
              key={key}
              title={title}
              name={key}
              params={params}
              values={Object.fromEntries(options.data[key].map(({ id, name }) => [id, name]))}
            />
          ))}
        {options.error && <TicketFeedback query={options} />}
        <button
          type="submit"
          className={primaryButtonClass + ' self-end'}
        >
          اعمال فیلترها
        </button>
      </form>
      {!query.data ? (
        <TicketFeedback query={query} />
      ) : query.data.count ? (
        <>
          <ul
            className="space-y-3"
            aria-label="فهرست تیکت‌ها"
          >
            {query.data.results.map((ticket) => (
              <li key={ticket.id}>
                <Link
                  className={
                    cardClass + ' grid gap-3 hover:border-campus focus-visible:outline-campus'
                  }
                  to={'/app/tickets/' + ticket.id}
                >
                  <div className="flex flex-wrap justify-between gap-2">
                    <bdi className="text-xs font-bold text-campus">{ticket.ticket_number}</bdi>
                    <TicketBadges ticket={ticket} />
                  </div>
                  <h2 className="font-bold [overflow-wrap:anywhere]">{ticket.subject}</h2>
                  <div className="flex flex-wrap justify-between gap-2 text-sm text-muted">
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
            onChange={(next) => {
              const updated = new URLSearchParams(params)
              updated.set('page', next)
              setParams(updated)
            }}
          />
        </>
      ) : (
        <p className={cardClass + ' text-muted'}>تیکتی با این معیارها پیدا نشد.</p>
      )}
    </section>
  )
}
