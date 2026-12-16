export function authErrorMessage(error) {
  switch (error.code) {
    case 'network_error':
      return 'ارتباط با سامانه برقرار نشد. دوباره تلاش کنید.'
    case 'invalid_credentials':
      return 'شناسه یا رمز عبور درست نیست. نوع حساب را هم بررسی کنید.'
    case 'rate_limited':
      return 'تعداد تلاش‌ها زیاد است. چند دقیقهٔ دیگر دوباره تلاش کنید.'
    case 'csrf_failed':
      return 'اعتبار فرم به پایان رسیده است. صفحه را تازه کنید و دوباره تلاش کنید.'
    case 'token_expired':
    case 'invalid_token':
    case 'not_authenticated':
      return 'نشست شما پایان یافته است. دوباره وارد شوید.'
    default:
      return 'انجام درخواست ممکن نشد. دوباره تلاش کنید.'
  }
}
