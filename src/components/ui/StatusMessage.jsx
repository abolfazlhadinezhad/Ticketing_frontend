export default function StatusMessage({ error = false, children }) {
  return (
    <p
      role={error ? 'alert' : 'status'}
      className={`rounded-xl border px-4 py-3 text-sm leading-7 ${error ? 'border-alert/30 bg-alert/5 text-alert' : 'border-line bg-paper text-muted'}`}
    >
      {children}
    </p>
  )
}
