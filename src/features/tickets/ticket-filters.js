export const optionLabels = {
  system_id: 'سامانه',
  section_id: 'بخش',
  subsection_id: 'زیربخش',
  team_id: 'تیم پشتیبانی',
  assignee_id: 'مسئول فردی',
}

export function countExtraFilters(params) {
  const basic = ['scope', 'page', 'q', 'status', 'priority']
  let count = 0
  for (const key of params.keys()) {
    if (!basic.includes(key)) count++
  }
  return count
}

export function buildTicketFilters(scope, fields, previous) {
  const filters = new URLSearchParams({ scope })
  for (const [key, value] of fields) {
    const text = value.trim()
    if (text) filters.set(key, text)
  }

  // اگر گزینه‌ها هنوز بارگذاری نشده‌اند، مقدار قبلی را حفظ می‌کنیم.
  // گزینهٔ خالی یعنی کاربر خودش فیلتر را پاک کرده است.
  for (const key of Object.keys(optionLabels)) {
    if (!fields.has(key) && previous.has(key)) filters.set(key, previous.get(key))
  }
  return filters
}
