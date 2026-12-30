import { useRef, useState } from 'react'

import { useApiQuery } from '../../hooks/use-api-query.js'
import { getTicketMessages, sendTicketMessage } from '../../api/tickets.api.js'

import Button from '../../components/ui/Button.jsx'
import StatusMessage from '../../components/ui/StatusMessage.jsx'
import Pagination from '../../components/common/Pagination.jsx'
import { ticketError } from './ticket-utils.js'
import { cardClass, fieldClass } from '../../components/ui/styles.js'
import TicketMessage from './TicketMessage.jsx'
import TicketFiles from './TicketFiles.jsx'
import { TicketFeedback } from './TicketUi.jsx'
import ReplyPicker from './ReplyPicker.jsx'
import { useMessageReads } from './use-message-reads.js'

const messagesPerPage = 20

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

  function insertReply(text) {
    if (!text) return
    const combined = body ? body + '\n\n' + text : text
    setBody(combined.slice(0, 10000))
    setPicker(false)
  }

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
      const total = (query.data?.count ?? 0) + 1
      setPage(Math.ceil(total / messagesPerPage))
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
            className="conversation-list space-y-5"
          >
            {query.data.results.map((item) => (
              <TicketMessage
                key={item.id}
                message={item}
                userId={userId}
              />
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
                  select={insertReply}
                />
              )}
            </div>
          )}
          <label className="block space-y-2 text-sm font-bold">
            <span>متن پیام</span>
            <textarea
              value={body}
              rows={3}
              placeholder="پیام خود را بنویسید…"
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
