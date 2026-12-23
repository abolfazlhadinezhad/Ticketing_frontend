import StatusMessage from '../../components/ui/StatusMessage.jsx'
import { priorities, statuses, ticketError } from './ticket-utils.js'

export function TicketFeedback({ query }) {
  if (query.error) {
    return (
      <div className="space-y-2">
        <StatusMessage error>{ticketError(query.error)}</StatusMessage>
        <button
          type="button"
          className="min-h-11 px-2 font-bold text-campus underline"
          onClick={query.retry}
        >
          تلاش دوباره
        </button>
      </div>
    )
  }
  return (
    <p
      role="status"
      className="loading-line"
    >
      در حال دریافت اطلاعات…
    </p>
  )
}

export function TicketBadges({ ticket }) {
  return (
    <div className="flex flex-wrap gap-2 text-xs font-bold">
      <span
        data-status={ticket.status}
        className="ticket-status rounded-full bg-campus/10 px-2.5 py-1 text-campus"
      >
        {statuses[ticket.status]}
      </span>
      <span
        className={
          'rounded-full px-2.5 py-1 ' +
          (ticket.priority === 'URGENT' ? 'bg-alert/10 text-alert' : 'bg-paper text-muted')
        }
      >
        {ticket.priority === 'URGENT' ? 'فوری' : 'اولویت ' + priorities[ticket.priority]}
      </span>
    </div>
  )
}

export function TicketRoute({ route }) {
  return (
    <>
      {[route.system, route.section, route.subsection]
        .filter(Boolean)
        .map(({ name }) => name)
        .join(' / ')}
    </>
  )
}
