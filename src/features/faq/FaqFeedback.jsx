import StatusMessage from '../../components/ui/StatusMessage.jsx'
import { faqError } from './faq-utils.js'

export default function FaqFeedback({ query, loading = 'در حال دریافت اطلاعات…' }) {
  if (query.status === 'loading') {
    return (
      <p
        role="status"
        className="loading-line"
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
