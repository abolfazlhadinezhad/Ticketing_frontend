import BookStack from '../../components/common/BookStack.jsx'
import { Link } from 'react-router'

import { useApiQuery } from '../../hooks/use-api-query.js'
import { getFeaturedFaqPosts, getFaqPosts } from '../../api/faq.api.js'

import FaqCard from './FaqCard.jsx'
import FaqFeedback from './FaqFeedback.jsx'

const previewSize = 3

export default function FeaturedFaq() {
  const featured = useApiQuery(getFeaturedFaqPosts, previewSize)
  const featuredPosts = featured.data?.results ?? []
  const needsMorePosts = featured.status === 'ready' && featuredPosts.length < previewSize
  const latest = useApiQuery(getFaqPosts, 'page_size=' + previewSize, { enabled: needsMorePosts })
  const featuredSlugs = new Set(featuredPosts.map(({ slug }) => slug))
  const posts = [
    ...featuredPosts,
    ...(latest.data?.results ?? []).filter(({ slug }) => !featuredSlugs.has(slug)),
  ].slice(0, previewSize)

  return (
    <section
      id="frequently-asked"
      aria-labelledby="featured-title"
      className="scroll-mt-6"
    >
      <div className="book-heading mb-5 flex items-center justify-between">
        <div>
          <h2
            id="featured-title"
            className="text-2xl leading-relaxed font-extrabold text-campus-deep sm:text-3xl"
          >
            سؤالات منتخب
          </h2>
          <p className="mt-1 leading-8 text-muted">
            راهنماهای پرکاربرد برای شروع و پیگیری درخواست‌های دانشگاهی.
          </p>
        </div>
        <BookStack />
      </div>
      {posts.length > 0 && (
        <div className="grid gap-3 md:grid-cols-3 sm:gap-4">
          {posts.map((post) => (
            <FaqCard
              key={post.slug}
              post={post}
            />
          ))}
        </div>
      )}
      {featured.status !== 'ready' && (
        <FaqFeedback
          query={featured}
          loading="در حال دریافت سؤال‌های منتخب…"
        />
      )}
      {needsMorePosts && latest.status !== 'ready' && (
        <FaqFeedback
          query={latest}
          loading="در حال دریافت سؤال‌های بیشتر…"
        />
      )}
      {needsMorePosts && latest.status === 'ready' && posts.length === 0 && (
        <p className="rounded-2xl border border-line bg-surface p-6 text-muted">
          هنوز سؤالی منتشر نشده است.
        </p>
      )}
      <Link
        to="/faq"
        className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-campus px-4 font-bold text-surface transition-colors hover:bg-campus-deep"
      >
        مشاهدهٔ همهٔ سؤالات متداول <span aria-hidden="true">←</span>
      </Link>
    </section>
  )
}
