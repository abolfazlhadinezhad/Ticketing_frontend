import { routeLabels } from './route-options.js'
import { fieldClass } from '../../components/ui/styles.js'
import { TicketFeedback } from './TicketUi.jsx'
import StatusMessage from '../../components/ui/StatusMessage.jsx'

export function RouteField({ name, options, value, onChange }) {
  if (!options.data) return <TicketFeedback query={options} />
  if (!options.data.length && (name === 'system_id' || name === 'section_id')) {
    return (
      <StatusMessage>
        {name === 'system_id'
          ? 'سامانهٔ فعالی برای ثبت تیکت وجود ندارد. با مدیر سامانه تماس بگیرید.'
          : 'این سامانه بخش فعالی ندارد. سامانهٔ دیگری انتخاب کنید.'}
      </StatusMessage>
    )
  }
  const placeholder =
    { subsection_id: 'خود بخش', assignee_id: 'ارسال به تیم پشتیبانی' }[name] || 'انتخاب کنید'
  return (
    <label className="block space-y-2 text-sm font-bold">
      <span>{routeLabels[name]}</span>
      <select
        value={value}
        onChange={(event) => onChange(name, event.target.value)}
        className={fieldClass}
      >
        <option value="">{placeholder}</option>
        {options.data.map((item) => (
          <option
            key={item.id}
            value={item.id}
          >
            {item.name || item.display_name}
          </option>
        ))}
      </select>
    </label>
  )
}

export default function RouteFields({ route, options, onChange }) {
  const fields = ['system_id']
  if (route.system_id) fields.push('section_id')
  if (route.section_id) {
    if (!options.subsection_id.data || options.subsection_id.data.length)
      fields.push('subsection_id')
    fields.push('assignee_id')
  }
  return (
    <div className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))]">
      {fields.map((name) => (
        <RouteField
          key={name}
          name={name}
          options={options[name]}
          value={route[name]}
          onChange={onChange}
        />
      ))}
    </div>
  )
}
