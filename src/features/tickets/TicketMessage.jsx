import { useState } from 'react'
import { downloadTicketAttachment } from '../../api/tickets.api.js'
import StatusMessage from '../../components/ui/StatusMessage.jsx'
import { dateFormat } from '../../utils/formatters.js'
import { ticketError } from './ticket-utils.js'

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
            دانلود <bdi className="wrap-anywhere">{file.original_name}</bdi>
          </>
        )}
      </button>
      {error && <StatusMessage error>{error}</StatusMessage>}
    </li>
  )
}

export default function TicketMessage({ message, userId }) {
  const isMine = message.author.id === userId

  return (
    <li
      data-message-id={message.id}
      data-incoming={!isMine}
      data-author={message.author_kind}
      className="message-bubble space-y-2"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-sm font-bold">
          {message.author.display_name}{' '}
          <span className="message-role">{authorLabels[message.author_kind]}</span>
        </span>
        <time
          className="text-xs text-muted"
          dateTime={message.created_at}
        >
          {dateFormat.format(new Date(message.created_at))}
        </time>
      </div>
      <p className="leading-8 whitespace-pre-wrap wrap-anywhere">{message.body}</p>
      {message.attachments.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {message.attachments.map((file) => (
            <DownloadAttachment
              key={file.id}
              file={file}
            />
          ))}
        </ul>
      )}
      {isMine && (
        <p className="text-xs text-muted">
          {message.read_at
            ? 'مشاهده شد · ' + dateFormat.format(new Date(message.read_at))
            : 'در انتظار مشاهده'}
        </p>
      )}
    </li>
  )
}
