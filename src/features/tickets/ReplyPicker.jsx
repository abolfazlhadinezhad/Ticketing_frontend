import { useState } from 'react'

import { useApiQuery } from '../../hooks/use-api-query.js'
import { getSavedReplies } from '../../api/tickets.api.js'

import Pagination from '../../components/common/Pagination.jsx'
import { fieldClass } from '../../components/ui/styles.js'
import { TicketFeedback } from './TicketUi.jsx'

export default function ReplyPicker({ ticketId, select }) {
  const [filters, setFilters] = useState({ q: '', category: '' })
  const [page, setPage] = useState(1)
  const query = useApiQuery(
    getSavedReplies,
    new URLSearchParams({ ticket_id: ticketId, page, ...filters }).toString(),
  )
  return (
    <aside className="space-y-2 rounded-lg border border-line p-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="text-sm">
          جست‌وجوی پاسخ آماده
          <input
            className={fieldClass}
            value={filters.q}
            onChange={(event) => {
              setFilters({ ...filters, q: event.target.value })
              setPage(1)
            }}
          />
        </label>
        <label className="text-sm">
          دستهٔ پاسخ
          <input
            className={fieldClass}
            value={filters.category}
            onChange={(event) => {
              setFilters({ ...filters, category: event.target.value })
              setPage(1)
            }}
          />
        </label>
      </div>
      {!query.data ? (
        <TicketFeedback query={query} />
      ) : query.data.count ? (
        <>
          <ul className="space-y-1">
            {query.data.results.map((reply) => (
              <li key={reply.id}>
                <button
                  type="button"
                  className="min-h-11 w-full rounded-lg bg-paper px-3 text-start font-bold text-campus"
                  onClick={() => select(reply.body)}
                >
                  {reply.title} <small className="font-normal text-muted">{reply.category}</small>
                </button>
              </li>
            ))}
          </ul>
          <Pagination
            data={query.data}
            page={page}
            onChange={setPage}
            label="صفحه‌بندی پاسخ‌های آماده"
          />
        </>
      ) : (
        <p className="text-sm text-muted">پاسخ آماده‌ای پیدا نشد.</p>
      )}
    </aside>
  )
}
