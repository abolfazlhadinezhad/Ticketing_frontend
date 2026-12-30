import { useState } from 'react'
import { Link, useParams } from 'react-router'

import { useApiQuery } from '../../hooks/use-api-query.js'
import { getFaqPost, getFaqAnswers, getMyFaqAnswers } from '../../api/faq.api.js'

import { useSession } from '../../features/auth/use-session.js'
import AnswerCard from '../../features/faq/AnswerCard.jsx'
import AnswerForm from '../../features/faq/AnswerForm.jsx'
import FaqFeedback from '../../features/faq/FaqFeedback.jsx'
import Pagination from '../../components/common/Pagination.jsx'
import VoteButton from '../../features/faq/VoteButton.jsx'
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

function UnpublishedAnswers({ query, page, onPageChange }) {
  if (query.status === 'ready' && !query.data.count) return null
  return (
    <section
      aria-labelledby="own-answers"
      className="space-y-3 rounded-2xl border border-line bg-campus/5 p-4 sm:p-6"
    >
      <h2
        id="own-answers"
        className="text-xl font-bold"
      >
        پاسخ‌های منتشرنشدهٔ شما
      </h2>
      {query.status !== 'ready' ? (
        <FaqFeedback query={query} />
      ) : (
        <>
          <ul className="space-y-3">
            {query.data.results.map((answer) => (
              <li key={answer.id}>
                <AnswerCard
                  answer={answer}
                  privateAnswer
                />
              </li>
            ))}
          </ul>
          <Pagination
            data={query.data}
            page={page}
            onChange={onPageChange}
            label="صفحه‌بندی پاسخ‌های شما"
          />
        </>
      )}
    </section>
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
  const own = useApiQuery(getMyFaqAnswers, slug, {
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
          <section
            aria-labelledby="answers-title"
            className="space-y-4 pt-4"
          >
            <h2
              id="answers-title"
              className="text-2xl font-bold"
            >
              پاسخ‌ها
            </h2>
            {answers.status !== 'ready' && (
              <FaqFeedback
                query={answers}
                loading="در حال دریافت پاسخ‌ها…"
              />
            )}
            {answers.data?.results.length === 0 && (
              <p className="rounded-xl border border-line bg-surface px-5 py-4 text-muted">
                هنوز پاسخی منتشر نشده است.
              </p>
            )}
            {answers.data?.results.length > 0 && (
              <ol className="space-y-4">
                {answers.data.results.map((answer) => (
                  <li key={answer.id}>
                    <AnswerCard answer={answer}>
                      <VoteButton
                        key={user?.id}
                        answer={answer}
                        signedIn={signedIn}
                        checkingSession={status === 'loading'}
                        onVoted={reload}
                      />
                    </AnswerCard>
                  </li>
                ))}
              </ol>
            )}
            <Pagination
              data={answers.data}
              page={page}
              onChange={setPage}
              label="صفحه‌بندی پاسخ‌ها"
            />
          </section>
          {canAnswer && (
            <UnpublishedAnswers
              query={own}
              page={privatePage}
              onPageChange={setPrivatePage}
            />
          )}
          {canAnswer && (
            <AnswerForm
              key={user.id}
              slug={slug}
              student={student}
              onPosted={afterPosting}
            />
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
