# Ticketing Frontend

پایهٔ فرانت‌اند سامانهٔ تیکتینگ با JavaScript، React، Vite و Tailwind CSS. رابط به‌صورت پیش‌فرض فارسی و راست‌چین است و از فونت محلی Yekan Bakh FaNum استفاده می‌کند.

## اجرای محلی

پیش‌نیاز Node.js نسخهٔ ۲۰٫۱۹ به بالا در سری ۲۰، نسخهٔ ۲۲٫۱۳ به بالا در سری ۲۲، یا نسخهٔ ۲۴ به بالا است.

```sh
npm ci
npm run dev
```

برای بررسی کد از `npm run lint` و برای ساخت خروجی انتشار از `npm run build` استفاده کنید. دستور `npm run preview` خروجی ساخته‌شده را به‌صورت محلی نمایش می‌دهد.

## نصب مهارت‌های پروژه

برای نصب نسخه‌های ثبت‌شدهٔ مهارت‌های پروژه در `.agents/skills/`، دستور زیر را از ریشهٔ مخزن اجرا کنید. فهرست مهارت‌ها و کاربرد هر کدام در [AGENTS.md](AGENTS.md) آمده است.

```sh
npx --yes skills install --agent codex --frozen-lockfile
```
