import AttachmentPreview from './AttachmentPreview.jsx'

const dateFormat = new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium' })

function OfficialSupporterBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-campus px-2.5 py-1 text-xs font-bold text-surface">
      <span aria-hidden="true">✓</span> پاسخ رسمی پشتیبان
    </span>
  )
}

export default function AnswerCard({ answer, privateAnswer = false, children }) {
  const privateStatus = {
    PENDING: 'در انتظار بررسی',
    REJECTED: 'ردشده',
    HIDDEN: 'مخفی‌شده',
  }
  return (
    <article
      className={
        'answer-card space-y-3 rounded-2xl border bg-surface p-5 sm:p-6 ' +
        (answer.is_official ? 'official-answer border-campus/30' : 'border-line')
      }
    >
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            aria-hidden="true"
            className="answer-avatar"
          >
            {answer.author_display_name?.[0]}
          </span>
          <h3 className="font-bold wrap-anywhere">{answer.author_display_name}</h3>
          {answer.is_official && <OfficialSupporterBadge />}
          {privateAnswer && (
            <span className="rounded-full bg-copper/45 px-2.5 py-1 text-xs font-bold">
              {privateStatus[answer.moderation_status]}
            </span>
          )}
        </div>
        <time
          dateTime={answer.created_at}
          className="text-sm text-muted"
        >
          {dateFormat.format(new Date(answer.created_at))}
        </time>
      </header>
      <p className="leading-8 whitespace-pre-wrap wrap-anywhere">{answer.body}</p>
      {answer.attachments?.length > 0 && (
        <ul
          className="grid gap-2 sm:grid-cols-2"
          aria-label="پیوست‌های پاسخ"
        >
          {answer.attachments.map((item) => (
            <AttachmentPreview
              item={item}
              key={item.id}
            />
          ))}
        </ul>
      )}
      {children}
    </article>
  )
}
