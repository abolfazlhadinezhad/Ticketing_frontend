import { useEffect, useRef } from 'react'

import { markTicketMessagesRead } from '../../api/tickets.api.js'

export function useMessageReads(ticketId, container, messages, userId) {
  const submitted = useRef(new Set())
  useEffect(() => {
    if (!messages?.length || !container.current) return
    const pending = new Set()
    let timer
    // پیام‌های دیده‌شده را با هم می‌فرستیم تا برای هر پیام یک درخواست جدا نزنیم.
    async function markVisibleAsRead() {
      if (document.visibilityState !== 'visible' || !pending.size) return
      const ids = [...pending]
      pending.clear()
      for (const id of ids) submitted.current.add(id)

      try {
        await markTicketMessagesRead(ticketId, ids)
      } catch {
        // در صورت خطا، مشاهدهٔ بعدی پیام می‌تواند دوباره ثبت شود.
        for (const id of ids) submitted.current.delete(id)
      }
    }

    function scheduleRead() {
      clearTimeout(timer)
      timer = setTimeout(markVisibleAsRead, 150)
    }

    function onVisibilityChange(entries) {
      for (const entry of entries) {
        const id = entry.target.dataset.messageId
        if (entry.isIntersecting && !submitted.current.has(id)) pending.add(id)
      }
      scheduleRead()
    }

    const observer = new IntersectionObserver(onVisibilityChange, { threshold: 0.1 })
    const incoming = new Set()
    for (const message of messages) {
      if (message.author.id !== userId) incoming.add(message.id)
    }
    for (const row of container.current.querySelectorAll('[data-message-id]')) {
      if (incoming.has(row.dataset.messageId)) observer.observe(row)
    }

    document.addEventListener('visibilitychange', scheduleRead)
    return () => {
      clearTimeout(timer)
      observer.disconnect()
      document.removeEventListener('visibilitychange', scheduleRead)
    }
  }, [ticketId, container, messages, userId])
}
