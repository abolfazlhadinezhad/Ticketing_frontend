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
  const keys = Object.keys(initialRoute)
  const updatedRoute = {}
  const changedIndex = keys.indexOf(key)
  // Changing a parent invalidates every dependent route selection.
  for (const [index, field] of keys.entries()) {
    if (field === key) updatedRoute[field] = value
    else if (index > changedIndex) updatedRoute[field] = ''
    else updatedRoute[field] = route[field]
  }
  return updatedRoute
}

export function useRouteOptions(route) {
  const system = useApiQuery(getSystems)
  const section = useApiQuery(getSections, route.system_id, { enabled: Boolean(route.system_id) })
  const subsection = useApiQuery(getSubsections, route.section_id, {
    enabled: Boolean(route.section_id),
  })
  const selection = new URLSearchParams(
    Object.entries(route).filter(([key, value]) => value && key !== 'assignee_id'),
  )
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

export function routePayload(route) {
  return Object.fromEntries(Object.entries(route).filter(([, value]) => value))
}
