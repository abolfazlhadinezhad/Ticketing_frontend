export const publicLoginRoles = [
  {
    value: 'STUDENT',
    label: 'دانشجو',
    field: 'student_id',
    identifier: 'شماره دانشجویی',
    hint: 'شماره دانشجویی ۱۰ رقمی خود را وارد کنید.',
  },
  {
    value: 'SUPPORTER',
    label: 'پشتیبان',
    field: 'supporter_code',
    identifier: 'شناسه پشتیبان',
    hint: 'شناسهٔ ثبت‌شده برای حساب پشتیبانی را وارد کنید.',
  },
]

export const roleOptions = [
  ...publicLoginRoles,
  {
    value: 'ADMIN',
    label: 'مدیر سامانه',
    field: 'username',
    identifier: 'نام کاربری',
    hint: 'نام کاربری حساب مدیریت را وارد کنید.',
  },
]

export function normalizeIdentifier(value) {
  const digits = '۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩'
  return value
    .normalize('NFKC')
    .trim()
    .replace(/[۰-۹٠-٩]/g, (digit) => String(digits.indexOf(digit) % 10))
}
