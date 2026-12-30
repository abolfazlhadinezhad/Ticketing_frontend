import Pagination from '../../components/common/Pagination.jsx'
import { useSession } from '../auth/use-session.js'
import AnswerCard from './AnswerCard.jsx'
import FaqFeedback from './FaqFeedback.jsx'
import VoteButton from './VoteButton.jsx'

export function PublishedAnswers({ query, page, onPageChange, onVoted }) {
  const { status, user } = useSession()
  return (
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
      {query.status !== 'ready' && (
        <FaqFeedback
          query={query}
          loading="در حال دریافت پاسخ‌ها…"
        />
      )}
      {query.data?.results.length === 0 && (
        <p className="rounded-xl border border-line bg-surface px-5 py-4 text-muted">
          هنوز پاسخی منتشر نشده است.
        </p>
      )}
      {query.data?.results.length > 0 && (
        <ol className="space-y-4">
          {query.data.results.map((answer) => (
            <li key={answer.id}>
              <AnswerCard answer={answer}>
                <VoteButton
                  key={user?.id}
                  answer={answer}
                  signedIn={status === 'authenticated'}
                  checkingSession={status === 'loading'}
                  onVoted={onVoted}
                />
              </AnswerCard>
            </li>
          ))}
        </ol>
      )}
      <Pagination
        data={query.data}
        page={page}
        onChange={onPageChange}
        label="صفحه‌بندی پاسخ‌ها"
      />
    </section>
  )
}

export function UnpublishedAnswers({ query, page, onPageChange }) {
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
