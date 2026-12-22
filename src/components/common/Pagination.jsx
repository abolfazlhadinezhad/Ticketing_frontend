const format = new Intl.NumberFormat('fa-IR')

export default function Pagination({ data, page, onChange, label = 'صفحه‌بندی' }) {
  if (!data?.next && !data?.previous) return null
  return (
    <nav
      aria-label={label}
      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface px-3 py-2 sm:px-5"
    >
      <button
        type="button"
        disabled={!data.previous}
        onClick={() => onChange(page - 1)}
        className="min-h-11 rounded-lg px-2 font-bold text-campus hover:bg-paper disabled:cursor-default disabled:text-muted sm:px-4"
      >
        صفحهٔ قبل
      </button>
      <span
        className="text-sm text-muted"
        aria-current="page"
      >
        صفحهٔ {format.format(page)}
      </span>
      <button
        type="button"
        disabled={!data.next}
        onClick={() => onChange(page + 1)}
        className="min-h-11 rounded-lg px-2 font-bold text-campus hover:bg-paper disabled:cursor-default disabled:text-muted sm:px-4"
      >
        صفحهٔ بعد
      </button>
    </nav>
  )
}
