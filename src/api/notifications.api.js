import { sessionRequest } from './auth.api.js'

export function getNotifications(unread, { page, ...options }) {
  return sessionRequest('notifications/?page=' + page + (unread ? '&unread=true' : ''), options)
}

export function getUnreadNotificationCount(_params, options) {
  return sessionRequest('notifications/unread-count/', options)
}

export function acknowledgeTicketOpen(ticketId) {
  return sessionRequest(`notifications/tickets/${ticketId}/opened/`, { method: 'POST', body: {} })
}
