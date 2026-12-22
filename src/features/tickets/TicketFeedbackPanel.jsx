import { useState } from 'react'

import { useApiQuery } from '../../hooks/use-api-query.js'
import { getTicketFeedback, saveTicketFeedback } from '../../api/tickets.api.js'

import Button from '../../components/ui/Button.jsx'
import StatusMessage from '../../components/ui/StatusMessage.jsx'
import { ticketError } from './ticket-utils.js'
import { cardClass, fieldClass } from '../../components/ui/styles.js'
import { feedbackTags } from './feedback-options.js'
import { TicketFeedback } from './TicketUi.jsx'

function RatingForm({ initial, ticketId, saved }) {
  const [rating, setRating] = useState(initial?.rating || '')
  const [comment, setComment] = useState(initial?.comment || '')
  const [tags, setTags] = useState(initial?.tags || [])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await saveTicketFeedback(ticketId, { rating: Number(rating), comment, tags })
      saved()
    } catch (requestError) {
      setError(ticketError(requestError))
    } finally {
      setBusy(false)
    }
  }
  return (
    <form
      className="space-y-4"
      onSubmit={submit}
    >
      <fieldset className="space-y-2">
        <legend className="font-bold">امتیاز از پنج</legend>
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5].map((score) => (
            <label
              key={score}
              className="flex min-h-11 items-center gap-1 rounded-lg border border-line px-2"
            >
              <input
                type="radio"
                name="rating"
                value={score}
                checked={rating === score}
                onChange={() => setRating(score)}
                required
              />
              <span>{score.toLocaleString('fa-IR')} ستاره</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block space-y-2 font-bold">
        نظر شما
        <textarea
          className={fieldClass}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          maxLength={2000}
          rows={3}
        />
      </label>
      <fieldset className="space-y-2">
        <legend className="font-bold">گزینه‌های بازخورد</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {Object.entries(feedbackTags).map(([key, label]) => (
            <label
              key={key}
              className="flex min-h-11 items-center gap-2 rounded-lg bg-paper px-2 text-sm"
            >
              <input
                type="checkbox"
                checked={tags.includes(key)}
                onChange={(event) =>
                  setTags(event.target.checked ? [...tags, key] : tags.filter((tag) => tag !== key))
                }
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      {error && <StatusMessage error>{error}</StatusMessage>}
      <Button
        type="submit"
        busy={busy}
      >
        {initial ? 'ذخیرهٔ ویرایش' : 'ثبت بازخورد'}
      </Button>
    </form>
  )
}

export default function TicketFeedbackPanel({ ticket, revision, onChange }) {
  const query = useApiQuery(getTicketFeedback, ticket.id, { revision })
  const editable = ticket.allowed_actions.includes('FEEDBACK')
  if (!query.data) return <TicketFeedback query={query} />
  const current = query.data.find((item) => item.active)
  const history = query.data.filter((item) => !item.active || !editable)
  if (!editable && !history.length) return null
  return (
    <section
      className={cardClass + ' space-y-5'}
      aria-labelledby="feedback"
    >
      <h2
        id="feedback"
        className="text-xl font-bold"
      >
        بازخورد رسیدگی
      </h2>
      {editable && (
        <RatingForm
          key={ticket.handling_cycle + ':' + current?.updated_at}
          initial={current}
          ticketId={ticket.id}
          saved={() => onChange('بازخورد ذخیره شد.')}
        />
      )}
      {history.length > 0 && (
        <ul className="space-y-2">
          {history.map((item) => (
            <li
              key={item.cycle}
              className="rounded-xl bg-paper p-3"
            >
              <p className="font-bold">
                چرخهٔ {item.cycle.toLocaleString('fa-IR')} · {item.rating.toLocaleString('fa-IR')}{' '}
                ستاره
              </p>
              <p className="text-sm leading-7 whitespace-pre-wrap [overflow-wrap:anywhere]">{item.comment}</p>
              <p className="text-xs text-muted">
                {item.tags.map((tag) => feedbackTags[tag]).join('، ')}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
