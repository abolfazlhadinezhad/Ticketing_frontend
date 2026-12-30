import { useState } from 'react'
import { useNavigate } from 'react-router'

import { useApiQuery } from '../../hooks/use-api-query.js'
import {
  getTicketAssignees,
  changeTicketStatus,
  changeTicketPriority,
  assignTicket,
  transferTicket,
} from '../../api/tickets.api.js'

import Button from '../../components/ui/Button.jsx'
import StatusMessage from '../../components/ui/StatusMessage.jsx'
import { initialRoute, routePayload, updateRoute, useRouteOptions } from './route-options.js'
import { priorities, statuses, ticketError } from './ticket-utils.js'
import { cardClass, fieldClass } from '../../components/ui/styles.js'
import RouteFields from './RouteFields.jsx'
import { TicketFeedback } from './TicketUi.jsx'

function SelectAction({ title, options, initial, submit, busy, onSubmit }) {
  return (
    <form
      className="flex flex-wrap items-end gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit(new FormData(event.currentTarget).get('selection'))
      }}
    >
      <label className="min-w-36 flex-1 space-y-2 text-sm font-bold">
        <span>{title}</span>
        <select
          className={fieldClass}
          name="selection"
          defaultValue={initial}
          required={initial !== ''}
        >
          {Object.entries(options).map(([key, label]) => (
            <option
              key={key}
              value={key}
            >
              {label}
            </option>
          ))}
        </select>
      </label>
      <Button
        type="submit"
        busy={busy}
      >
        {submit}
      </Button>
    </form>
  )
}

function TransferForm({ busy, send }) {
  const [route, setRoute] = useState(initialRoute)
  const [reason, setReason] = useState('')
  const options = useRouteOptions(route)
  return (
    <form
      className="space-y-4 rounded-xl border border-line p-4"
      onSubmit={(event) => {
        event.preventDefault()
        send({ ...routePayload(route), reason: reason.trim() })
      }}
    >
      <h3 className="font-bold">انتقال تیکت</h3>
      <RouteFields
        route={route}
        options={options}
        onChange={(key, value) => setRoute(updateRoute(route, key, value))}
      />
      <label className="block space-y-2 text-sm font-bold">
        <span>دلیل انتقال</span>
        <textarea
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          required
          rows={3}
          maxLength={500}
          className={fieldClass}
        />
      </label>
      <Button
        type="submit"
        disabled={!route.section_id || !reason.trim()}
        busy={busy}
      >
        انتقال به مقصد
      </Button>
    </form>
  )
}

function AssignForm({ ticket, busy, submit }) {
  const query = useApiQuery(getTicketAssignees, ticket.id)
  if (!query.data) return <TicketFeedback query={query} />
  const people = { '': 'تخصیص گروهی' }
  for (const person of query.data) people[person.id] = person.display_name
  return (
    <SelectAction
      title="مسئول فردی"
      options={people}
      initial={ticket.assignee?.id || ''}
      busy={busy}
      submit="ذخیرهٔ تخصیص"
      onSubmit={submit}
    />
  )
}

export default function TicketActions({ ticket, onChange }) {
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [showTransfer, setShowTransfer] = useState(false)
  const [confirmClose, setConfirmClose] = useState(false)
  const actions = ticket.allowed_actions
  const hasActions = actions.some((action) => action !== 'REPLY' && action !== 'FEEDBACK')
  if (!hasActions) return null

  async function run(request, successMessage) {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await request()
      setConfirmClose(false)
      if (successMessage) onChange(successMessage)
    } catch (requestError) {
      setError(ticketError(requestError))
    } finally {
      setBusy(false)
    }
  }

  function changeStatus(status) {
    if (!status) return
    run(() => changeTicketStatus(ticket.id, { status }), 'وضعیت تغییر کرد.')
  }

  function changePriority(priority) {
    run(() => changeTicketPriority(ticket.id, { priority }), 'اولویت تغییر کرد.')
  }

  function assign(personId) {
    const body = { assignee_id: personId || null }
    run(() => assignTicket(ticket.id, body), 'تخصیص ذخیره شد.')
  }

  function closeTicket() {
    run(() => changeTicketStatus(ticket.id, { status: 'CLOSED' }), 'تیکت بسته شد.')
  }

  function transfer(data) {
    run(async () => {
      await transferTicket(ticket.id, data)
      navigate('/app/tickets', { state: { notice: 'تیکت به مقصد جدید منتقل شد.' } })
    })
  }

  const allowedStatuses = { '': 'انتخاب کنید' }
  for (const status of ticket.status_options) allowedStatuses[status] = statuses[status]

  return (
    <section
      className={cardClass + ' space-y-4'}
      aria-labelledby="actions"
    >
      <h2
        id="actions"
        className="text-xl font-bold"
      >
        اقدام‌ها
      </h2>
      {actions.includes('CHANGE_PRIORITY') && (
        <SelectAction
          key={ticket.priority}
          title="اولویت"
          options={priorities}
          initial={ticket.priority}
          busy={busy}
          submit="ذخیرهٔ اولویت"
          onSubmit={changePriority}
        />
      )}
      {actions.includes('CHANGE_STATUS') && ticket.status_options.length > 0 && (
        <SelectAction
          key={ticket.status}
          title="وضعیت جدید"
          options={allowedStatuses}
          initial=""
          busy={busy}
          submit="ذخیرهٔ وضعیت"
          onSubmit={changeStatus}
        />
      )}
      {actions.includes('ASSIGN') && (
        <AssignForm
          key={ticket.assignee?.id}
          ticket={ticket}
          busy={busy}
          submit={assign}
        />
      )}
      {actions.includes('TRANSFER') && (
        <button
          type="button"
          aria-expanded={showTransfer}
          disabled={busy}
          className="min-h-11 rounded-xl border border-line px-3 font-bold text-campus"
          onClick={() => setShowTransfer(!showTransfer)}
        >
          انتقال تیکت
        </button>
      )}
      {showTransfer && (
        <TransferForm
          busy={busy}
          send={transfer}
        />
      )}
      {actions.includes('CLOSE') && (
        <div>
          {confirmClose ? (
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm">
                با بستن تیکت، دیگر امکان ارسال پیام یا بازگشایی آن را ندارید.
              </p>
              <Button
                busy={busy}
                onClick={closeTicket}
              >
                تأیید بستن تیکت
              </Button>
              <button
                type="button"
                className="min-h-11 px-2 text-sm underline"
                onClick={() => setConfirmClose(false)}
              >
                انصراف
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="min-h-11 rounded-xl border border-line px-3 font-bold text-alert"
              onClick={() => setConfirmClose(true)}
            >
              بستن تیکت
            </button>
          )}
        </div>
      )}
      {error && <StatusMessage error>{error}</StatusMessage>}
    </section>
  )
}
