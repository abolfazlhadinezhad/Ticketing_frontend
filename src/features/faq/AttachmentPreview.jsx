import { useEffect, useRef } from 'react'

const number = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 1 })

function LocalThumbnail({ file }) {
  const img = useRef(null)
  useEffect(() => {
    const url = URL.createObjectURL(file)
    const preview = img.current
    if (preview) preview.src = url
    return () => URL.revokeObjectURL(url)
  }, [file])
  return (
    <img
      ref={img}
      alt=""
      className="size-11 shrink-0 rounded object-cover"
    />
  )
}

export default function AttachmentPreview({ item, onRemove }) {
  const file = item instanceof File ? item : null
  const name = file?.name || item.file_name
  const kb = Math.max(0.1, item.size / 1024)
  const contents = (
    <>
      {file?.type.startsWith('image/') && <LocalThumbnail file={file} />}
      <span className="min-w-0 flex-1">
        <bdi className="block text-sm font-bold [overflow-wrap:anywhere]">{name}</bdi>
        <span className="text-xs text-muted">{number.format(kb)} کیلوبایت</span>
      </span>
    </>
  )
  return (
    <li className="rounded-xl border border-line bg-paper px-3 py-1.5">
      {item.download_url ? (
        <a
          href={item.download_url}
          download
          className="flex min-h-11 items-center gap-3 rounded-sm text-campus hover:underline"
        >
          {contents}
          <span className="text-sm font-bold">دانلود</span>
        </a>
      ) : (
        <div className="flex min-h-11 items-center gap-2">
          {contents}
          {onRemove && (
            <button
              type="button"
              className="min-h-11 px-2 text-sm font-bold text-alert hover:underline"
              onClick={onRemove}
              aria-label={'حذف ' + name}
            >
              حذف
            </button>
          )}
        </div>
      )}
    </li>
  )
}
