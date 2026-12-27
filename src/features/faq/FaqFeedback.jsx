import QueryFeedback from '../../components/common/QueryFeedback.jsx'
import { faqError } from './faq-utils.js'

export default function FaqFeedback({ query, loading }) {
  return (
    <QueryFeedback
      query={query}
      loading={loading}
      formatError={faqError}
    />
  )
}
