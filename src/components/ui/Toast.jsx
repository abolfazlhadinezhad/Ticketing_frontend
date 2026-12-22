import { useEffect } from 'react'

export default function Toast({ message, dismiss }) {
  useEffect(() => {
    const timeout = setTimeout(dismiss, 6000)
    return () => clearTimeout(timeout)
  }, [message, dismiss])

  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-4 z-40 flex justify-end sm:inset-x-8 sm:bottom-8">
      <div className="flex max-w-md items-center gap-3 rounded-xl border border-campus/25 bg-surface px-4 py-2 shadow-lg">
        <p
          role="status"
          className="min-w-0 text-sm font-bold text-campus"
        >
          {message}
        </p>
        <button
          type="button"
          aria-label="بستن پیام"
          onClick={dismiss}
          className="pointer-events-auto min-h-11 shrink-0 rounded-lg px-2 text-sm text-muted hover:bg-paper"
        >
          بستن
        </button>
      </div>
    </div>
  )
}
