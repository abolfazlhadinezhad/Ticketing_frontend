import { sessionRequest } from './auth.api.js'

export function getAnalyticsOverview(params, options) {
  return sessionRequest('admin/analytics/overview/?' + params, options)
}

export function getAnalyticsReviews(params, options) {
  return sessionRequest('admin/analytics/reviews/?' + params, options)
}
