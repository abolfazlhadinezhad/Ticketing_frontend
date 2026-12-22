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
import { RouteField } from '../../features/tickets/RouteFields.jsx'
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
  const [step, setStep] = useState('system_id')
  const [message, setMessage] = useState({ subject: '', body: '', priority: 'NORMAL' })
  const [files, setFiles] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(null)
  const options = useRouteOptions(route)
  const steps = [
    'system_id',
    'section_id',
    ...(options.subsection_id.data?.length ? ['subsection_id'] : []),
    'assignee_id',
    'message',
    'review',
  ]
  const stepIndex = steps.indexOf(step)

  function changeField(name, value) {
    setRoute(updateRoute(route, name, value))
    setError('')
  }

  function validateStep() {
    if (step === 'system_id' || step === 'section_id') {
      if (!route[step]) return 'یک گزینه انتخاب کنید.'
      if (step === 'section_id' && !options.subsection_id.data) {
        return 'منتظر دریافت زیربخش‌ها بمانید.'
      }
    }
    if (step === 'assignee_id' && !options.assignee_id.data?.length) {
      return options.assignee_id.data
        ? 'تیم فعالی برای این مسیر وجود ندارد.'
        : 'منتظر دریافت پشتیبان‌ها بمانید.'
    }
    if (step === 'message' && (!message.subject.trim() || !message.body.trim())) {
      return 'عنوان و شرح درخواست را وارد کنید.'
    }
    return ''
  }

  async function advance(event) {
    event.preventDefault()
    if (busy) return

    const validationError = validateStep()
    setError(validationError)
    if (validationError) return

    if (step !== 'review') {
      setStep(steps[stepIndex + 1])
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

  const titles = { ...routeLabels, message: 'متن درخواست', review: 'بازبینی' }
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-3xl font-bold">ثبت تیکت جدید</h1>
        <Link
          to="/app/tickets"
          className="py-2 text-sm font-bold text-campus underline"
        >
          بازگشت به تیکت‌ها
        </Link>
      </div>
      <ol
        className="flex flex-wrap gap-2 text-sm"
        aria-label="مراحل ثبت"
      >
        {steps.map((key) => (
          <li
            key={key}
            aria-current={key === step ? 'step' : undefined}
            className={
              'rounded-lg border border-line px-3 py-2 ' +
              (key === step ? 'bg-campus font-bold text-surface' : 'bg-surface text-muted')
            }
          >
            {titles[key]}
          </li>
        ))}
      </ol>
      <form
        className={cardClass + ' space-y-5'}
        onSubmit={advance}
      >
        <h2 className="text-xl font-bold">{titles[step]}</h2>
        {options[step] && (
          <RouteField
            name={step}
            options={options[step]}
            value={route[step]}
            onChange={changeField}
          />
        )}
        {step === 'section_id' && route.section_id && options.subsection_id.error && (
          <button
            type="button"
            className="min-h-11 text-campus underline"
            onClick={options.subsection_id.retry}
          >
            دریافت دوبارهٔ زیربخش‌ها
          </button>
        )}
        {step === 'message' && (
          <div className="space-y-4">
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
          </div>
        )}
        {step === 'review' && (
          <>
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
            <h3 className="font-bold [overflow-wrap:anywhere]">{message.subject}</h3>
            <p className="leading-8 whitespace-pre-wrap [overflow-wrap:anywhere]">{message.body}</p>
            {files.length > 0 && (
              <p className="text-sm text-muted [overflow-wrap:anywhere]">
                {files.map((file) => file.name).join('، ')}
              </p>
            )}
          </>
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
              (['system_id', 'section_id'].includes(step) && !options[step].data?.length) ||
              (step === 'section_id' && Boolean(route.section_id) && !options.subsection_id.data) ||
              (step === 'assignee_id' && !options.assignee_id.data)
            }
          >
            {step === 'review' ? 'ثبت نهایی تیکت' : 'ادامه'}
          </Button>
          {stepIndex > 0 && (
            <button
              type="button"
              disabled={busy}
              className="min-h-11 px-3 font-bold text-campus underline"
              onClick={() => {
                setError('')
                setStep(steps[stepIndex - 1])
              }}
            >
              مرحلهٔ قبل
            </button>
          )}
        </div>
      </form>
    </section>
  )
}
