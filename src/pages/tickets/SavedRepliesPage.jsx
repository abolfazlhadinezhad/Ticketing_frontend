import { useState } from 'react'
import { Navigate } from 'react-router'

import { useApiQuery } from '../../hooks/use-api-query.js'
import {
  getSavedReplies,
  createSavedReply,
  updateSavedReply,
  deleteSavedReply,
} from '../../api/tickets.api.js'

import Button from '../../components/ui/Button.jsx'
import StatusMessage from '../../components/ui/StatusMessage.jsx'
import Toast from '../../components/ui/Toast.jsx'
import { useSession } from '../../features/auth/use-session.js'
import Pagination from '../../components/common/Pagination.jsx'
import { ticketError } from '../../features/tickets/ticket-utils.js'
import { cardClass, fieldClass } from '../../components/ui/styles.js'
import { TicketFeedback } from '../../features/tickets/TicketUi.jsx'
import SavedReplyForm from '../../features/tickets/SavedReplyForm.jsx'

const empty = { title: '', category: '', body: '' }

function ReplyManager() {
  const [draft, setDraft] = useState(null)
  const [filters, setFilters] = useState({ q: '', category: '' })
  const [revision, setRevision] = useState(0)
  const [page, setPage] = useState(1)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [pendingDelete, setPendingDelete] = useState(null)
  const params = new URLSearchParams({ page, ...filters })
  const list = useApiQuery(getSavedReplies, params.toString(), { revision })

  function search(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setFilters({ q: form.get('q'), category: form.get('category') })
    setPage(1)
  }

  function saveReply(id, fields) {
    const message = 'پاسخ آماده ذخیره شد.'
    if (id) return applyChange(() => updateSavedReply(id, fields), message)
    return applyChange(() => createSavedReply(fields), message)
  }

  function removeReply(id) {
    applyChange(() => deleteSavedReply(id), 'پاسخ آماده حذف شد.')
  }

  async function applyChange(request, message) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await request()
      setDraft(null)
      setPendingDelete(null)
      setNotice(message)
      setPage(1)
      setRevision((previous) => previous + 1)
    } catch (requestError) {
      setError(ticketError(requestError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap justify-between gap-3">
        <h1 className="text-3xl font-bold">پاسخ‌های آماده</h1>
        <Button onClick={() => setDraft(empty)}>پاسخ آمادهٔ جدید</Button>
      </header>
      {error && <StatusMessage error>{error}</StatusMessage>}
      {notice && (
        <Toast
          message={notice}
          dismiss={() => setNotice('')}
        />
      )}
      {draft && (
        <SavedReplyForm
          draft={draft}
          setDraft={setDraft}
          busy={busy}
          onSave={saveReply}
        />
      )}
      <form
        className={cardClass + ' grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]'}
        onSubmit={search}
      >
        <label className="text-sm font-bold">
          جست‌وجو
          <input
            name="q"
            className={fieldClass}
            maxLength={150}
          />
        </label>
        <label className="text-sm font-bold">
          دسته‌بندی
          <input
            name="category"
            className={fieldClass}
            maxLength={80}
          />
        </label>
        <Button type="submit">جست‌وجو</Button>
      </form>
      {!list.data && <TicketFeedback query={list} />}
      {list.data?.count === 0 && (
        <p className={cardClass + ' text-muted'}>پاسخ آماده‌ای پیدا نشد.</p>
      )}
      {list.data?.count > 0 && (
        <>
          <ul className="space-y-3">
            {list.data.results.map((item) => (
              <li
                key={item.id}
                className={cardClass + ' space-y-2'}
              >
                <h2 className="font-bold">{item.title}</h2>
                <p className="text-xs text-muted">
                  {[item.is_personal ? 'شخصی' : item.team_name, item.category]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                <p className="text-sm leading-7 whitespace-pre-wrap wrap-anywhere">{item.body}</p>
                {item.is_personal && (
                  <div className="flex gap-3">
                    <button
                      type="button"
                      className="min-h-11 font-bold text-campus"
                      onClick={() => setDraft(item)}
                    >
                      ویرایش
                    </button>
                    {pendingDelete === item.id ? (
                      <>
                        <Button
                          busy={busy}
                          onClick={() => removeReply(item.id)}
                        >
                          تأیید حذف پاسخ
                        </Button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(null)}
                        >
                          انصراف
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="min-h-11 text-alert"
                        onClick={() => setPendingDelete(item.id)}
                      >
                        حذف
                      </button>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
          <Pagination
            data={list.data}
            page={page}
            onChange={setPage}
            label="صفحه‌بندی پاسخ‌های آماده"
          />
        </>
      )}
    </section>
  )
}

export default function SavedRepliesPage() {
  const { user } = useSession()
  return user.role === 'SUPPORTER' ? (
    <ReplyManager />
  ) : (
    <Navigate
      to="/app"
      replace
    />
  )
}
