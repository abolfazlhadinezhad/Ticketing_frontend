import { cardClass } from '../../components/ui/styles.js'
import { routeLabels, routePayload } from './route-options.js'
import { priorities } from './ticket-utils.js'

export default function TicketReview({ route, options, message, files }) {
  return (
    <section className={cardClass + ' space-y-4'}>
      <h2 className="text-xl font-bold">بازبینی تیکت</h2>
      <dl className="grid gap-3 rounded-xl bg-paper p-4 sm:grid-cols-2">
        {Object.entries(routePayload(route)).map(([key, value]) => {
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
  )
}
