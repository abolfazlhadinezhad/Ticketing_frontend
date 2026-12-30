import { useState } from 'react'
import { sendTicketMessage } from '../../api/tickets.api.js'
import Button from '../../components/ui/Button.jsx'
import StatusMessage from '../../components/ui/StatusMessage.jsx'
import { fieldClass } from '../../components/ui/styles.js'
import { ticketError } from './ticket-utils.js'
import ReplyPicker from './ReplyPicker.jsx'
import TicketFiles from './TicketFiles.jsx'

export default function TicketReplyForm({ ticketId, canReply, canUseSavedReplies, onSent }) {
  const [body, setBody] = useState('')
  const [files, setFiles] = useState([])
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(null)
  const [error, setError] = useState('')
  const [picker, setPicker] = useState(false)

  if (!canReply) return null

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
      onSent()
      setPicker(false)
    } catch (requestError) {
      setError(ticketError(requestError))
    } finally {
      setBusy(false)
    }
  }

  return (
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
  )
}
