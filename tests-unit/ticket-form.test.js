import assert from 'node:assert/strict'
import { test } from 'node:test'
import { URLSearchParams } from 'node:url'
import { buildTicketFilters, countExtraFilters } from '../src/features/tickets/ticket-filters.js'
import { initialRoute, routePayload, updateRoute } from '../src/features/tickets/route-options.js'
import { findInvalidFile } from '../src/utils/files.js'

const route = Object.freeze({
  system_id: 'portal',
  section_id: 'accounts',
  subsection_id: 'login',
  assignee_id: 'supporter',
})

test('changing a ticket destination clears only the dependent choices', () => {
  assert.deepEqual(updateRoute(route, 'system_id', 'library'), {
    ...initialRoute,
    system_id: 'library',
  })
  assert.deepEqual(updateRoute(route, 'section_id', 'access'), {
    ...initialRoute,
    system_id: 'portal',
    section_id: 'access',
  })
  assert.deepEqual(updateRoute(route, 'subsection_id', 'password'), {
    ...route,
    subsection_id: 'password',
    assignee_id: '',
  })
  assert.deepEqual(updateRoute(route, 'assignee_id', 'other'), { ...route, assignee_id: 'other' })
})

test('team routing omits empty optional fields and keeps explicit assignments', () => {
  const team = updateRoute(route, 'subsection_id', '')
  assert.deepEqual(routePayload(team), { system_id: 'portal', section_id: 'accounts' })
  assert.deepEqual(routePayload(route), route)
})

test('attachments accept uppercase extensions and the exact size limit for each type', () => {
  const limits = { '.pdf': 100, '.png': 200 }
  const files = [
    { name: 'form.PDF', size: 100 },
    { name: 'photo.png', size: 200 },
  ]
  assert.equal(findInvalidFile(files, limits), null)
  for (const invalid of [
    { name: 'large.pdf', size: 101 },
    { name: 'empty.png', size: 0 },
    { name: 'unlisted.pdf.txt', size: 1 },
  ]) {
    assert.equal(findInvalidFile([...files, invalid], limits), invalid)
  }
})

test('search preserves unloaded destination filters and resets pagination', () => {
  const previous = new URLSearchParams('scope=team&page=4&system_id=portal&section_id=access')
  const fields = new globalThis.FormData()
  fields.set('q', '  login  ')
  fields.set('priority', 'HIGH')
  fields.set('status', '')

  const filters = buildTicketFilters('team', fields, previous)
  assert.deepEqual(Object.fromEntries(filters), {
    scope: 'team',
    q: 'login',
    priority: 'HIGH',
    system_id: 'portal',
    section_id: 'access',
  })
  assert.equal(countExtraFilters(filters), 2)
  assert.equal(previous.get('page'), '4')
})

test('clearing a visible filter removes its previous value', () => {
  const previous = new URLSearchParams('team_id=old&assignee_id=person')
  const fields = new globalThis.FormData()
  fields.set('team_id', 'new')
  fields.set('assignee_id', '')
  const filters = buildTicketFilters('queue', fields, previous)
  assert.equal(filters.get('team_id'), 'new')
  assert.equal(filters.has('assignee_id'), false)
  assert.equal(countExtraFilters(filters), 1)
})
