import { useEffect, useState } from 'react'
import { sessionRequest } from '../../services/auth-session.js'

export const statuses = {
  OPEN: 'باز', IN_PROGRESS: 'در حال بررسی', WAITING_FOR_STUDENT: 'منتظر پاسخ دانشجو',
  RESOLVED: 'حل‌شده', CLOSED: 'بسته‌شده',
}

export const priorities = { LOW: 'کم', NORMAL: 'عادی', HIGH: 'زیاد', URGENT: 'فوری' }
export const fieldClass = 'min-h-11 w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink'
export const cardClass = 'rounded-2xl border border-line bg-surface p-5 sm:p-6'
export const dateFormat = new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short' })
const waiting = { data: null, error: null }

export function ticketError(error) {
  const messages = {
    invalid_route: 'سامانه، بخش و زیربخش انتخاب‌شده را بررسی کنید.',
    invalid_assignee: 'پشتیبان انتخاب‌شده برای این مسیر در دسترس نیست.',
    route_unavailable: 'تیم پشتیبانی فعالی برای این مسیر تعیین نشده است.',
    invalid_transition: 'تغییر به این وضعیت مجاز نیست.',
    feedback_requires_closed: 'برای ثبت بازخورد ابتدا تیکت را ببندید.',
    reopen_unavailable: 'این تیکت دوباره قابل بازگشایی نیست.',
    validation_error: 'مقادیر فرم یا فایل‌های ضمیمه را بررسی کنید.',
  }
  if (messages[error.code]) return messages[error.code]
  if (error.status === 404) return 'تیکت در دسترس نیست یا دسترسی شما تغییر کرده است.'
  if (error.status === 403) return 'حساب شما مجوز انجام این کار را ندارد.'
  if (error.status === 413) return 'حجم فایل‌های انتخاب‌شده بیش از حد مجاز است.'
  return 'ارتباط با سامانه برقرار نشد. دوباره تلاش کنید.'
}

async function load(path, signal, all) {
  const first = await sessionRequest(path, { signal })
  if (!all) return first
  const result = [...first.results]
  let next = first.next
  while (next?.startsWith('/api/v1/')) {
    const page = await sessionRequest(next.slice('/api/v1/'.length), { signal })
    result.push(...page.results)
    next = page.next
  }
  return result
}

export function useTicketQuery(path, { revision = 0, all = false } = {}) {
  const [result, setResult] = useState(null)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (!path) return
    const controller = new AbortController()
    load(path, controller.signal, all).then(
      (data) => { if (!controller.signal.aborted) setResult({ path, data, error: null }) },
      (error) => { if (!controller.signal.aborted) setResult({ path, error, data: null }) },
    )
    return () => controller.abort()
  }, [path, revision, all, attempt])

  return { ...(result?.path === path ? result : waiting), retry: () => setAttempt((value) => value + 1) }
}

export function writeTicket(path, data, files = [], onUploadProgress) {
  let body = data
  if (files.length) {
    body = new FormData()
    Object.entries(data).forEach(([key, value]) => { if (value) body.append(key, value) })
    files.forEach((file) => body.append('attachments', file))
  }
  return sessionRequest(path, { method: 'POST', body, onUploadProgress })
}
