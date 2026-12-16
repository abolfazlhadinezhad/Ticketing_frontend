import { apiRequest } from '../../services/api-client.js'
import { sessionRequest } from '../../services/auth-session.js'

export function faqPath(slug) {
  return '/faq/' + encodeURIComponent(slug)
}

export function faqRequest(path, { signedIn = false, ...options } = {}) {
  const request = signedIn ? sessionRequest : apiRequest
  return request('faq/' + path, options)
}

export async function changeFaqVote(id, { signedIn, voted }) {
  const options = { signedIn, method: voted ? 'DELETE' : 'PUT' }
  if (!signedIn) {
    const { csrf_token } = await apiRequest('auth/csrf/')
    options.csrf = csrf_token
  }
  return faqRequest('answers/' + id + '/vote/', options)
}

export function faqError(error) {
  if (error?.status === 404) return 'محتوای موردنظر پیدا نشد یا دیگر در دسترس نیست.'
  if (error?.status === 401) return 'برای ادامه دوباره وارد سامانه شوید.'
  if (error?.code === 'self_vote') return 'امکان رأی‌دادن به پاسخ خودتان وجود ندارد.'
  if (error?.status === 403) return 'حساب شما مجوز انجام این کار را ندارد.'
  if (error?.status === 413) return 'حجم فایل‌های ارسالی بیش از حد مجاز است.'
  const uploadErrors = {
    invalid_extension: 'پسوند یکی از فایل‌ها مجاز نیست.',
    invalid_content: 'محتوای یکی از فایل‌ها با فرمت مجاز سازگار نیست.',
    invalid_size: 'حجم یکی از فایل‌ها نامعتبر است.',
    too_many_files: 'تعداد فایل‌ها بیش از حد مجاز است.',
    empty: 'فایل خالی قابل ارسال نیست.',
  }
  const uploadCode = error?.fields?.attachments?.[0]?.code
  if (uploadCode) return uploadErrors[uploadCode] || 'فایل‌های پیوست را بررسی کنید.'
  if (error?.code === 'invalid_page') return 'این شمارهٔ صفحه وجود ندارد.'
  return 'ارتباط با سامانه برقرار نشد. دوباره تلاش کنید.'
}
