import { sessionRequest } from './auth.api.js'
import { getAllPages } from './client.js'

export function getSystems(_params, options) {
  return getAllPages(sessionRequest, 'catalog/systems/?page_size=100', options)
}

export function getSections(systemId, options) {
  return getAllPages(
    sessionRequest,
    'catalog/sections/?page_size=100&system_id=' + systemId,
    options,
  )
}

export function getSubsections(sectionId, options) {
  return getAllPages(
    sessionRequest,
    'catalog/subsections/?page_size=100&section_id=' + sectionId,
    options,
  )
}

export function getCatalogAssignees(params, options) {
  return getAllPages(sessionRequest, 'catalog/assignees/?page_size=100&' + params, options)
}
