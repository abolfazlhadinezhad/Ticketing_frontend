import { Link } from 'react-router'

import { faqPath } from './faq-utils.js'

const countFormat = new Intl.NumberFormat('fa-IR')

export default function FaqCard({ post }) {
  return (
    <article className="flex min-h-58 flex-col gap-3 rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted">
        <span className="font-bold text-campus">{post.category.name}</span>
        <span aria-hidden="true">·</span>
        <span>{countFormat.format(post.answer_count)} پاسخ</span>
        {post.has_official_answer && (
          <span className="rounded-full bg-campus/8 px-3 py-1 font-bold text-campus">
            پاسخ رسمی
          </span>
        )}
      </div>
      <h3 className="text-xl leading-relaxed font-bold [overflow-wrap:anywhere]">
        <Link
          to={faqPath(post.slug)}
          className="rounded-sm hover:text-campus hover:underline"
        >
          {post.question}
        </Link>
      </h3>
      <p className="text-sm leading-8 text-muted [overflow-wrap:anywhere] sm:text-base">
        {post.excerpt}
      </p>
      {!post.has_official_answer && (
        <p className="text-xs text-muted">
          {post.answer_count ? 'پاسخ کاربران' : 'در انتظار پاسخ'}
        </p>
      )}
      <Link
        to={faqPath(post.slug)}
        className="mt-auto inline-flex min-h-11 w-fit items-center gap-2 rounded-sm font-bold text-campus hover:underline"
      >
        مشاهدهٔ سؤال <span aria-hidden="true">←</span>
      </Link>
    </article>
  )
}
