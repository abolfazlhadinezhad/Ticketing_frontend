export const primaryButtonClass =
  'inline-flex min-h-12 cursor-pointer items-center justify-center rounded-xl bg-campus px-5 py-2.5 font-bold text-surface transition-colors hover:bg-campus-deep focus-visible:outline-campus disabled:cursor-not-allowed disabled:opacity-65 motion-reduce:transition-none'

export default function Button({
  busy = false,
  children,
  className = '',
  disabled,
  type = 'button',
  ...props
}) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={`${primaryButtonClass} ${className}`}
    >
      {children}
    </button>
  )
}
