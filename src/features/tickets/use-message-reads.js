import { useEffect, useRef } from 'react'
import { sessionRequest } from '../../services/auth-session.js'

export function useMessageReads(path, container, messages, userId) {
  const submitted = useRef(new Set())
  useEffect(() => {
    if (!messages?.length || !container.current) return
    const pending = new Set()
    let timer
    function flush() {
      if (document.visibilityState !== 'visible' || !pending.size) return
      const ids = [...pending]
      ids.forEach((id) => { pending.delete(id); submitted.current.add(id) })
      sessionRequest(path, { method: 'POST', body: { message_ids: ids } }).catch(() => {
        ids.forEach((id) => submitted.current.delete(id))
      })
    }
    function visible() {
      clearTimeout(timer)
      timer = setTimeout(flush, 150)
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        const { messageId } = target.dataset
        if (isIntersecting && !submitted.current.has(messageId)) pending.add(messageId)
      })
      visible()
    }, { threshold: 0.1 })
    const incoming = new Set(messages.filter((message) => message.author.id !== userId).map(({ id }) => id))
    container.current.querySelectorAll('[data-message-id]').forEach((row) => {
      if (incoming.has(row.dataset.messageId)) observer.observe(row)
    })
    document.addEventListener('visibilitychange', visible)
    return () => {
      clearTimeout(timer)
      observer.disconnect()
      document.removeEventListener('visibilitychange', visible)
    }
  }, [path, container, messages, userId])
}
