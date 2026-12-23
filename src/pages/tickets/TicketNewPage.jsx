import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'

import { createTicket } from '../../api/tickets.api.js'

import Button from '../../components/ui/Button.jsx'
import StatusMessage from '../../components/ui/StatusMessage.jsx'
import { useSession } from '../../features/auth/use-session.js'
import {
  initialRoute,
  routeLabels,
  routePayload,
  updateRoute,
  useRouteOptions,
} from '../../features/tickets/route-options.js'
import { priorities, ticketError } from '../../features/tickets/ticket-utils.js'
import { cardClass, fieldClass } from '../../components/ui/styles.js'
import RouteFields from '../../features/tickets/RouteFields.jsx'
import TicketFiles from '../../features/tickets/TicketFiles.jsx'

export default function TicketNewPage() {
  const { user } = useSession()
  return user.capabilities.can_create_ticket ? (
    <TicketNewForm />
  ) : (
    <Navigate
      to="/app/tickets"
      replace
    />
  )
}

function TicketNewForm() {
  const navigate = useNavigate()
  const [route, setRoute] = useState(initialRoute)
  const [review, setReview] = useState(false)
  const [message, setMessage] = useState({ subject: '', body: '', priority: 'NORMAL' })
  const [files, setFiles] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(null)
  const options = useRouteOptions(route)
  function changeField(name, value) {
    setRoute(updateRoute(route, name, value))
    setError('')
  }

  function validateForm() {
    if (!route.system_id || !route.section_id) return 'سامانه و بخش را انتخاب کنید.'
    if (!options.subsection_id.data || !options.assignee_id.data)
      return 'ابتدا دریافت اطلاعات مقصد باید کامل شود.'
    if (!options.assignee_id.data.length) return 'تیم فعالی برای این مسیر وجود ندارد.'
    if (!message.subject.trim() || !message.body.trim()) return 'عنوان و شرح درخواست را وارد کنید.'
    return ''
  }

  async function advance(event) {
    event.preventDefault()
    if (busy) return

    const validationError = validateForm()
    setError(validationError)
    if (validationError) return

    if (!review) {
      setReview(true)
      event.currentTarget.scrollIntoView({ block: 'start' })
      return
    }
    // Only the final review step submits data to the backend.
    setBusy(true)
    setProgress(null)
    try {
      const result = await createTicket({ ...routePayload(route), ...message }, files, setProgress)
      navigate('/app/tickets/' + result.id, { replace: true, state: { created: true } })
    } catch (requestError) {
      setError(ticketError(requestError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-3xl font-bold">ثبت تیکت جدید</h1>
        <Link
          to="/app/tickets"
          className="py-2 text-sm font-bold text-campus hover:underline"
        >
          بازگشت به تیکت‌ها
        </Link>
      </div>
      <form
        className="space-y-4"
        onSubmit={advance}
      >
        {!review && (
          <div className="grid gap-4 xl:grid-cols-[minmax(19rem,0.8fr)_minmax(0,1.6fr)]">
            <section className={cardClass + ' min-w-0 space-y-5 self-start'}>
              <h2 className="text-xl font-extrabold text-campus">مقصد تیکت</h2>
              <RouteFields
                route={route}
                options={options}
                onChange={changeField}
              />
              {!route.section_id && (
                <p className="text-sm leading-7 text-muted">
                  {route.system_id
                    ? 'بخش مرتبط با درخواست را انتخاب کنید.'
                    : 'با انتخاب سامانه، بخش‌های مرتبط نمایش داده می‌شوند.'}
                </p>
              )}
              {options.assignee_id.data?.length === 0 && (
                <StatusMessage error>برای این مقصد تیم فعالی وجود ندارد.</StatusMessage>
              )}
            </section>
            <section className={cardClass + ' min-w-0 space-y-4'}>
              <h2 className="text-xl font-extrabold text-campus">متن درخواست</h2>
              <label className="block space-y-2 text-sm font-bold">
                <span>عنوان</span>
                <input
                  value={message.subject}
                  maxLength={200}
                  required
                  className={fieldClass}
                  onChange={(event) => setMessage({ ...message, subject: event.target.value })}
                />
              </label>
              <label className="block space-y-2 text-sm font-bold">
                <span>شرح درخواست</span>
                <textarea
                  value={message.body}
                  rows={6}
                  maxLength={10000}
                  required
                  className={fieldClass}
                  onChange={(event) => setMessage({ ...message, body: event.target.value })}
                />
              </label>
              <label className="block space-y-2 text-sm font-bold">
                <span>اولویت</span>
                <select
                  value={message.priority}
                  className={fieldClass}
                  onChange={(event) => setMessage({ ...message, priority: event.target.value })}
                >
                  {Object.entries(priorities).map(([key, title]) => (
                    <option
                      key={key}
                      value={key}
                    >
                      {title}
                    </option>
                  ))}
                </select>
              </label>
              <TicketFiles
                files={files}
                onChange={setFiles}
                disabled={busy}
              />
            </section>
          </div>
        )}
        {review && (
          <section className={cardClass + ' space-y-4'}>
            <h2 className="text-xl font-bold">بازبینی تیکت</h2>
            <dl className="grid gap-3 rounded-xl bg-paper p-4 sm:grid-cols-2">
              {Object.entries(route)
                .filter(([, value]) => value)
                .map(([key, value]) => {
                  const item = options[key].data?.find(({ id }) => id === value)
                  return (
                    <div key={key}>
                      <dt className="text-xs text-muted">{routeLabels[key]}</dt>
                      <dd className="font-bold">{item?.name || item?.display_name}</dd>
                    </div>
                  )
                })}
              <div>
                <dt className="text-xs text-muted">اولویت</dt>
                <dd>{priorities[message.priority]}</dd>
              </div>
            </dl>
            <h3 className="font-bold wrap-anywhere">{message.subject}</h3>
            <p className="leading-8 whitespace-pre-wrap wrap-anywhere">{message.body}</p>
            {files.length > 0 && (
              <p className="text-sm text-muted wrap-anywhere">
                {files.map((file) => file.name).join('، ')}
              </p>
            )}
          </section>
        )}
        {error && <StatusMessage error>{error}</StatusMessage>}
        {busy && files.length > 0 && (
          <progress
            aria-label="پیشرفت ارسال تیکت"
            value={progress ?? undefined}
            max={100}
            className="w-full accent-campus"
          />
        )}
        <div className="flex flex-wrap gap-3">
          <Button
            type="submit"
            busy={busy}
            disabled={
              Boolean(route.section_id) &&
              (!options.subsection_id.data || !options.assignee_id.data?.length)
            }
          >
            {review ? 'ثبت نهایی تیکت' : 'بازبینی تیکت'}
          </Button>
          {review && (
            <button
              type="button"
              disabled={busy}
              className="min-h-11 px-3 font-bold text-campus"
              onClick={(event) => {
                event.currentTarget.form.scrollIntoView({ block: 'start' })
                setError('')
                setReview(false)
              }}
            >
              ویرایش تیکت
            </button>
          )}
        </div>
      </form>
    </section>
  )
}
