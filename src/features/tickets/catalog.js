import { useTicketQuery } from './data.js'

export const initialRoute = { system_id: '', section_id: '', subsection_id: '', assignee_id: '' }
export const routeLabels = {
  system_id: 'سامانه', section_id: 'بخش', subsection_id: 'زیربخش', assignee_id: 'پشتیبان',
}

export function updateRoute(route, key, value) {
  const keys = Object.keys(initialRoute)
  return Object.fromEntries(keys.map((field, index) => [
    field, field === key ? value : index > keys.indexOf(key) ? '' : route[field],
  ]))
}

export function useRouteOptions(route) {
  const system = useTicketQuery('catalog/systems/?page_size=100', { all: true })
  const section = useTicketQuery(route.system_id && 'catalog/sections/?page_size=100&system_id=' + route.system_id, { all: true })
  const subsection = useTicketQuery(route.section_id && 'catalog/subsections/?page_size=100&section_id=' + route.section_id, { all: true })
  const selection = new URLSearchParams(Object.entries(route).filter(([key, value]) => value && key !== 'assignee_id'))
  const assignee = useTicketQuery(route.section_id && 'catalog/assignees/?page_size=100&' + selection, { all: true })
  return { system_id: system, section_id: section, subsection_id: subsection, assignee_id: assignee }
}

export function routePayload(route) {
  return Object.fromEntries(Object.entries(route).filter(([, value]) => value))
}
