import StatusMessage from '../../components/ui/StatusMessage.jsx'
import { faqError } from './faq-utils.js'

export default function FaqFeedback({ query, loading = 'در حال دریافت اطلاعات…' }) {
  if (query.status === 'loading') {
    return (
      <p
        role="status"
        className="animate-pulse rounded-xl border border-line bg-surface px-5 py-5 text-muted motion-reduce:animate-none"
      >
        {loading}
      </p>
    )
  }
  if (query.status !== 'error') return null
  return (
    <div className="space-y-2">
      <StatusMessage error>{faqError(query.error)}</StatusMessage>
      <button
        type="button"
        onClick={query.retry}
        className="min-h-11 rounded-lg px-3 font-bold text-campus underline"
      >
        تلاش دوباره
      </button>
    </div>
  )
}
