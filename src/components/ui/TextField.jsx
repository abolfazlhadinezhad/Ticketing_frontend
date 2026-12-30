import { useId } from 'react'

export default function TextField({ label, hint, error, ...inputProps }) {
  const id = useId()
  let descriptionId
  if (error) descriptionId = id + '-error'
  else if (hint) descriptionId = id + '-hint'

  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="block text-sm font-bold"
      >
        {label}
      </label>
      <input
        {...inputProps}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={descriptionId}
        className="block min-h-12 w-full rounded-xl border border-line bg-surface px-3 text-base outline-campus aria-invalid:border-alert"
      />
      {error && (
        <p
          id={descriptionId}
          className="text-sm leading-6 text-alert"
        >
          {error}
        </p>
      )}
      {!error && hint && (
        <p
          id={descriptionId}
          className="text-sm leading-6 text-muted"
        >
          {hint}
        </p>
      )}
    </div>
  )
}
