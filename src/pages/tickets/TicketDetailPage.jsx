import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'

import { useApiQuery } from '../../hooks/use-api-query.js'
import { getTicketDetails } from '../../api/tickets.api.js'

import { acknowledgeTicketOpen } from '../../api/notifications.api.js'
import StatusMessage from '../../components/ui/StatusMessage.jsx'
import Toast from '../../components/ui/Toast.jsx'
import { cardClass } from '../../components/ui/styles.js'
import { dateFormat } from '../../utils/formatters.js'
import TicketActions from '../../features/tickets/TicketActions.jsx'
import TicketConversation from '../../features/tickets/TicketConversation.jsx'
import TicketHistory from '../../features/tickets/TicketHistory.jsx'
import TicketFeedbackPanel from '../../features/tickets/TicketFeedbackPanel.jsx'
import { useSession } from '../../features/auth/use-session.js'
import { TicketBadges, TicketFeedback, TicketRoute } from '../../features/tickets/TicketUi.jsx'

function TicketDetail({ id }) {
  const { user } = useSession()
  const { state } = useLocation()
  const [revision, setRevision] = useState(0)
  const [notice, setNotice] = useState(state?.created ? 'تیکت شما با موفقیت ثبت شد.' : '')
  const query = useApiQuery(getTicketDetails, id, { revision })

  function update(message) {
    setNotice(message)
    setRevision((value) => value + 1)
  }

  const ticket = query.data
  const [readError, setReadError] = useState(false)
  const openedId = ticket?.id
  useEffect(() => {
    if (!openedId) return
    acknowledgeTicketOpen(openedId).then(
      () => window.dispatchEvent(new Event('ticket-notifications-read')),
      () => setReadError(true),
    )
  }, [openedId])
  const defaultList =
    user.role === 'SUPPORTER' && ticket?.created_by_me ? '/app/tickets?scope=mine' : '/app/tickets'
  const returnTo = state?.listSearch ? '/app/tickets' + state.listSearch : defaultList
  const canUseSavedReplies =
    (user.role === 'ADMIN' && user.capabilities.can_view_admin_dashboard) ||
    (user.role === 'SUPPORTER' && ticket && !ticket.created_by_me)
  return (
    <div className="space-y-5">
      <Link
        to={returnTo}
        className="inline-flex min-h-11 items-center text-sm font-bold text-campus hover:underline"
      >
        بازگشت به تیکت‌ها
      </Link>
      {readError && (
        <StatusMessage error>
          وضعیت خواندن اعلان‌ها به‌روز نشد. صفحه را دوباره بارگذاری کنید.
        </StatusMessage>
      )}
      {notice && (
        <Toast
          message={notice}
          dismiss={() => setNotice('')}
        />
      )}
      {ticket ? (
        <>
          <header className={cardClass + ' space-y-3'}>
            <div className="flex flex-wrap justify-between gap-2">
              <bdi className="text-sm font-bold text-campus">{ticket.ticket_number}</bdi>
              <TicketBadges ticket={ticket} />
            </div>
            <h1 className="text-2xl leading-relaxed font-bold wrap-anywhere sm:text-3xl">
              {ticket.subject}
            </h1>
            <div className="grid gap-3 text-sm text-muted sm:grid-cols-2">
              <p>
                <TicketRoute route={ticket.route} />
              </p>
              <p>
                <span className="font-bold">تیم مسئول</span> <bdi>{ticket.assigned_team.name}</bdi>
                {ticket.assignee && (
                  <>
                    {' '}
                    · <bdi>{ticket.assignee.display_name}</bdi>
                  </>
                )}
              </p>
              <p>
                <span className="font-bold">ثبت‌کننده</span>{' '}
                <bdi>{ticket.created_by.display_name}</bdi>
              </p>
              <time dateTime={ticket.created_at}>
                {dateFormat.format(new Date(ticket.created_at))}
              </time>
            </div>
          </header>
          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(21rem,32%)]">
            <div className="min-w-0">
              <TicketConversation
                ticketId={id}
                userId={user.id}
                canReply={ticket.allowed_actions.includes('REPLY')}
                canUseSavedReplies={canUseSavedReplies}
                revision={revision}
                onChange={update}
              />
            </div>
            <div className="min-w-0 space-y-4">
              <TicketActions
                ticket={ticket}
                onChange={update}
              />
              {((ticket.status === 'CLOSED' && ticket.created_by_me && user.role === 'STUDENT') ||
                user.role === 'ADMIN') && (
                <TicketFeedbackPanel
                  ticket={ticket}
                  revision={revision}
                  onChange={update}
                />
              )}
              <TicketHistory
                ticketId={id}
                revision={revision}
              />
            </div>
          </div>
        </>
      ) : (
        <TicketFeedback query={query} />
      )}
    </div>
  )
}

export default function TicketDetailPage() {
  const { ticketId } = useParams()
  return (
    <TicketDetail
      key={ticketId}
      id={ticketId}
    />
  )
}
