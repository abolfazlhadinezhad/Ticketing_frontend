import { sessionRequest } from './auth.api.js'

export function getNotifications({ page, unread }, options) {
  return sessionRequest('notifications/?page=' + page + (unread ? '&unread=true' : ''), options)
}

export function getUnreadNotificationCount(_params, options) {
  return sessionRequest('notifications/unread-count/', options)
}

export function markNotificationRead(notificationId) {
  return sessionRequest(`notifications/${notificationId}/read/`, { method: 'POST', body: {} })
}

export function markAllNotificationsRead() {
  return sessionRequest('notifications/read-all/', { method: 'POST', body: {} })
}
