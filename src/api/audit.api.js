import { sessionRequest } from './auth.api.js'

export function getAuditEvents(page, options) {
  return sessionRequest('admin/audit/?page=' + page, options)
}
