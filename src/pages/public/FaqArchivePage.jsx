import BookStack from '../../components/common/BookStack.jsx'
import { useNavigate, useSearchParams } from 'react-router'

import { useApiQuery } from '../../hooks/use-api-query.js'
import { getFaqPosts, getFaqCategories } from '../../api/faq.api.js'

import FaqCard from '../../features/faq/FaqCard.jsx'
import FaqFeedback from '../../features/faq/FaqFeedback.jsx'
import FaqFilters from '../../features/faq/FaqFilters.jsx'
import Pagination from '../../components/common/Pagination.jsx'

export default function FaqArchivePage({ search = false }) {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const q = params.get('q')?.trim() || ''
  const category = params.get('category') || ''
  const page = Math.max(1, Number.parseInt(params.get('page'), 10) || 1)
  const filters = new URLSearchParams({ page, page_size: 9 })
  if (q) filters.set('q', q)
  if (category) filters.set('category', category)
  const posts = useApiQuery(getFaqPosts, filters.toString())
  const categories = useApiQuery(getFaqCategories)

  function openResults(term, selectedCategory, selectedPage = 1) {
    const next = new URLSearchParams()
    if (term) next.set('q', term)
    if (selectedCategory) next.set('category', selectedCategory)
    if (selectedPage > 1) next.set('page', selectedPage)
    const address = term ? '/search' : '/faq'
    navigate(next.size ? address + '?' + next : address)
  }

  return (
    <div className="space-y-6">
      <header className="book-heading flex items-center justify-between">
        <div className="min-w-0 border-s-4 border-campus ps-4 wrap-anywhere sm:ps-6">
          <h1 className="text-3xl leading-relaxed font-bold sm:text-5xl">
            {search ? 'نتایج جست‌وجو' : 'آرشیو سؤالات متداول'}
          </h1>
          <p className="mt-1 leading-8 text-muted">
            {search && q ? (
              <>
                سؤال‌های مرتبط با «<bdi>{q}</bdi>»
              </>
            ) : (
              'پرسش‌ها و راهنمای بخش‌های دانشگاه در پایگاه دانش'
            )}
          </p>
        </div>
        <BookStack />
      </header>
      <FaqFilters
        q={q}
        category={category}
        categories={categories}
        onSearch={(term) => openResults(term, category)}
        onFilter={(selected) => openResults(q, selected)}
      />
      <section
        aria-labelledby="faq-results"
        className="space-y-4"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="faq-results"
            className="text-xl font-bold"
          >
            سؤال‌ها
          </h2>
          {posts.data && (
            <p
              className="text-sm text-muted"
              role="status"
            >
              {posts.data.count.toLocaleString('fa-IR')} سؤال · جدیدترین ابتدا
            </p>
          )}
        </div>
        {posts.status !== 'ready' ? (
          <FaqFeedback
            query={posts}
            loading="در حال دریافت فهرست سؤالات…"
          />
        ) : posts.data.results.length ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {posts.data.results.map((post) => (
              <li
                key={post.id}
                className="grid"
              >
                <FaqCard post={post} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl border border-line bg-surface p-6 text-muted">
            سؤالی با این معیارها پیدا نشد.
          </p>
        )}
        <Pagination
          data={posts.data}
          page={page}
          onChange={(next) => openResults(q, category, next)}
          label="صفحه‌بندی سؤالات"
        />
      </section>
    </div>
  )
}
