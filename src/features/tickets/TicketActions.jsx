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
import { priorities, statuses, ticketError } from './ticket-utils.js'
import { cardClass, fieldClass } from '../../components/ui/styles.js'
import TransferForm from './TransferForm.jsx'
import { TicketFeedback } from './TicketUi.jsx'

function SelectAction({ title, options, initial, submitLabel, busy, onSubmit }) {
  function submit(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    onSubmit(fields.get('selection'))
  }

  return (
    <form
      className="flex flex-wrap items-end gap-2"
      onSubmit={submit}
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
        {submitLabel}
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
      submitLabel="ذخیرهٔ تخصیص"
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

  async function run(request, body, successMessage) {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await request(ticket.id, body)
      setConfirmClose(false)
      if (successMessage) onChange(successMessage)
      return true
    } catch (requestError) {
      setError(ticketError(requestError))
    } finally {
      setBusy(false)
    }
  }

  function changeStatus(status) {
    if (!status) return
    run(changeTicketStatus, { status }, 'وضعیت تغییر کرد.')
  }

  function changePriority(priority) {
    run(changeTicketPriority, { priority }, 'اولویت تغییر کرد.')
  }

  function assign(personId) {
    const body = { assignee_id: personId || null }
    run(assignTicket, body, 'تخصیص ذخیره شد.')
  }

  function closeTicket() {
    run(changeTicketStatus, { status: 'CLOSED' }, 'تیکت بسته شد.')
  }

  async function transfer(data) {
    const transferred = await run(transferTicket, data)
    if (transferred) navigate('/app/tickets', { state: { notice: 'تیکت به مقصد جدید منتقل شد.' } })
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
          submitLabel="ذخیرهٔ اولویت"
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
          submitLabel="ذخیرهٔ وضعیت"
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
