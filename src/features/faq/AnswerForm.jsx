import { useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import StatusMessage from '../../components/ui/StatusMessage.jsx'
import AttachmentUploader from './AttachmentUploader.jsx'
import { faqError, faqRequest } from './faq-api.js'
import { useFaqQuery } from './use-faq-query.js'

export default function AnswerForm({ endpoint, student, onPosted }) {
  const limits = useFaqQuery('upload-options/')
  const [body, setBody] = useState('')
  const [files, setFiles] = useState([])
  const [error, setError] = useState('')
  const [fileError, setFileError] = useState('')
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(null)
  const [success, setSuccess] = useState('')

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const text = body.trim()
    setError('')
    setSuccess('')
    if (!text) {
      setError('متن پاسخ را وارد کنید.')
      return
    }
    let payload = { body: text }
    if (files.length) {
      payload = new FormData()
      payload.set('body', text)
      files.forEach((file) => payload.append('attachments', file))
    }
    setBusy(true)
    setProgress(null)
    try {
      const result = await faqRequest(endpoint, {
        method: 'POST', signedIn: true, body: payload, onUploadProgress: setProgress,
      })
      setBody('')
      setFiles([])
      setFileError('')
      setSuccess(result.moderation_status === 'PENDING'
        ? 'پاسخ شما ثبت شد و در انتظار بررسی مدیر است.'
        : 'پاسخ رسمی شما منتشر شد.')
      onPosted()
    } catch (requestError) {
      setError(faqError(requestError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="space-y-4 rounded-2xl border border-line bg-surface p-5 sm:p-7" aria-labelledby="write-answer">
      <h2 id="write-answer" className="text-2xl font-bold">ثبت پاسخ</h2>
      <p className="text-sm leading-7 text-muted">
        {student ? 'پاسخ شما پس از بررسی مدیر منتشر می‌شود.' : 'پاسخ شما با نشان رسمی پشتیبان منتشر می‌شود.'}
      </p>
      <form className="space-y-4" onSubmit={submit} noValidate aria-busy={busy}>
        <div>
          <label htmlFor="answer-body" className="mb-1.5 block font-bold">متن پاسخ</label>
          <textarea id="answer-body" name="body" value={body} onChange={(event) => setBody(event.target.value)} required maxLength={10000} rows={5}
            disabled={busy} className="w-full rounded-xl border border-line bg-paper px-4 py-3 leading-8" />
        </div>
        <AttachmentUploader options={limits} files={files} setFiles={setFiles} error={fileError} setError={setFileError} busy={busy} />
        {busy && files.length > 0 && (
          <label className="block text-sm text-muted" role="status">
            {progress === 100 ? 'در حال بررسی فایل‌ها…' : 'در حال ارسال فایل‌ها…'}
            <progress aria-label="پیشرفت ارسال پیوست‌ها" max={100} value={progress ?? undefined} className="mt-1 block w-full accent-campus" />
          </label>
        )}
        {error && <StatusMessage error>{error}</StatusMessage>}
        {success && <StatusMessage>{success}</StatusMessage>}
        <Button type="submit" disabled={busy}>{busy ? 'در حال ثبت…' : 'ارسال پاسخ'}</Button>
      </form>
    </section>
  )
}
