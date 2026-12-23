export const statuses = {
  OPEN: 'باز',
  IN_PROGRESS: 'در حال بررسی',
  WAITING_FOR_STUDENT: 'منتظر پاسخ دانشجو',
  RESOLVED: 'حل‌شده',
  CLOSED: 'بسته‌شده',
}

export const priorities = { LOW: 'کم', NORMAL: 'عادی', HIGH: 'زیاد', URGENT: 'فوری' }
export function ticketError(error) {
  const messages = {
    invalid_route: 'سامانه، بخش و زیربخش انتخاب‌شده را بررسی کنید.',
    invalid_assignee: 'پشتیبان انتخاب‌شده برای این مسیر در دسترس نیست.',
    route_unavailable: 'تیم پشتیبانی فعالی برای این مسیر تعیین نشده است.',
    invalid_transition: 'تغییر به این وضعیت مجاز نیست.',
    feedback_already_submitted: 'بازخورد این تیکت قبلاً ثبت شده است.',
    feedback_requires_closed: 'برای ثبت بازخورد ابتدا تیکت را ببندید.',
    validation_error: 'مقادیر فرم یا فایل‌های ضمیمه را بررسی کنید.',
  }
  if (messages[error.code]) return messages[error.code]
  if (error.status === 404) return 'تیکت در دسترس نیست یا دسترسی شما تغییر کرده است.'
  if (error.status === 403) return 'حساب شما مجوز انجام این کار را ندارد.'
  if (error.status === 413) return 'حجم فایل‌های انتخاب‌شده بیش از حد مجاز است.'
  return 'ارتباط با سامانه برقرار نشد. دوباره تلاش کنید.'
}
