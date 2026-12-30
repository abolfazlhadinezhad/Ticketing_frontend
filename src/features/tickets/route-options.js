import { useApiQuery } from '../../hooks/use-api-query.js'
import {
  getSystems,
  getSections,
  getSubsections,
  getCatalogAssignees,
} from '../../api/catalog.api.js'

export const initialRoute = { system_id: '', section_id: '', subsection_id: '', assignee_id: '' }
export const routeLabels = {
  system_id: 'سامانه',
  section_id: 'بخش',
  subsection_id: 'زیربخش',
  assignee_id: 'پشتیبان',
}

export function updateRoute(route, key, value) {
  // با تغییر مقصد، انتخاب‌های وابسته به آن دیگر معتبر نیستند.
  if (key === 'system_id') return { ...initialRoute, system_id: value }
  if (key === 'section_id') {
    return { ...route, section_id: value, subsection_id: '', assignee_id: '' }
  }
  if (key === 'subsection_id') return { ...route, subsection_id: value, assignee_id: '' }
  return { ...route, assignee_id: value }
}

export function routePayload(route) {
  const data = {}
  for (const [field, value] of Object.entries(route)) {
    if (value) data[field] = value
  }
  return data
}

export function useRouteOptions(route) {
  const system = useApiQuery(getSystems)
  const section = useApiQuery(getSections, route.system_id, { enabled: Boolean(route.system_id) })
  const subsection = useApiQuery(getSubsections, route.section_id, {
    enabled: Boolean(route.section_id),
  })
  const selection = new URLSearchParams(routePayload(route))
  selection.delete('assignee_id')
  const assignee = useApiQuery(getCatalogAssignees, selection.toString(), {
    enabled: Boolean(route.section_id),
  })
  return {
    system_id: system,
    section_id: section,
    subsection_id: subsection,
    assignee_id: assignee,
  }
}
