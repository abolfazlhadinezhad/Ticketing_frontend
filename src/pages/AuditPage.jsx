import { useState } from 'react'
import Pagination from '../features/faq/Pagination.jsx'
import { cardClass, dateFormat, useTicketQuery } from '../features/tickets/data.js'
import { TicketFeedback } from '../features/tickets/TicketUi.jsx'

export default function AuditPage() {
  const [page, setPage] = useState(1)
  const list = useTicketQuery('admin/audit/?page=' + page)
  return <section className="space-y-4">
    <h1 className="text-3xl font-bold">گزارش عملیات مدیریتی</h1>
    {!list.data ? <TicketFeedback query={list} /> : list.data.count ? <>
      <ul className="space-y-3">{list.data.results.map((event) => <li key={event.id} className={cardClass + ' space-y-2'}>
        <p className="font-bold"><bdi>{event.description}</bdi></p>
        <p className="text-sm text-muted">{event.actor || 'حساب حذف‌شده'} · <time dateTime={event.created_at}>{dateFormat.format(new Date(event.created_at))}</time></p>
        <bdi className="block text-xs text-muted [overflow-wrap:anywhere]">{[event.entity_id, event.ip_address].filter(Boolean).join(' · ')}</bdi>
      </li>)}</ul>
      <Pagination data={list.data} page={page} onChange={setPage} label="صفحه‌بندی گزارش عملیات" />
    </> : <p className={cardClass + ' text-muted'}>هنوز عملیات مدیریتی ثبت نشده است.</p>}
  </section>
}
