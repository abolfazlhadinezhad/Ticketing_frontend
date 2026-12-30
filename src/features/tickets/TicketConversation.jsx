import { useRef, useState } from 'react'

import { useApiQuery } from '../../hooks/use-api-query.js'
import { getTicketMessages } from '../../api/tickets.api.js'

import Pagination from '../../components/common/Pagination.jsx'
import { cardClass } from '../../components/ui/styles.js'
import TicketMessage from './TicketMessage.jsx'
import { TicketFeedback } from './TicketUi.jsx'
import TicketReplyForm from './TicketReplyForm.jsx'
import { useMessageReads } from './use-message-reads.js'

const messagesPerPage = 20

export default function TicketConversation({
  ticketId,
  userId,
  canReply,
  canUseSavedReplies,
  revision,
  onChange,
}) {
  const [page, setPage] = useState(1)
  const thread = useRef(null)
  const query = useApiQuery(getTicketMessages, ticketId, { page, revision })
  useMessageReads(ticketId, thread, query.data?.results)

  function showSentMessage() {
    const total = (query.data?.count ?? 0) + 1
    setPage(Math.ceil(total / messagesPerPage))
    onChange('پیام ارسال شد.')
  }

  return (
    <section
      className={cardClass + ' space-y-4'}
      aria-labelledby="thread"
    >
      <h2
        id="thread"
        className="text-xl font-bold"
      >
        مکالمه
      </h2>
      {!query.data ? (
        <TicketFeedback query={query} />
      ) : (
        <>
          <ol
            ref={thread}
            className="conversation-list space-y-5"
          >
            {query.data.results.map((item) => (
              <TicketMessage
                key={item.id}
                message={item}
                userId={userId}
              />
            ))}
          </ol>
          <Pagination
            data={query.data}
            page={page}
            onChange={setPage}
            label="صفحه‌بندی مکالمه"
          />
        </>
      )}
      <TicketReplyForm
        ticketId={ticketId}
        canReply={canReply}
        canUseSavedReplies={canUseSavedReplies}
        onSent={showSentMessage}
      />
    </section>
  )
}
