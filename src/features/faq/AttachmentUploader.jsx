import AttachmentPreview from './AttachmentPreview.jsx'
import FaqFeedback from './FaqFeedback.jsx'

const number = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 1 })

export default function AttachmentUploader({ options, files, setFiles, error, setError, busy }) {
  const limits = options.data

  function select(event) {
    const incoming = Array.from(event.target.files)
    event.target.value = ''
    const selected = [...files, ...incoming]
    if (selected.length > limits.max_files) {
      setError('تعداد فایل‌های انتخاب‌شده بیشتر از حد مجاز است.')
      return
    }
    const invalid = incoming.find(
      (file) =>
        !limits.extensions.some((ext) => file.name.toLowerCase().endsWith(ext)) ||
        file.size === 0 ||
        file.size > limits.max_bytes,
    )
    if (invalid) {
      setError('پسوند یا حجم فایل «' + invalid.name + '» مجاز نیست.')
      return
    }
    setError('')
    setFiles(selected)
  }

  return (
    <div className="space-y-2">
      {limits ? (
        <>
          <label
            htmlFor="faq-attachments"
            className="block font-bold"
          >
            پیوست پاسخ <span className="text-sm font-normal text-muted">(اختیاری)</span>
          </label>
          <p
            id="file-guide"
            className="text-sm leading-7 text-muted"
          >
            حداکثر {number.format(limits.max_files)} فایل، هرکدام تا{' '}
            {number.format(limits.max_bytes / 1048576)} مگابایت
            <br />
            <bdi
              dir="ltr"
              className="[overflow-wrap:anywhere]"
            >
              {limits.extensions.map((ext) => ext.slice(1)).join(', ')}
            </bdi>
          </p>
          <input
            id="faq-attachments"
            type="file"
            multiple
            accept={limits.extensions.join(',')}
            disabled={busy}
            onChange={select}
            aria-describedby={error ? 'file-guide upload-error' : 'file-guide'}
            className="min-h-12 w-full rounded-xl border border-dashed border-line bg-paper p-2 text-sm file:me-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-campus/10 file:px-3 file:py-2 file:font-bold file:text-campus"
          />
        </>
      ) : (
        <FaqFeedback
          query={options}
          loading="در حال دریافت محدودیت پیوست‌ها…"
        />
      )}
      {error && (
        <p
          id="upload-error"
          role="alert"
          className="text-sm text-alert"
        >
          {error}
        </p>
      )}
      {files.length > 0 && (
        <ul
          className="space-y-2"
          aria-label="پیش‌نمایش پیوست‌ها"
        >
          {files.map((file, index) => (
            <AttachmentPreview
              item={file}
              key={[file.name, file.size, index].join(':')}
              onRemove={
                busy
                  ? undefined
                  : () => {
                      setFiles((previous) => previous.filter((_, position) => index !== position))
                      setError('')
                    }
              }
            />
          ))}
        </ul>
      )}
    </div>
  )
}
