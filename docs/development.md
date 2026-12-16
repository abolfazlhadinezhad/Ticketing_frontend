# توسعهٔ رابط

فرانت‌اند از JavaScript، Vite، React Router و Tailwind استفاده می‌کند. مسیرهای عمومی و کاربری از یک Router و لایهٔ نشست مشترک استفاده می‌کنند. Yekan Bakh محلی است و فایل‌های فونت در build بارگیری می‌شوند.

```powershell
npm ci
$env:TICKETING_API_TARGET='http://127.0.0.1:8080'
npm run dev
npm run lint
npm run build
npm run test:unit
```

برای تست مرورگر، پروژهٔ Compose و دادهٔ آزمایشی کامل را در مخزن بک‌اند آماده کنید. `TICKETING_TEST_URL` باید به origin محیط توسعه یا تست اشاره کند. رمز حساب نمونه، تنظیمات ورود خصوصی مدیر و در صورت نیاز `TICKETING_BROWSER_CHANNEL` را به فرایند تست بدهید. مقدارهای خصوصی را داخل فایل تست یا مخزن ثبت نکنید.

```sh
npx playwright install chromium
npm run test:e2e -- --workers=1
```

سناریوها فرم مرحله‌ای تیکت، انتقال، پیوست، یادداشت داخلی، پاسخ آماده، رسید مشاهده، بازگشایی، بازخورد، اعلان و داشبورد را از طریق API واقعی بررسی می‌کنند. تست‌های مرورگر برای حساب‌ها و دادهٔ طراحی‌شدهٔ توسعه هستند.
