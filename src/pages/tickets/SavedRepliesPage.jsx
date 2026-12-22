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
  const list = useApiQuery(getSavedReplies, new URLSearchParams({ page, ...filters }).toString(), {
    revision,
  })

  async function save(method, item) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      if (method === 'DELETE') {
        await deleteSavedReply(item.id)
      } else {
        const body = { title: item.title, category: item.category, body: item.body }
        if (method === 'PATCH') await updateSavedReply(item.id, body)
        else await createSavedReply(body)
      }
      setDraft(null)
      setPendingDelete(null)
      setNotice(method === 'DELETE' ? 'پاسخ آماده حذف شد.' : 'پاسخ آماده ذخیره شد.')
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
        <form
          className={cardClass + ' space-y-3'}
          onSubmit={(event) => {
            event.preventDefault()
            save(draft.id ? 'PATCH' : 'POST', draft)
          }}
        >
          {Object.entries({ title: 'عنوان', category: 'دسته', body: 'متن پاسخ آماده' }).map(
            ([key, title]) => (
              <label
                key={key}
                className="block text-sm font-bold"
              >
                {title}
                {key === 'body' ? (
                  <textarea
                    className={fieldClass}
                    value={draft[key]}
                    required
                    maxLength={10000}
                    rows={5}
                    onChange={(event) => setDraft({ ...draft, [key]: event.target.value })}
                  />
                ) : (
                  <input
                    className={fieldClass}
                    value={draft[key]}
                    required={key === 'title'}
                    maxLength={key === 'title' ? 150 : 80}
                    onChange={(event) => setDraft({ ...draft, [key]: event.target.value })}
                  />
                )}
              </label>
            ),
          )}
          <div className="flex gap-2">
            <Button
              type="submit"
              busy={busy}
            >
              ذخیرهٔ پاسخ
            </Button>
            <button
              type="button"
              className="px-3 underline"
              onClick={() => setDraft(null)}
            >
              انصراف
            </button>
          </div>
        </form>
      )}
      <form
        className={cardClass + ' grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]'}
        onSubmit={(event) => {
          event.preventDefault()
          setFilters(Object.fromEntries(new FormData(event.currentTarget)))
          setPage(1)
        }}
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
      {!list.data ? (
        <TicketFeedback query={list} />
      ) : list.data.count ? (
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
                <p className="text-sm leading-7 whitespace-pre-wrap [overflow-wrap:anywhere]">
                  {item.body}
                </p>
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
                          onClick={() => save('DELETE', item)}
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
      ) : (
        <p className={cardClass + ' text-muted'}>پاسخ آماده‌ای پیدا نشد.</p>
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
