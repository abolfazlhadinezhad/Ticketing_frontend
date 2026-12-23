import { useState } from 'react'
import { Link } from 'react-router'

import { useApiQuery } from '../../hooks/use-api-query.js'
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../../api/notifications.api.js'

import Button from '../../components/ui/Button.jsx'
import StatusMessage from '../../components/ui/StatusMessage.jsx'
import Pagination from '../../components/common/Pagination.jsx'
import { ticketError } from '../../features/tickets/ticket-utils.js'
import { cardClass } from '../../components/ui/styles.js'
import { dateFormat } from '../../utils/formatters.js'
import { TicketFeedback } from '../../features/tickets/TicketUi.jsx'

export default function NotificationsPage() {
  const [unread, setUnread] = useState(false)
  const [page, setPage] = useState(1)
  const [revision, setRevision] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const list = useApiQuery(getNotifications, { page, unread }, { revision })

  async function mark(id) {
    setBusy(true)
    setError('')
    try {
      if (id) await markNotificationRead(id)
      else await markAllNotificationsRead()
      setPage(1)
      setRevision((value) => value + 1)
      window.dispatchEvent(new Event('ticket-notifications-read'))
    } catch (requestError) {
      setError(ticketError(requestError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">اعلان‌ها</h1>
        <Button
          busy={busy}
          onClick={() => mark()}
        >
          خواندن همه
        </Button>
      </header>
      <label className="flex min-h-11 items-center gap-2 text-sm font-bold">
        <input
          type="checkbox"
          checked={unread}
          onChange={(event) => {
            setUnread(event.target.checked)
            setPage(1)
          }}
        />
        فقط خوانده‌نشده‌ها
      </label>
      {error && <StatusMessage error>{error}</StatusMessage>}
      {!list.data ? (
        <TicketFeedback query={list} />
      ) : list.data.results.length ? (
        <>
          <ul className="space-y-3">
            {list.data.results.map((item) => (
              <li
                key={item.id}
                className={
                  cardClass +
                  ' flex flex-wrap items-center justify-between gap-4 ' +
                  (item.read_at ? '' : 'border-s-4 border-s-campus bg-campus/5')
                }
              >
                <div className="min-w-0 space-y-2">
                  <Link
                    className="block w-fit font-extrabold text-campus wrap-anywhere hover:text-campus-deep"
                    to={item.link}
                  >
                    {item.title}
                  </Link>
                  <time
                    className="text-sm text-muted"
                    dateTime={item.created_at}
                  >
                    {dateFormat.format(new Date(item.created_at))}
                  </time>
                </div>
                {item.read_at ? (
                  <span className="text-xs text-muted">خوانده‌شده</span>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    className="min-h-11 rounded-lg border border-line px-3 text-sm font-bold"
                    onClick={() => mark(item.id)}
                  >
                    علامت‌گذاری به‌عنوان خوانده‌شده
                  </button>
                )}
              </li>
            ))}
          </ul>
          <Pagination
            data={list.data}
            page={page}
            onChange={setPage}
            label="صفحه‌بندی اعلان‌ها"
          />
        </>
      ) : (
        <p className={cardClass + ' text-muted'}>اعلانی برای نمایش وجود ندارد.</p>
      )}
    </section>
  )
}
