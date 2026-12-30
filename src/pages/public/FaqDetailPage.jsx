import { useState } from 'react'
import { Link, useParams } from 'react-router'

import { useApiQuery } from '../../hooks/use-api-query.js'
import { getFaqPost, getFaqAnswers, getMyFaqAnswers } from '../../api/faq.api.js'

import { useSession } from '../../features/auth/use-session.js'
import { PublishedAnswers, UnpublishedAnswers } from '../../features/faq/AnswerLists.jsx'
import AnswerForm from '../../features/faq/AnswerForm.jsx'
import FaqFeedback from '../../features/faq/FaqFeedback.jsx'
import { faqPath } from '../../features/faq/faq-utils.js'

const dateFormat = new Intl.DateTimeFormat('fa-IR', { dateStyle: 'long' })

function Question({ post }) {
  return (
    <article className="space-y-4 rounded-2xl border border-line bg-surface p-5 sm:p-8">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted">
        <Link
          to={'/faq?' + new URLSearchParams({ category: post.category.slug })}
          className="rounded-sm font-bold text-campus hover:underline"
        >
          {post.category.name}
        </Link>
        <span aria-hidden="true">·</span>
        <time dateTime={post.published_at}>{dateFormat.format(new Date(post.published_at))}</time>
        <span aria-hidden="true">·</span>
        <span>{post.answer_count.toLocaleString('fa-IR')} پاسخ</span>
      </div>
      <h1 className="text-2xl leading-relaxed font-black wrap-anywhere sm:text-3xl">
        {post.question}
      </h1>
      {post.cover_image && (
        <img
          src={post.cover_image}
          alt=""
          className="max-h-100 w-full rounded-xl bg-paper object-contain"
        />
      )}
      <p className="leading-9 whitespace-pre-wrap wrap-anywhere">{post.body}</p>
    </article>
  )
}

function Detail({ slug }) {
  const { status, user } = useSession()
  const signedIn = status === 'authenticated'
  const canAnswer = signedIn && user.capabilities.can_post_faq_answer
  const student = user?.role === 'STUDENT'
  const [page, setPage] = useState(1)
  const [privatePage, setPrivatePage] = useState(1)
  const [revision, setRevision] = useState(0)
  const sessionQuery = { signedIn, revision, viewer: user?.id }
  const post = useApiQuery(getFaqPost, slug, { revision })
  const answers = useApiQuery(getFaqAnswers, slug, { ...sessionQuery, page })
  const unpublished = useApiQuery(getMyFaqAnswers, slug, {
    ...sessionQuery,
    page: privatePage,
    enabled: canAnswer,
  })

  function reload() {
    setRevision((value) => value + 1)
  }

  function afterPosting() {
    setPage(1)
    setPrivatePage(1)
    reload()
  }

  const from = { from: faqPath(slug) }
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <nav
        aria-label="مسیر صفحه"
        className="text-sm"
      >
        <Link
          to="/faq"
          className="inline-flex min-h-11 items-center gap-2 rounded-sm font-bold text-campus hover:underline"
        >
          <span aria-hidden="true">→</span> آرشیو سؤالات متداول
        </Link>
      </nav>
      {post.status !== 'ready' ? (
        <FaqFeedback
          query={post}
          loading="در حال دریافت سؤال…"
        />
      ) : (
        <>
          <Question post={post.data} />
          <PublishedAnswers
            query={answers}
            page={page}
            onPageChange={setPage}
            onVoted={reload}
          />
          {canAnswer && (
            <>
              <UnpublishedAnswers
                query={unpublished}
                page={privatePage}
                onPageChange={setPrivatePage}
              />
              <AnswerForm
                key={user.id}
                slug={slug}
                student={student}
                onPosted={afterPosting}
              />
            </>
          )}
          {status === 'guest' && (
            <aside className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-5">
              <p className="leading-7 text-muted">برای ثبت پاسخ وارد سامانه شوید.</p>
              <Link
                to="/login"
                state={from}
                className="inline-flex min-h-11 items-center rounded-xl bg-campus px-4 font-bold text-surface hover:bg-campus-deep"
              >
                ورود برای مشارکت
              </Link>
            </aside>
          )}
        </>
      )}
    </div>
  )
}

export default function FaqDetailPage() {
  const { slug } = useParams()
  return (
    <Detail
      key={slug}
      slug={slug}
    />
  )
}
