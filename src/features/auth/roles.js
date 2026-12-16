export const roleOptions = [
  { value: 'STUDENT', label: 'دانشجو', identifier: 'شماره دانشجویی', hint: 'شماره دانشجویی ۱۰ رقمی خود را وارد کنید.' },
  { value: 'PROFESSOR', label: 'استاد', identifier: 'کد استادی', hint: 'کد ثبت‌شده در دانشگاه را وارد کنید.' },
  { value: 'SUPPORTER', label: 'پشتیبان', identifier: 'نام کاربری', hint: 'نام کاربری حساب پشتیبانی را وارد کنید.' },
  { value: 'ADMIN', label: 'مدیر', identifier: 'نام کاربری', hint: 'نام کاربری حساب مدیریت را وارد کنید.' },
]

export function normalizeIdentifier(value) {
  const digits = '۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩'
  return value.normalize('NFKC').trim().replace(/[۰-۹٠-٩]/g, (digit) => String(digits.indexOf(digit) % 10))
}
