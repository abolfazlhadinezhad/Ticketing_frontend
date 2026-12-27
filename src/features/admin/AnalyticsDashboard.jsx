import { useState } from 'react'

import { useApiQuery } from '../../hooks/use-api-query.js'
import { getAnalyticsOverview, getAnalyticsReviews } from '../../api/reporting.api.js'

import Button from '../../components/ui/Button.jsx'
import Pagination from '../../components/common/Pagination.jsx'
import { priorities, statuses } from '../tickets/ticket-utils.js'
import { cardClass, fieldClass } from '../../components/ui/styles.js'
import { feedbackTags } from '../tickets/feedback-options.js'
import QueryFeedback from '../../components/common/QueryFeedback.jsx'

const count = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 2 })
const day = new Intl.DateTimeFormat('fa-IR', { month: 'short', day: 'numeric' })
const presets = {
  today: 'امروز',
  week: 'هفت روز اخیر',
  month: 'سی روز اخیر',
  calendar: 'ماه جاری',
  custom: 'بازهٔ دلخواه',
}

function iso(date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((value) => String(value).padStart(2, '0'))
    .join('-')
}

function dates(key) {
  const end = new Date()
  const start = new Date(end)
  if (key === 'calendar') {
    // Intl supplies the Persian day of month, so the calendar preset follows the visible calendar.
    const persianDay = new Intl.DateTimeFormat('fa-IR-u-nu-latn', { day: 'numeric' })
      .formatToParts(end)
      .find((part) => part.type === 'day').value
    start.setDate(start.getDate() - Number(persianDay) + 1)
  } else start.setDate(start.getDate() - ({ today: 0, week: 6, month: 29 }[key] || 0))
  return { date_from: iso(start), date_to: iso(end) }
}

function barItems(values, labels) {
  return Object.entries(values).map(([id, value]) => ({ id, name: labels[id] || id, count: value }))
}

function Bars({ title, rows }) {
  const max = rows.reduce((highest, row) => Math.max(highest, row.count), 1)
  return (
    <section className={cardClass + ' space-y-3'}>
      <h2 className="text-lg font-bold">{title}</h2>
      {rows.length ? (
        <ul className="max-h-96 space-y-3 overflow-y-auto pe-1">
          {rows.map((row) => (
            <li
              key={row.id}
              className="space-y-1"
            >
              <div className="flex items-start justify-between gap-2 text-sm">
                <span className="min-w-0 wrap-anywhere">{row.name}</span>
                <bdi className="font-bold">{count.format(row.count)}</bdi>
              </div>
              <meter
                className="analytics-meter block h-2.5 w-full accent-campus"
                min={0}
                max={max}
                value={row.count}
                aria-label={row.name}
              />
              {row.feedback_count !== undefined && (
                <p className="text-xs text-muted">
                  {count.format(row.feedback_count)} امتیاز
                  {row.average_rating !== null
                    ? ' · میانگین ' + count.format(row.average_rating)
                    : ''}
                </p>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">در این بازه داده‌ای وجود ندارد.</p>
      )}
    </section>
  )
}

function trendRows(trends) {
  const size = trends.length > 45 ? 7 : 1
  const rows = []
  for (let index = 0; index < trends.length; index += size) {
    const group = trends.slice(index, index + size)
    const first = day.format(new Date(group[0].date + 'T12:00:00'))
    const last = day.format(new Date(group.at(-1).date + 'T12:00:00'))
    rows.push({
      id: group[0].date,
      name: first === last ? first : first + ' تا ' + last,
      count: group.reduce((sum, item) => sum + item.count, 0),
    })
  }
  return rows
}

export default function AnalyticsDashboard() {
  const [preset, setPreset] = useState('month')
  const [range, setRange] = useState(() => dates('month'))
  const [chosen, setChosen] = useState(range)
  const [page, setPage] = useState(1)
  const params = new URLSearchParams(range)
  const overview = useApiQuery(getAnalyticsOverview, params.toString())
  const reviews = useApiQuery(getAnalyticsReviews, params + '&page=' + page)
  const data = overview.data

  function select(key) {
    setPreset(key)
    if (key !== 'custom') {
      const current = dates(key)
      setRange(current)
      setChosen(current)
      setPage(1)
    }
  }

  return (
    <section
      className="space-y-5"
      aria-label="آمار سامانه"
    >
      <div className={cardClass + ' space-y-3'}>
        <div
          className="flex flex-wrap gap-2"
          aria-label="بازهٔ گزارش"
        >
          {Object.entries(presets).map(([key, title]) => (
            <button
              key={key}
              type="button"
              aria-pressed={preset === key}
              onClick={() => select(key)}
              className="min-h-11 rounded-xl border border-line px-3 text-sm font-bold aria-pressed:bg-campus aria-pressed:text-surface"
            >
              {title}
            </button>
          ))}
        </div>
        {preset === 'custom' && (
          <form
            className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]"
            onSubmit={(event) => {
              event.preventDefault()
              setRange(chosen)
              setPage(1)
            }}
          >
            <label className="text-sm font-bold">
              از تاریخ
              <input
                type="date"
                className={fieldClass}
                value={chosen.date_from}
                required
                max={chosen.date_to}
                onChange={(event) => setChosen({ ...chosen, date_from: event.target.value })}
              />
            </label>
            <label className="text-sm font-bold">
              تا تاریخ
              <input
                type="date"
                className={fieldClass}
                value={chosen.date_to}
                required
                min={chosen.date_from}
                onChange={(event) => setChosen({ ...chosen, date_to: event.target.value })}
              />
            </label>
            <Button type="submit">به‌روزرسانی گزارش</Button>
          </form>
        )}
      </div>
      {!data ? (
        <QueryFeedback query={overview} />
      ) : (
        <>
          <dl className="admin-metrics grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-6">
            {Object.entries({ TOTAL: data.total, ...data.status }).map(([id, value]) => (
              <div
                key={id}
                className={cardClass + ' space-y-1'}
              >
                <dt className="text-sm text-muted">{statuses[id] || 'کل تیکت‌ها'}</dt>
                <dd className="text-2xl font-bold text-campus">{count.format(value)}</dd>
              </div>
            ))}
          </dl>
          <div className="grid gap-4 lg:grid-cols-2">
            <Bars
              title="توزیع وضعیت تیکت‌ها"
              rows={barItems(data.status, statuses)}
            />
            <Bars
              title="توزیع اولویت"
              rows={barItems(data.priority, priorities)}
            />
            <Bars
              title="تیکت‌ها بر اساس سامانه"
              rows={data.systems}
            />
            <Bars
              title="تیکت‌ها بر اساس بخش"
              rows={data.sections}
            />
            <Bars
              title="تیم‌های پشتیبانی"
              rows={data.teams}
            />
            <Bars
              title="تخصیص فردی و ارزیابی پشتیبان‌ها"
              rows={data.supporters}
            />
          </div>
          <Bars
            title="روند ثبت تیکت"
            rows={trendRows(data.trends)}
          />
          <section className={cardClass + ' space-y-3'}>
            <h2 className="text-xl font-bold">بازخورد دانشجویان</h2>
            <p>
              {count.format(data.feedback.count)} ارزیابی
              {data.feedback.average_rating !== null && (
                <> · میانگین {count.format(data.feedback.average_rating)} از ۵</>
              )}
            </p>
            <div className="grid gap-4 lg:grid-cols-2">
              <Bars
                title="توزیع امتیاز"
                rows={barItems(
                  data.feedback.distribution,
                  Object.fromEntries(
                    [1, 2, 3, 4, 5].map((stars) => [stars, count.format(stars) + ' ستاره']),
                  ),
                )}
              />
              <Bars
                title="گزینه‌های بازخورد"
                rows={barItems(data.feedback.tags, feedbackTags).sort((a, b) => b.count - a.count)}
              />
            </div>
            <h3 className="font-bold">نقدهای متنی</h3>
            {!reviews.data ? (
              <QueryFeedback query={reviews} />
            ) : reviews.data.count ? (
              <>
                <ul className="space-y-2">
                  {reviews.data.results.map((item) => (
                    <li
                      key={item.id}
                      className="space-y-1 rounded-xl bg-paper p-3"
                    >
                      <p className="text-xs text-muted">
                        <bdi>{item.ticket_number}</bdi> · {count.format(item.rating)} ستاره
                      </p>
                      <p className="text-sm leading-7 whitespace-pre-wrap wrap-anywhere">
                        {item.comment}
                      </p>
                    </li>
                  ))}
                </ul>
                <Pagination
                  data={reviews.data}
                  page={page}
                  onChange={setPage}
                  label="صفحه‌بندی نقدها"
                />
              </>
            ) : (
              <p className="text-sm text-muted">نقد متنی ثبت نشده است.</p>
            )}
          </section>
        </>
      )}
    </section>
  )
}
