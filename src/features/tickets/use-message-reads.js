import { useEffect, useRef } from 'react'

import { markTicketMessagesRead } from '../../api/tickets.api.js'

export function useMessageReads(ticketId, container, messages) {
  const sentIds = useRef(new Set())

  useEffect(() => {
    if (!messages?.length || !container.current) return
    const visibleIds = new Set()
    let timer

    // پیام‌های دیده‌شده را با هم می‌فرستیم تا برای هر پیام یک درخواست جدا نزنیم.
    async function markVisibleAsRead() {
      if (document.visibilityState !== 'visible' || !visibleIds.size) return
      const ids = [...visibleIds]
      visibleIds.clear()
      for (const id of ids) sentIds.current.add(id)

      try {
        await markTicketMessagesRead(ticketId, ids)
      } catch {
        // در صورت خطا، مشاهدهٔ بعدی پیام می‌تواند دوباره ثبت شود.
        for (const id of ids) sentIds.current.delete(id)
      }
    }

    function scheduleRead() {
      clearTimeout(timer)
      timer = setTimeout(markVisibleAsRead, 150)
    }

    function collectVisibleMessages(entries) {
      for (const entry of entries) {
        const id = entry.target.dataset.messageId
        if (entry.isIntersecting && !sentIds.current.has(id)) visibleIds.add(id)
      }
      scheduleRead()
    }

    const observer = new IntersectionObserver(collectVisibleMessages, { threshold: 0.1 })
    const incoming = container.current.querySelectorAll('[data-incoming="true"]')
    for (const row of incoming) observer.observe(row)

    document.addEventListener('visibilitychange', scheduleRead)
    return () => {
      clearTimeout(timer)
      observer.disconnect()
      document.removeEventListener('visibilitychange', scheduleRead)
    }
  }, [ticketId, container, messages])
}
