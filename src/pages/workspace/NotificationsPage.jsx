import { useState } from 'react'
import { Link } from 'react-router'

import { useApiQuery } from '../../hooks/use-api-query.js'
import { getNotifications } from '../../api/notifications.api.js'
import Pagination from '../../components/common/Pagination.jsx'
import { cardClass } from '../../components/ui/styles.js'
import { dateFormat } from '../../utils/formatters.js'
import QueryFeedback from '../../components/common/QueryFeedback.jsx'

export default function NotificationsPage() {
  const [unread, setUnread] = useState(false)
  const [page, setPage] = useState(1)
  const list = useApiQuery(getNotifications, unread, { page })
  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">اعلان‌ها</h1>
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
      {!list.data && <QueryFeedback query={list} />}
      {list.data?.results.length === 0 && (
        <p className={cardClass + ' text-muted'}>اعلانی برای نمایش وجود ندارد.</p>
      )}
      {list.data?.results.length > 0 && (
        <>
          <ul className="space-y-3">
            {list.data.results.map((item) => (
              <Notification
                key={item.id}
                item={item}
              />
            ))}
          </ul>
          <Pagination
            data={list.data}
            page={page}
            onChange={setPage}
            label="صفحه‌بندی اعلان‌ها"
          />
        </>
      )}
    </section>
  )
}

function Notification({ item }) {
  const isRead = Boolean(item.read_at)
  return (
    <li
      className={
        cardClass +
        ' flex flex-wrap items-center justify-between gap-4 ' +
        (isRead ? '' : 'border-s-4 border-s-campus bg-campus/5')
      }
    >
      <div className="min-w-0 space-y-2">
        <Link
          className="block w-fit font-extrabold text-campus wrap-anywhere hover:text-campus-deep"
          to={item.link}
        >
          {item.title} · {item.subject}
        </Link>
        <time
          className="text-sm text-muted"
          dateTime={item.created_at}
        >
          {dateFormat.format(new Date(item.created_at))}
        </time>
      </div>
      <span
        className={
          isRead
            ? 'text-xs text-muted'
            : 'rounded-full bg-campus px-3 py-1 text-xs font-bold text-surface'
        }
      >
        {isRead ? 'خوانده‌شده' : 'خوانده‌نشده'}
      </span>
    </li>
  )
}
