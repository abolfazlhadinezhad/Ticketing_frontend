import { useRef, useState } from 'react'
import { Link } from 'react-router'
import FaqCard from './FaqCard.jsx'
import FaqFeedback from './FaqFeedback.jsx'
import { useFaqQuery } from './use-faq-query.js'

const toPersian = new Intl.NumberFormat('fa-IR')

function Slides({ posts }) {
  const [index, setIndex] = useState(0)
  const start = useRef(null)
  const active = index % posts.length

  function move(step) {
    setIndex((previous) => (previous + step + posts.length) % posts.length)
  }

  return (
    <div
      aria-roledescription="گردونه"
      aria-label="سؤال‌های منتخب"
      role="group"
      onTouchStart={(event) => {
        const touch = event.touches[0]
        start.current = event.touches.length === 1 ? [touch.clientX, touch.clientY] : null
      }}
      onTouchEnd={(event) => {
        if (!start.current || posts.length < 2) return
        const touch = event.changedTouches[0]
        const horizontal = touch.clientX - start.current[0]
        const vertical = touch.clientY - start.current[1]
        start.current = null
        if (Math.abs(horizontal) > 40 && Math.abs(horizontal) > Math.abs(vertical)) move(horizontal > 0 ? 1 : -1)
      }}
      className="touch-pan-y rounded-2xl border border-line bg-surface px-6 py-5 sm:px-8"
    >
      <div aria-live="polite">
        <FaqCard post={posts[active]} featured />
      </div>
      {posts.length > 1 && (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4 sm:gap-3">
          <button type="button" aria-label="سؤال قبلی" onClick={() => move(-1)} className="grid size-11 place-items-center rounded-lg border border-line text-xl text-campus hover:bg-paper">→</button>
          <button type="button" aria-label="سؤال بعدی" onClick={() => move(1)} className="grid size-11 place-items-center rounded-lg border border-line text-xl text-campus hover:bg-paper">←</button>
          <p className="ms-auto text-sm text-muted" role="status">{toPersian.format(active + 1)} از {toPersian.format(posts.length)}</p>
        </div>
      )}
    </div>
  )
}

export default function FaqCarousel() {
  const featured = useFaqQuery('posts/featured/?page_size=6')
  return (
    <section id="frequently-asked" aria-labelledby="featured-title" className="grid scroll-mt-6 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-10">
      <div>
        <h2 id="featured-title" className="text-2xl leading-relaxed font-bold sm:text-3xl">سؤالات منتخب</h2>
        <p className="mt-2 max-w-75 leading-8 text-muted">راهنماهای پرکاربرد برای شروع و پیگیری درخواست‌های دانشگاهی.</p>
        <Link to="/faq" className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-sm font-bold text-campus hover:underline">
          آرشیو همهٔ سؤالات <span aria-hidden="true">←</span>
        </Link>
      </div>
      {featured.status !== 'ready'
        ? <FaqFeedback query={featured} loading="در حال دریافت سؤال‌های منتخب…" />
        : featured.data.results.length
          ? <Slides posts={featured.data.results} />
          : <p className="rounded-2xl border border-line bg-surface p-6 text-muted">هنوز سؤالی برای این بخش انتخاب نشده است.</p>}
    </section>
  )
}
