import { Link } from 'react-router'

import FaqFeedback from './FaqFeedback.jsx'

const field =
  'min-h-12 w-full rounded-xl border border-line bg-paper px-3 text-ink focus:border-campus'

export default function FaqFilters({ q, category, categories, onSearch, onFilter }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4 sm:p-6">
      <form
        className="grid items-end gap-3 md:grid-cols-[minmax(0,1.7fr)_auto_minmax(11rem,1fr)]"
        onSubmit={(event) => {
          event.preventDefault()
          const term = new FormData(event.currentTarget).get('q').trim()
          onSearch(term)
        }}
      >
        <div>
          <label
            htmlFor="faq-search"
            className="mb-1.5 block text-sm font-bold"
          >
            جست‌وجو در سؤالات
          </label>
          <input
            key={q}
            type="search"
            id="faq-search"
            name="q"
            defaultValue={q}
            maxLength={200}
            placeholder="عنوان یا متن سؤال"
            className={field}
          />
        </div>
        <button
          type="submit"
          className="min-h-12 rounded-xl bg-campus px-5 font-bold text-surface hover:bg-campus-deep"
        >
          جست‌وجو
        </button>
        <div>
          <label
            htmlFor="faq-category"
            className="mb-1.5 block text-sm font-bold"
          >
            دسته‌بندی
          </label>
          <select
            id="faq-category"
            value={category}
            onChange={(event) => onFilter(event.target.value)}
            className={field}
            disabled={categories.status !== 'ready'}
          >
            <option value="">همهٔ دسته‌ها</option>
            {category && !categories.data?.some(({ slug }) => slug === category) && (
              <option value={category}>دستهٔ انتخاب‌شده</option>
            )}
            {categories.data?.map(({ slug, name }) => (
              <option
                key={slug}
                value={slug}
              >
                {name}
              </option>
            ))}
          </select>
        </div>
      </form>
      {categories.status === 'error' && (
        <div className="mt-4">
          <FaqFeedback query={categories} />
        </div>
      )}
      {(q || category) && (
        <Link
          to="/faq"
          className="mt-2 inline-flex min-h-11 items-center rounded-sm text-sm font-bold text-campus underline"
        >
          پاک‌کردن جست‌وجو و فیلترها
        </Link>
      )}
    </div>
  )
}
