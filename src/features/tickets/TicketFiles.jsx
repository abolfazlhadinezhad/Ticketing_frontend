import { useState } from 'react'

import { useApiQuery } from '../../hooks/use-api-query.js'
import { getTicketUploadOptions } from '../../api/tickets.api.js'

import { fieldClass } from '../../components/ui/styles.js'
import { TicketFeedback } from './TicketUi.jsx'

export default function TicketFiles({ files, onChange, disabled }) {
  const options = useApiQuery(getTicketUploadOptions)
  const [error, setError] = useState('')
  if (!options.data) return <TicketFeedback query={options} />
  const { max_files: max, limits } = options.data
  const extensions = Object.keys(limits)
  const mib = (bytes) => (bytes / (1024 * 1024)).toLocaleString('fa-IR')

  function select(event) {
    const selected = [...files, ...event.target.files]
    event.target.value = ''
    const invalid = selected.find((file) => {
      const ext = extensions.find((suffix) => file.name.toLowerCase().endsWith(suffix))
      return !ext || !file.size || file.size > limits[ext]
    })
    if (selected.length > max) setError('تعداد فایل‌ها از حد مجاز بیشتر است.')
    else if (invalid) setError('فرمت یا حجم فایل «' + invalid.name + '» مجاز نیست.')
    else {
      setError('')
      onChange(selected)
    }
  }

  return (
    <div className="space-y-2">
      <label className="block space-y-2 text-sm font-bold">
        <span>پیوست‌ها</span>
        <input
          type="file"
          multiple
          accept={extensions.join(',')}
          onChange={select}
          disabled={disabled}
          className={fieldClass}
        />
      </label>
      <p className="text-xs leading-6 text-muted">
        حداکثر {max.toLocaleString('fa-IR')} فایل. اندازهٔ مجاز بر حسب مگابایت
        <span
          className="block [overflow-wrap:anywhere]"
          dir="ltr"
        >
          {extensions
            .map((extension) => extension.slice(1) + ' ' + mib(limits[extension]))
            .join(' · ')}
        </span>
      </p>
      {error && (
        <p
          role="alert"
          className="text-sm text-alert"
        >
          {error}
        </p>
      )}
      {files.length > 0 && (
        <ul className="space-y-1">
          {files.map((file, index) => (
            <li
              key={file.name + index}
              className="flex items-center justify-between gap-2 rounded-lg bg-paper px-3"
            >
              <bdi className="text-sm [overflow-wrap:anywhere]">{file.name}</bdi>
              <button
                type="button"
                className="min-h-11 px-2 text-sm font-bold text-alert"
                disabled={disabled}
                onClick={() => {
                  onChange(files.filter((_, n) => n !== index))
                  setError('')
                }}
              >
                حذف
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
