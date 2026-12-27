# جریان اجرای قابلیت‌ها

در تمام خواندن‌ها `useApiQuery` ابتدا حالت loading را به UI می‌دهد، درخواست قبلی را در تعویض کلید یا unmount لغو می‌کند و `data` یا `error` و امکان retry می‌دهد. در عملیات نوشتن، صفحه/کامپوننت busy، پیام خطا و نتیجه را نگه می‌دارد. مسیر دقیق، HTTP method، request و response در [مرجع API](api-reference.md) آمده است.

| قابلیت / اقدام کاربر | مسیر و مسئول | تابع و component / hook | دادهٔ ارسالی و دریافتی | تغییر UI و خطا |
|---|---|---|---|---|
| Login؛ ارسال شناسه و رمز | `/login`، `LoginPage` | `signIn` در `auth.api.js`، `useSession` | login_type و شناسهٔ نقش و password؛ access/user/csrf و cookie | اعتبارسنجی/خطای ورود در فرم؛ نشست منتشر می‌شود و route مجاز بازیابی می‌شود. |
| Session initialization؛ باز کردن یا reload | `App`، `RequireSession` | `startSession → refreshSession → getCsrfToken` | cookie refresh و CSRF؛ access/user یا 401 | authenticated، guest یا unavailable؛ guard loading و retry یا redirect را نمایش می‌دهد. |
| Token refresh؛ انقضای access | همهٔ درخواست‌های محافظت‌شده | `sessionRequest → withAccess → refreshSession` | Bearer قبلی، refresh cookie و CSRF؛ access جدید یا invalid_refresh | درخواست فقط در token_expired یک بار تکرار می‌شود. قفل cookie و generation از استفادهٔ نشست متفاوت جلوگیری می‌کنند. |
| Logout | `WorkspaceLayout` | `signOut` | cookie + CSRF؛ 204 | session پاک و redirect به login؛ خطای شبکه کنار پنل. |
| FAQ loading؛ باز کردن صفحهٔ اصلی | `HomePage`، `FeaturedFaq` | `getFeaturedFaqPosts` و `getFaqPosts` | page_size=3؛ فهرست صفحه‌دار | جای خالی با آخرین سؤال‌های غیرتکراری پر می‌شود؛ retry و empty. |
| FAQ search؛ جستجو/دسته/صفحه | `FaqArchivePage` و `FaqFilters` | `openResults`، `getFaqPosts`، `getFaqCategories` | q,category,page,page_size؛ پست و دسته | URL عوض می‌شود و Pagination و نتایج تازه می‌شوند؛ خطا از `FaqFeedback`. |
| FAQ details؛ باز کردن سؤال/مشارکت | `FaqDetailPage`, `AnswerCard`, `AnswerForm`, `VoteButton` | `getFaqPost`, `getFaqAnswers`, `getMyFaqAnswers`, `postFaqAnswer`, `changeFaqVote` | slug، page، body/attachments، رأی؛ پاسخ‌ها و نتیجهٔ رأی | viewer و revision از دادهٔ کاربر دیگر جلوگیری می‌کنند. پاسخ دانشجو در انتظار تأیید و پاسخ پشتیبان منتشر می‌شود. رأی پس از موفقیت محلی و بازخوانی می‌شود؛ خطا در همان بخش. |
| Ticket creation؛ فرم یک‌صفحه‌ای ثبت | `TicketNewPage` / `TicketNewForm` | `changeField`, `validateForm`, `advance`, `useRouteOptions`, `RouteField`, `TicketFiles`, `createTicket` | system/section/subsection/assignee، subject، body، priority، فایل؛ TicketDetail | گزینه‌های وابسته هنگام تغییر والد پاک می‌شوند؛ فرم تا review اعتبارسنجی می‌شود. موفقیت به جزئیات می‌رود؛ خطای ارسال متن و فایل را حفظ می‌کند. |
| Ticket listing؛ صندوق، فیلتر و صفحه | `TicketListPage`, `TicketFilters` | `selectScope`, `applyFilters`, `getTickets`, `getTicketFilterOptions` | scope و فیلترهای URL؛ فهرست و گزینه‌های قابل مشاهده | صفحهٔ جدید از URL خوانده و فهرست با badge و Pagination نمایش داده می‌شود؛ حالت empty و retry. |
| Ticket details؛ انتخاب تیکت | `TicketDetailPage` | `getTicketDetails`, `TicketActions`, `TicketConversation`, `TicketHistory`, `TicketFeedbackPanel` | id؛ TicketDetail + فهرست پیام، رخداد و بازخورد | `allowed_actions` تعیین‌کنندهٔ کنترل‌هاست؛ API مستقلاً مجوز را کنترل می‌کند. `update` revision را زیاد می‌کند؛ 404 یعنی محدودیت/نتیجه پیدا نشد. |
| Ticket messaging؛ ارسال پیام | `TicketConversation` | `send`, `sendTicketMessage`, `useMessageReads`, `ReplyPicker` | body و attachment؛ Message؛ message_ids برای رسید | پس از موفقیت متن/فایل پاک، صفحهٔ آخر و revision تازه می‌شوند. observer خواندن پیام‌های دیگران را گروهی ثبت می‌کند. خطا کنار فرم. |
| Ticket assignment؛ تخصیص فرد یا گروه | `TicketActions` و `AssignForm` | `getTicketAssignees`, `run(assignTicket,...)` | assignee_id یا null؛ TicketDetail | کنترل تخصیص فقط با ASSIGN؛ refresh جزئیات و toast؛ خطای دسترسی/اعتبارسنجی. |
| Ticket transfer؛ تعیین مقصد جدید | `TicketActions` و `TransferForm` | `useRouteOptions`, `transferTicket` | route و reason؛ 204 | هدایت به فهرست چون ممکن است دسترسی پایان یابد. خطا همان فرم. |
| Ticket status changes؛ وضعیت/بستن/اولویت | `TicketActions` | `changeTicketStatus`, `changeTicketPriority`, `run` | status یا priority؛ TicketDetail یا 204 | وضعیت انتخابی از `status_options` و `allowed_actions`؛ تأیید بستن؛ toast و revision. خطای گذار مجاز همان بخش. |
| بازخورد؛ امتیاز یک‌باره پس از بستن | `TicketFeedbackPanel`, `RatingForm` | `getTicketFeedback`, `saveTicketFeedback` | rating,comment,tags؛ Feedback | پس از ثبت فقط نمایش بازخورد؛ خطای اعتبارسنجی و وضعیت. |
| File upload/download | `TicketNewForm`, `TicketConversation`, `TicketFiles`, `AnswerForm`, `AttachmentUploader`, `AttachmentPreview` | `getTicketUploadOptions`, `getFaqUploadOptions`, `attachmentBody`, `uploadRequest`, `downloadTicketAttachment` | فایل و محدودیت‌ها، multipart با attachments تکراری؛ پیام/پاسخ یا stream | progress از XHR، اعتبارسنجی اولیه و کنترل نوع/محتوا سمت سرور. فایل تیکت با Bearer و Blob؛ فایل FAQ منتشرشده با URL سرور. خطا و state فایل حفظ می‌شوند. |
| Notifications؛ فیلتر و خواندن | `NotificationsPage`, `TicketDetailPage`, `WorkspaceLayout` | `getNotifications`, `acknowledgeTicketOpen`, `getUnreadNotificationCount` | unread,page یا id؛ فهرست/اعلان/شمارنده | `revision` و event `ticket-notifications-read` شمارنده را تازه می‌کنند. polling هر ۳۰ ثانیه و cleanup در خروج. |
| Saved replies؛ مدیریت و درج | `SavedRepliesPage`, `ReplyPicker` | `getSavedReplies`, `createSavedReply`, `updateSavedReply`, `deleteSavedReply` | q,category,ticket_id، title/category/body؛ فهرست یا Reply یا 204 | فیلتر، تأیید حذف، feedback و revision؛ درج پاسخ در متن قبل از ارسال مستقل است. |
| Admin analytics؛ ورود خصوصی مدیر/تغییر بازه | `AdminPage`, `RequireAdministrator`, `AnalyticsDashboard` | `checkAdminAccess`, `getAnalyticsOverview`, `getAnalyticsReviews` | cookie مدیر، Bearer، date_from/date_to/page؛ خلاصه و نقد | native entry در Django، بررسی proxy و guard؛ کارت‌ها و نمودارها، فیلتر بازه، retry؛ دسترسی غیرمدیر رد می‌شود. |
| Admin audit؛ گزارش عملیات | `AuditPage` | `getAuditEvents` | page؛ فهرست رخداد | جدول/page و retry؛ فقط مدیر دارای مجوز. |
| تغییر رمز | `PasswordPage` | `changePassword` | current_password,new_password + CSRF/Bearer؛ 204 | اعتبارسنجی/خطا در فرم؛ نشست پاک و ورود دوباره. |

## ترتیب وابستگی مهم

```text
Page → API function → sessionRequest → apiRequest → Django view → serializer / workflow
  ↑                       ↓
  └── useApiQuery ── data / error / retry
```

در Backend، Django `accounts` احراز هویت، `directory` مسیر و تیم، `tickets` گردش کار و پیوست، `faq` انتشار و رأی، `notifications` اعلان، `reporting` آمار و `audit` ثبت عملیات را مدیریت می‌کنند. مجوز و قواعد تجاری همیشه از منطق سرور اعمال می‌شوند.
