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

سناریوها فرم یک‌صفحه‌ای تیکت، انتقال، پیوست، پاسخ آماده، رسید مشاهده، قطعی بودن بستن، بازخورد یک‌باره، خواندن خودکار اعلان و داشبورد را از طریق API واقعی بررسی می‌کنند. تست‌های مرورگر برای حساب‌ها و دادهٔ طراحی‌شدهٔ توسعه هستند.

## CI و اجرای تست کامل

Workflow فرانت‌اند دو مخزن را در کنار هم checkout می‌کند، با `npm ci` وابستگی‌های پین‌شده را نصب می‌کند، lint و build و دو تست واحد را اجرا می‌کند و PostgreSQL، Django و Nginx را به کمک Compose بالا می‌آورد. رمزهای تصادفی دادهٔ ساختگی و مسیر مدیر فقط در محیط همان job تولید می‌شوند. Playwright هر ۱۷ سناریو را با یک worker اجرا و محیط آزمایشی را پاک می‌کند.

برای اجرای محلی با Chrome نصب‌شده می‌توان `TICKETING_BROWSER_CHANNEL=chrome` را تنظیم کرد. برای تست کامل مدیر، `TICKETING_E2E_ADMIN_ENTRY` و `TICKETING_E2E_ADMIN_PASSWORD` لازم‌اند. برای تمام حساب‌های seed مقدار `TICKETING_DEMO_PASSWORD` را مطابق رمز زمان seed مشخص کنید. [گزارش آزمون اسپرینت سوم](https://github.com/abolfazlhadinezhad/Ticketing_Backend/blob/main/docs/testing.md)

## قالب‌بندی سورس

برای بررسی یکدستی سورس JavaScript و JSX دستور `npm run format:check` و برای اعمال قالب‌بندی دستور `npm run format` را اجرا کنید. ESLint با `npm run lint` منطق و قواعد Hook را بررسی می‌کند. [راهنمای کدنویسی](coding-guidelines.md).
