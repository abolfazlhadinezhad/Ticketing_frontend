# Ticketing Frontend

فرانت‌اند سامانهٔ تیکتینگ با JavaScript، React، Vite و Tailwind CSS. رابط فارسی و راست‌چین و با فونت محلی Yekan Bakh FaNum است. صفحهٔ ورود عمومی به دانشجو و پشتیبان اختصاص دارد. مدیر پس از احراز هویت در فرم اختصاصی سمت سرور به پنل React منتقل می‌شود.

صفحهٔ اصلی، آرشیو `/faq`، جست‌وجوی `/search` و جزئیات `/faq/:slug` از پایگاه دانش بک‌اند استفاده می‌کنند. برای نمایش سه راهنمای منتخب و اجرای تست‌های مرورگر، در مخزن بک‌اند دستور `docker compose exec backend python manage.py seed_faq` را اجرا کنید. ثبت پاسخ و رأی با حساب آزمایشی هم قابل بررسی است. [معماری و مسیریابی](docs/frontend-architecture.md) · [اتصال به API](docs/api-integration.md)

پنل تیکت در `/app/tickets` قرار دارد. برای تست جریان ثبت، پیگیری، مکالمه و انتقال روی دادهٔ توسعه، بعد از ایجاد حساب‌های آزمایشی در بک‌اند دستور `docker compose exec backend python manage.py seed_ticket_catalog` را اجرا کنید.

برای اجرای نسخهٔ کاملِ آزمایشی، `docker compose exec backend python manage.py seed_demo_data` حساب و جریان نمونه را در بک‌اند آماده می‌کند. اعلان‌ها در `/app/notifications`، پاسخ‌های آمادهٔ پشتیبان در `/app/saved-replies` و آمار مدیر در داشبورد موجود قرار دارند. [توسعه و آزمون](docs/development.md)

## اجرای محلی

پیش‌نیاز Node.js نسخهٔ ۲۰٫۱۹ به بالا در سری ۲۰، نسخهٔ ۲۲٫۱۳ به بالا در سری ۲۲، یا نسخهٔ ۲۴ به بالا است.

```sh
npm ci
npm run dev
```

برای بررسی کد از `npm run lint` و برای ساخت خروجی انتشار از `npm run build` استفاده کنید. دستور `npm run preview` خروجی ساخته‌شده را به‌صورت محلی نمایش می‌دهد.

Vite مسیرهای `/api/`، `/admin/` و `/static/` را به Django روی `http://127.0.0.1:8000` می‌فرستد. برای اتصال به آدرس دیگری، قبل از اجرای Vite متغیر `TICKETING_API_TARGET` را تنظیم کنید. اگر کل پشته با Compose روی پورت ۸۰۸۰ اجراست، می‌توانید همین origin را به‌عنوان مقصد Vite بدهید.

```powershell
$env:TICKETING_API_TARGET = 'http://127.0.0.1:8080'
npm run dev
```

## اجرای یکپارچه و تست

راهنمای اصلی Compose و ایجاد حساب‌های نمونه در `README.md` مخزن مجاور `../Ticketing-Backend` است. Compose، Vite build را پشت Nginx و کنار API واقعی ارائه می‌کند.

```powershell
npm run test:unit
npx playwright install chromium
npm run test:e2e
```

تست مرورگر صفحهٔ عمومی و بررسی دو گزینهٔ ورود بدون seed اجرا می‌شوند. برای تست جریان ورود، ابتدا حساب‌های آزمایشی را در بک‌اند seed کنید و رمز دانشجو و پشتیبان نمونه را با متغیر `TICKETING_DEMO_PASSWORD` به Playwright بدهید. تست اختصاصی مدیر ورودی خصوصی `TICKETING_E2E_ADMIN_ENTRY` و رمز `TICKETING_E2E_ADMIN_PASSWORD` را فقط از محیط فرآیند تست می‌خواند. قالب مسیر و راهنمای چرخش آن در `docs/authentication.md` در مخزن بک‌اند است. متغیر `TICKETING_TEST_URL` امکان اجرای تست مستقیماً روی Compose را فراهم می‌کند. برای استفاده از Chrome موجود نیز می‌توان `TICKETING_BROWSER_CHANNEL=chrome` را تنظیم کرد.

## نصب مهارت‌های پروژه

برای نصب نسخه‌های ثبت‌شدهٔ مهارت‌های پروژه در `.agents/skills/`، دستور زیر را از ریشهٔ مخزن اجرا کنید. فهرست مهارت‌ها و کاربرد هر کدام در [AGENTS.md](AGENTS.md) آمده است.

```sh
npx --yes skills install --agent codex --frozen-lockfile
```
