import { useState } from 'react'

import { useApiQuery } from '../../hooks/use-api-query.js'
import { getTicketHistory } from '../../api/tickets.api.js'

import Pagination from '../../components/common/Pagination.jsx'
import { priorities, statuses } from './ticket-utils.js'
import { cardClass } from '../../components/ui/styles.js'
import { dateFormat } from '../../utils/formatters.js'
import { TicketFeedback } from './TicketUi.jsx'

const labels = {
  CREATED: 'ثبت تیکت',
  ASSIGNMENT_CHANGED: 'تغییر تخصیص',
  MESSAGE_ADDED: 'ارسال پیام',
  PRIORITY_CHANGED: 'تغییر اولویت',
  STATUS_CHANGED: 'تغییر وضعیت',
  TRANSFERRED: 'انتقال تیکت',
  CLOSED: 'بستن تیکت',
  REOPENED: 'بازگشایی تیکت',
  ATTACHMENT_REMOVED: 'حذف پیوست',
}

function routing(snapshot) {
  if (!snapshot) return ''
  return [
    snapshot.system?.name,
    snapshot.section?.name,
    snapshot.subsection?.name,
    snapshot.team?.name,
    snapshot.assignee?.display_name,
  ]
    .filter(Boolean)
    .join(' / ')
}

function EventData({ event }) {
  const { from, to, reason } = event.data
  if (event.kind === 'STATUS_CHANGED' || event.kind === 'PRIORITY_CHANGED') {
    const options = event.kind === 'STATUS_CHANGED' ? statuses : priorities
    return (
      <p className="text-sm text-muted">
        از {options[from]} به {options[to]}
      </p>
    )
  }
  if (event.kind === 'TRANSFERRED' || event.kind === 'ASSIGNMENT_CHANGED') {
    return (
      <div className="space-y-1 text-sm leading-7 text-muted">
        {from && <p>مبدأ {routing(from)}</p>}
        {to && <p>مقصد {routing(to)}</p>}
        {reason && (
          <p className="wrap-anywhere">
            <span className="font-bold">دلیل انتقال</span> {reason}
          </p>
        )}
      </div>
    )
  }
}

export default function TicketHistory({ ticketId, revision }) {
  const [page, setPage] = useState(1)
  const query = useApiQuery(getTicketHistory, { ticketId, page }, { revision })
  return (
    <section
      className={cardClass + ' space-y-4'}
      aria-labelledby="history"
    >
      <h2
        id="history"
        className="text-xl font-bold"
      >
        تاریخچهٔ تیکت
      </h2>
      {!query.data ? (
        <TicketFeedback query={query} />
      ) : (
        <>
          <ol className="space-y-5 border-s border-line ps-5">
            {query.data.results.map((event) => (
              <li
                key={event.id}
                className="relative space-y-1"
              >
                <span
                  className="absolute inset-s-[-1.63rem] top-2 size-3 rounded-full border-2 border-surface bg-campus"
                  aria-hidden="true"
                />
                <p className="font-bold">{labels[event.kind]}</p>
                <p className="text-xs leading-6 text-muted">
                  <time dateTime={event.created_at}>
                    {dateFormat.format(new Date(event.created_at))}
                  </time>
                  {event.actor && (
                    <>
                      {' '}
                      · <bdi>{event.actor.display_name}</bdi>
                    </>
                  )}
                </p>
                <EventData event={event} />
              </li>
            ))}
          </ol>
          <Pagination
            data={query.data}
            page={page}
            onChange={setPage}
            label="صفحه‌بندی تاریخچه"
          />
        </>
      )}
    </section>
  )
}
