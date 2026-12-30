import { useState } from 'react'

import { getTicketFilterOptions } from '../../api/tickets.api.js'
import { primaryButtonClass } from '../../components/ui/Button.jsx'
import { fieldClass } from '../../components/ui/styles.js'
import { useApiQuery } from '../../hooks/use-api-query.js'
import { priorities, statuses } from './ticket-utils.js'
import { TicketFeedback } from './TicketUi.jsx'

const dateInputs = { date_from: 'از تاریخ', date_to: 'تا تاریخ' }

function SelectFilter({ title, name, values, params }) {
  const selected = params.get(name) || ''
  const missingOption = selected && !Object.hasOwn(values, selected)

  return (
    <label className="block space-y-2 text-sm font-bold">
      <span>{title}</span>
      <select
        name={name}
        defaultValue={selected}
        className={fieldClass}
      >
        <option value="">همه</option>
        {missingOption && <option value={selected}>گزینهٔ قبلی</option>}
        {Object.entries(values).map(([id, label]) => (
          <option
            key={id}
            value={id}
          >
            {label}
          </option>
        ))}
      </select>
    </label>
  )
}

const optionLabels = {
  system_id: 'سامانه',
  section_id: 'بخش',
  subsection_id: 'زیربخش',
  team_id: 'تیم پشتیبانی',
  assignee_id: 'مسئول فردی',
}

function optionNames(items) {
  const names = {}
  for (const item of items) names[item.id] = item.name
  return names
}

export default function TicketFilters({ params, scope, role, onApply }) {
  const [expanded, setExpanded] = useState(false)
  const [loadOptions, setLoadOptions] = useState(false)
  const [invalidDatesFor, setInvalidDatesFor] = useState(null)
  const dateError = invalidDatesFor === params
  const options = useApiQuery(getTicketFilterOptions, null, { enabled: loadOptions })
  const extraCount = Array.from(params.keys()).filter(
    (key) => !['scope', 'page', 'q', 'status', 'priority'].includes(key),
  ).length

  function applyFilters(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const start = fields.get('date_from')
    const end = fields.get('date_to')
    if (start && end && start > end) {
      setExpanded(true)
      setInvalidDatesFor(params)
      return
    }

    const next = new URLSearchParams({ scope })
    for (const [key, value] of fields) {
      if (value.trim()) next.set(key, value.trim())
    }
    // تا وقتی گزینه‌ها نرسیده‌اند، فیلترهای موجود در آدرس را نگه می‌داریم.
    if (!options.data) {
      for (const key of Object.keys(optionLabels)) {
        if (params.has(key)) next.set(key, params.get(key))
      }
    }
    setInvalidDatesFor(null)
    setExpanded(false)
    onApply(next)
  }

  return (
    <form
      key={params.toString()}
      className="ticket-filters"
      onSubmit={applyFilters}
      aria-label="فیلتر تیکت‌ها"
    >
      <label className="block space-y-2 text-sm font-bold">
        <span>شماره یا عنوان تیکت</span>
        <input
          type="search"
          placeholder="مثلاً انتخاب واحد"
          maxLength={200}
          name="q"
          defaultValue={params.get('q') || ''}
          className={fieldClass}
        />
      </label>
      <SelectFilter
        title="وضعیت"
        name="status"
        values={statuses}
        params={params}
      />
      <SelectFilter
        title="اولویت"
        name="priority"
        values={priorities}
        params={params}
      />
      <button
        type="button"
        aria-controls="extra-filters"
        aria-expanded={expanded}
        className="filter-toggle"
        onClick={() => {
          setLoadOptions(true)
          setExpanded(!expanded)
        }}
      >
        فیلترهای بیشتر {extraCount > 0 && '(' + extraCount.toLocaleString('fa-IR') + ')'}{' '}
        <span aria-hidden="true">{expanded ? '−' : '+'}</span>
      </button>
      <button
        type="submit"
        className={primaryButtonClass + ' self-end'}
      >
        اعمال فیلترها
      </button>
      <div
        id="extra-filters"
        hidden={!expanded}
        className="col-span-full grid gap-3 border-t border-line pt-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5"
      >
        <SelectFilter
          title="باز یا بسته"
          name="closed"
          values={{ false: 'باز و در جریان', true: 'بسته‌شده' }}
          params={params}
        />
        {role === 'SUPPORTER' && (
          <>
            <SelectFilter
              title="پیام جدید"
              name="unread"
              values={{ true: 'دارای پیام جدید' }}
              params={params}
            />
            <SelectFilter
              title="در انتظار پشتیبان"
              name="awaiting_support"
              values={{ true: 'منتظر پاسخ پشتیبان' }}
              params={params}
            />
          </>
        )}
        <SelectFilter
          title="ترتیب"
          name="ordering"
          values={{
            '-updated_at': 'آخرین تغییر',
            '-priority': 'اولویت بیشتر',
            '-created_at': 'جدیدترین',
          }}
          params={params}
        />
        {Object.entries(dateInputs).map(([key, label]) => (
          <label
            key={key}
            className="block space-y-2 text-sm font-bold"
          >
            <span>{label}</span>
            <input
              type="date"
              onChange={() => setInvalidDatesFor(null)}
              aria-invalid={dateError}
              aria-describedby={dateError ? 'filter-date-error' : undefined}
              name={key}
              defaultValue={params.get(key) || ''}
              className={fieldClass + ' aria-invalid:border-alert'}
            />
          </label>
        ))}
        {options.data &&
          Object.entries(optionLabels).map(([key, title]) => (
            <SelectFilter
              key={key}
              title={title}
              name={key}
              params={params}
              values={optionNames(options.data[key])}
            />
          ))}
        {loadOptions && !options.data && <TicketFeedback query={options} />}
      </div>
      {dateError && (
        <p
          id="filter-date-error"
          role="alert"
          className="col-span-full text-sm text-alert"
        >
          تاریخ پایان نباید قبل از تاریخ شروع باشد.
        </p>
      )}
    </form>
  )
}
