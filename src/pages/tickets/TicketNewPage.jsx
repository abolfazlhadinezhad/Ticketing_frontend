import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'

import { createTicket } from '../../api/tickets.api.js'

import Button from '../../components/ui/Button.jsx'
import StatusMessage from '../../components/ui/StatusMessage.jsx'
import { useSession } from '../../features/auth/use-session.js'
import {
  initialRoute,
  routePayload,
  updateRoute,
  useRouteOptions,
} from '../../features/tickets/route-options.js'
import { priorities, ticketError } from '../../features/tickets/ticket-utils.js'
import { cardClass, fieldClass } from '../../components/ui/styles.js'
import RouteFields from '../../features/tickets/RouteFields.jsx'
import TicketReview from '../../features/tickets/TicketReview.jsx'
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
  const assignees = options.assignee_id.data
  const destinationReady = Boolean(options.subsection_id.data && assignees)
  const waitingForTeam = Boolean(route.section_id) && (!destinationReady || !assignees.length)

  function changeField(name, value) {
    setRoute(updateRoute(route, name, value))
    setError('')
  }

  function validateForm() {
    if (!route.system_id || !route.section_id) return 'سامانه و بخش را انتخاب کنید.'
    if (!destinationReady) return 'ابتدا دریافت اطلاعات مقصد باید کامل شود.'
    if (!assignees.length) return 'تیم فعالی برای این مسیر وجود ندارد.'
    if (!message.subject.trim() || !message.body.trim()) return 'عنوان و شرح درخواست را وارد کنید.'
    return ''
  }

  function advance(event) {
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
    submitTicket()
  }

  function editTicket(event) {
    event.currentTarget.form.scrollIntoView({ block: 'start' })
    setError('')
    setReview(false)
  }

  async function submitTicket() {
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
              {assignees?.length === 0 && (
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
          <TicketReview
            route={route}
            options={options}
            message={message}
            files={files}
          />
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
            disabled={waitingForTeam}
          >
            {review ? 'ثبت نهایی تیکت' : 'بازبینی تیکت'}
          </Button>
          {review && (
            <button
              type="button"
              disabled={busy}
              className="min-h-11 px-3 font-bold text-campus"
              onClick={editTicket}
            >
              ویرایش تیکت
            </button>
          )}
        </div>
      </form>
    </section>
  )
}
