import { useState } from 'react'

import { changeFaqVote } from '../../api/faq.api.js'

import StatusMessage from '../../components/ui/StatusMessage.jsx'
import { faqError } from './faq-utils.js'

function formatCount(count) {
  return count.toLocaleString('fa-IR') + ' رأی مثبت'
}

export default function VoteButton({ answer, signedIn, checkingSession, onVoted }) {
  const [pending, setPending] = useState(false)
  const [update, setUpdate] = useState(null)
  const [error, setError] = useState('')
  const current = update?.source === answer ? update.result : answer
  const voted = current.viewer_has_voted

  // هنگام بازیابی نشست، رأی کاربر نباید به نام مهمان ثبت شود.
  const disabled = pending || checkingSession
  const label = voted ? 'پس‌گرفتن رأی' : 'رأی مثبت'

  async function vote() {
    if (disabled) return
    setPending(true)
    setError('')
    try {
      const result = await changeFaqVote(answer.id, { signedIn, voted })
      setUpdate({ source: answer, result })
      onVoted()
    } catch (requestError) {
      setError(faqError(requestError))
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
        {!answer.viewer_is_author && (
          <button
            type="button"
            aria-pressed={voted}
            aria-label="رأی مثبت"
            disabled={disabled}
            onClick={vote}
            className="min-h-11 rounded-xl border border-campus/35 px-3 font-bold text-campus hover:bg-paper aria-pressed:bg-campus aria-pressed:text-surface disabled:opacity-60"
          >
            {pending ? 'در حال ثبت رأی…' : label}
          </button>
        )}
        <span aria-live="polite">{formatCount(current.vote_count)}</span>
      </div>
      {error && <StatusMessage error>{error}</StatusMessage>}
    </div>
  )
}
