import StatusMessage from '../ui/StatusMessage.jsx'

function queryError(error) {
  if (error.status === 403) return 'حساب شما مجوز انجام این کار را ندارد.'
  if (error.status === 404) return 'اطلاعات درخواستی پیدا نشد.'
  if (error.code === 'validation_error') return 'مقادیر واردشده را بررسی کنید.'
  return 'ارتباط با سامانه برقرار نشد. دوباره تلاش کنید.'
}

export default function QueryFeedback({
  query,
  formatError = queryError,
  loading = 'در حال دریافت اطلاعات…',
}) {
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
      <StatusMessage error>{formatError(query.error)}</StatusMessage>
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
