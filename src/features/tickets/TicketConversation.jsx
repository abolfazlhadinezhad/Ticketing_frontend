import { useRef, useState } from 'react'

import { useApiQuery } from '../../hooks/use-api-query.js'
import {
  downloadTicketAttachment,
  getTicketMessages,
  sendTicketMessage,
} from '../../api/tickets.api.js'

import Button from '../../components/ui/Button.jsx'
import StatusMessage from '../../components/ui/StatusMessage.jsx'
import Pagination from '../../components/common/Pagination.jsx'
import { ticketError } from './ticket-utils.js'
import { cardClass, fieldClass } from '../../components/ui/styles.js'
import { dateFormat } from '../../utils/formatters.js'
import TicketFiles from './TicketFiles.jsx'
import { TicketFeedback } from './TicketUi.jsx'
import ReplyPicker from './ReplyPicker.jsx'
import { useMessageReads } from './use-message-reads.js'

const authorLabels = { OWNER: 'ثبت‌کننده', SUPPORT: 'پشتیبان', ADMIN: 'مدیر سامانه' }

function DownloadAttachment({ file }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function download() {
    setBusy(true)
    setError('')
    try {
      const data = await downloadTicketAttachment(file.download_url)
      const url = URL.createObjectURL(data)
      const link = document.createElement('a')
      link.href = url
      link.download = file.original_name
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (requestError) {
      setError(ticketError(requestError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <li className="space-y-1">
      <button
        className="min-h-11 max-w-full rounded-lg border border-line bg-paper px-3 text-start text-sm font-bold text-campus"
        type="button"
        disabled={busy}
        onClick={download}
      >
        {busy ? (
          'در حال دانلود…'
        ) : (
          <>
            دانلود <bdi className="[overflow-wrap:anywhere]">{file.original_name}</bdi>
          </>
        )}
      </button>
      {error && <StatusMessage error>{error}</StatusMessage>}
    </li>
  )
}

export default function TicketConversation({
  ticketId,
  userId,
  canReply,
  canUseSavedReplies,
  revision,
  onChange,
}) {
  const [page, setPage] = useState(1)
  const [body, setBody] = useState('')
  const [files, setFiles] = useState([])
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(null)
  const [error, setError] = useState('')
  const [picker, setPicker] = useState(false)
  const thread = useRef(null)
  const query = useApiQuery(getTicketMessages, { ticketId, page }, { revision })
  useMessageReads(ticketId, thread, query.data?.results, userId)

  async function send(event) {
    event.preventDefault()
    if (busy) return
    if (!body.trim()) {
      setError('متن پیام را وارد کنید.')
      return
    }
    setBusy(true)
    setError('')
    setProgress(null)
    try {
      await sendTicketMessage(ticketId, { body }, files, setProgress)
      setBody('')
      setFiles([])
      setPage(Math.ceil(((query.data?.count || 0) + 1) / 20))
      onChange('پیام ارسال شد.')
      setPicker(false)
    } catch (requestError) {
      setError(ticketError(requestError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section
      className={cardClass + ' space-y-4'}
      aria-labelledby="thread"
    >
      <h2
        id="thread"
        className="text-xl font-bold"
      >
        مکالمه
      </h2>
      {!query.data ? (
        <TicketFeedback query={query} />
      ) : (
        <>
          <ol
            ref={thread}
            className="space-y-3"
          >
            {query.data.results.map((item) => (
              <li
                key={item.id}
                data-message-id={item.id}
                className={
                  'space-y-2 rounded-xl border p-4 ' +
                  (item.author_kind === 'OWNER'
                    ? 'border-line bg-paper'
                    : 'border-line border-s-4 border-s-campus bg-campus/5')
                }
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-sm font-bold">
                    {item.author.display_name}{' '}
                    <span className="text-xs font-normal text-muted">
                      · {authorLabels[item.author_kind]}
                    </span>
                  </span>
                  <time
                    className="text-xs text-muted"
                    dateTime={item.created_at}
                  >
                    {dateFormat.format(new Date(item.created_at))}
                  </time>
                </div>
                <p className="leading-8 whitespace-pre-wrap [overflow-wrap:anywhere]">{item.body}</p>
                {item.attachments.length > 0 && (
                  <ul className="flex flex-wrap gap-2">
                    {item.attachments.map((file) => (
                      <DownloadAttachment
                        key={file.id}
                        file={file}
                      />
                    ))}
                  </ul>
                )}
                {item.author.id === userId && (
                  <p className="text-xs text-muted">
                    {item.read_at
                      ? 'مشاهده شد · ' + dateFormat.format(new Date(item.read_at))
                      : 'در انتظار مشاهده'}
                  </p>
                )}
              </li>
            ))}
          </ol>
          <Pagination
            data={query.data}
            page={page}
            onChange={setPage}
            label="صفحه‌بندی مکالمه"
          />
        </>
      )}
      {canReply && (
        <form
          className="space-y-3 border-t border-line pt-4"
          onSubmit={send}
        >
          {canUseSavedReplies && (
            <div className="space-y-2">
              <button
                type="button"
                className="min-h-11 text-sm font-bold text-campus underline"
                aria-expanded={picker}
                onClick={() => setPicker(!picker)}
              >
                درج پاسخ آماده
              </button>
              {picker && (
                <ReplyPicker
                  ticketId={ticketId}
                  select={(value) => {
                    setBody((draft) => [draft, value].filter(Boolean).join('\n\n').slice(0, 10000))
                    setPicker(false)
                  }}
                />
              )}
            </div>
          )}
          <label className="block space-y-2 text-sm font-bold">
            <span>متن پیام</span>
            <textarea
              value={body}
              rows={4}
              maxLength={10000}
              required
              disabled={busy}
              className={fieldClass}
              onChange={(event) => setBody(event.target.value)}
            />
          </label>
          <TicketFiles
            files={files}
            onChange={setFiles}
            disabled={busy}
          />
          {error && <StatusMessage error>{error}</StatusMessage>}
          {busy && files.length > 0 && (
            <progress
              aria-label="پیشرفت ارسال پیام"
              max={100}
              value={progress ?? undefined}
              className="w-full accent-campus"
            />
          )}
          <Button
            type="submit"
            busy={busy}
          >
            ارسال پیام
          </Button>
        </form>
      )}
    </section>
  )
}
