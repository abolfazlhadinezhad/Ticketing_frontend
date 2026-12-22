import { sessionRequest } from './auth.api.js'
import { API_BASE_PATH, getAllPages, attachmentBody } from './client.js'

export function getTickets(params, options) {
  return sessionRequest('tickets/?' + params, options)
}

export function getTicketFilterOptions(_params, options) {
  return sessionRequest('tickets/filter-options/', options)
}

export function getTicketOverview(_params, options) {
  return sessionRequest('tickets/overview/', options)
}

export function getTicketUploadOptions(_params, options) {
  return sessionRequest('tickets/upload-options/', options)
}

export function getTicketDetails(ticketId, options) {
  return sessionRequest(`tickets/${ticketId}/`, options)
}

export function getTicketMessages({ ticketId, page }, options) {
  return sessionRequest(`tickets/${ticketId}/messages/?page=${page}`, options)
}

export function getTicketHistory({ ticketId, page }, options) {
  return sessionRequest(`tickets/${ticketId}/history/?page=${page}`, options)
}

export function getTicketFeedback(ticketId, options) {
  return sessionRequest(`tickets/${ticketId}/feedback/`, options)
}

export function getTicketAssignees(ticketId, options) {
  return getAllPages(sessionRequest, `tickets/${ticketId}/assignees/?page_size=100`, options)
}

export function getSavedReplies(params, options) {
  return sessionRequest('tickets/saved-replies/?' + params, options)
}

export function createTicket(data, files, onUploadProgress) {
  return sessionRequest('tickets/', {
    method: 'POST',
    body: attachmentBody(data, files),
    onUploadProgress,
  })
}

export function sendTicketMessage(ticketId, data, files, onUploadProgress) {
  return sessionRequest(`tickets/${ticketId}/messages/`, {
    method: 'POST',
    body: attachmentBody(data, files),
    onUploadProgress,
  })
}

export function markTicketMessagesRead(ticketId, ids) {
  return sessionRequest(`tickets/${ticketId}/messages/read/`, {
    method: 'POST',
    body: { message_ids: ids },
  })
}

export function saveTicketFeedback(ticketId, body) {
  return sessionRequest(`tickets/${ticketId}/feedback/`, { method: 'PUT', body })
}

export function changeTicketStatus(ticketId, body) {
  return sessionRequest(`tickets/${ticketId}/status/`, { method: 'POST', body })
}

export function changeTicketPriority(ticketId, body) {
  return sessionRequest(`tickets/${ticketId}/priority/`, { method: 'POST', body })
}

export function assignTicket(ticketId, body) {
  return sessionRequest(`tickets/${ticketId}/assignment/`, { method: 'POST', body })
}

export function transferTicket(ticketId, body) {
  return sessionRequest(`tickets/${ticketId}/transfer/`, { method: 'POST', body })
}

export function reopenTicket(ticketId, body) {
  return sessionRequest(`tickets/${ticketId}/reopen/`, { method: 'POST', body })
}

export function createSavedReply(body) {
  return sessionRequest('tickets/saved-replies/', { method: 'POST', body })
}

export function updateSavedReply(id, body) {
  return sessionRequest(`tickets/saved-replies/${id}/`, { method: 'PATCH', body })
}

export function deleteSavedReply(id) {
  return sessionRequest(`tickets/saved-replies/${id}/`, { method: 'DELETE' })
}

export function downloadTicketAttachment(downloadUrl) {
  // Only accept relative ticket API URLs returned by the backend.
  if (!downloadUrl.startsWith(API_BASE_PATH + 'tickets/')) throw new Error('Invalid download path')
  return sessionRequest(downloadUrl.slice(API_BASE_PATH.length), { responseType: 'blob' })
}
