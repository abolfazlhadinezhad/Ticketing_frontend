# مرجع API فرانت‌اند

پیشوند همهٔ مسیرهای REST در جداول `/api/v1` است. نام فایل‌ها نسبت به `src/api/` و نام مصرف‌کنندگان نسبت به `src/` هستند. قرارداد اجرایی در `Ticketing-Backend/docs/api-contract.md`، viewها، serializerها و `/api/v1/schema/` تعریف شده است.

## قواعد مشترک

- `P<T>` یعنی `{count, next, previous, results: T[]}`؛ پارامترهای `page` (از ۱) و `page_size` (پیش‌فرض ۲۰ و حداکثر ۱۰۰) در فهرست‌ها. `204` بدون بدنه است. `A` یعنی Bearer معتبر، `Public` یعنی عمومی، `O` یعنی Bearer اختیاری، `M` یعنی مدیر فعال staff؛ مجوز مشاهده/عملیات تیکت در سرور مستقل از نقش بررسی می‌شود.
- خطاهای مشترک API با `{code, detail, fields}` بازمی‌گردند. `400` اعتبارسنجی (و صفحهٔ نامعتبر FAQ)؛ `401` نبود یا انقضای JWT و refresh؛ `403` مجوز/CSRF؛ `404` منبع غایب، صفحهٔ نامعتبر در صفحه‌بندی استاندارد یا خارج از محدوده؛ `409` تعارض وضعیت؛ `413/415` حجم/نوع ارسال؛ `429` محدودیت با Retry-After؛ `500` خطای داخلی. جدول خطاهای مرتبط هر عملیات را جداگانه نشان می‌دهد.
- علامت `—` در ستون تابع یا مصرف‌کننده یعنی React برای آن endpoint درخواست مستقیم تعریف نکرده است. مسیرهای فایل عمومی از URL تولیدی سرور در HTML مصرف می‌شوند. نام‌های کلاس‌ها و Hookها در ستون مصرف‌کننده آمده‌اند؛ صفحات میزبان کامپوننت‌ها در [feature-flows.md](feature-flows.md) مشخص‌اند.

## Authentication (`auth.api.js`)

| Method | Endpoint | Function | مصرف‌کننده | Query / Body | پاسخ | دسترسی | خطاهای مرتبط / هدف |
|---|---|---|---|---|---|---|---|
| GET | `/auth/csrf/` | `getCsrfToken` | `postWithCsrf`، `changeFaqVote` | — | `{csrf_token}` | Public | bootstrap CSRF |
| POST | `/auth/login/` | `signIn` | `LoginPage` | `{login_type,student_id,password}` یا `{login_type,supporter_code,password}` | 200 `{access,expires_in,user,csrf_token}` + cookie | Public + CSRF | 400,401,403,429؛ ورود |
| POST | `/auth/refresh/` | `refreshSession` | `startSession` در App/RouteGuards/LoginPage؛ `sessionRequest` | cookie + CSRF | `{access,expires_in,user}` + cookie جدید | refresh | 401,403؛ بازیابی و چرخش توکن |
| POST | `/auth/logout/` | `signOut` | `WorkspaceLayout` | cookie + CSRF | 204 | cookie در صورت وجود | 403؛ خروج |
| GET | `/auth/me/` | — | — | — | `UserSelf` | A | 401؛ کاربر جاری |
| GET | `/auth/admin-access/` | `checkAdminAccess` | `RequireAdministrator` | — | 204 | M + نشست مدیر | 401,403؛ بررسی ورود مدیریتی |
| POST | `/auth/password/change/` | `changePassword` | `PasswordPage` | `{current_password,new_password}` + CSRF | 204 | A | 400,401,403؛ تغییر رمز و ابطال نشست |

`UserSelf`: `id,display_name,first_name,last_name,role,capabilities` شامل `can_create_ticket,can_support_tickets,can_post_faq_answer,can_view_admin_dashboard`.

## کاتالوگ (`catalog.api.js`)

| Method | Endpoint | Function | مصرف‌کننده | Query / Body | پاسخ | دسترسی | خطاها / هدف |
|---|---|---|---|---|---|---|---|
| GET | `/catalog/systems/` | `getSystems` | `useRouteOptions` | pagination | P<{id,name,slug,description,icon}> | A | 400,401؛ سامانه فعال |
| GET | `/catalog/sections/` | `getSections` | `useRouteOptions` | `system_id`, pagination | P<{id,name,slug,description,system_id}> | A | 400,401؛ بخش‌های سامانه |
| GET | `/catalog/subsections/` | `getSubsections` | `useRouteOptions` | `section_id`, pagination | P<{id,name,slug,description,section_id}> | A | 400,401؛ زیربخش |
| GET | `/catalog/assignees/` | `getCatalogAssignees` | `useRouteOptions` | `system_id,section_id,subsection_id?`, pagination | P<Person> | A | 400,401؛ افراد واجد شرایط |

ماژول کاتالوگ همهٔ صفحات را با `getAllPages` و `page_size=100` می‌خواند. فرم ایجاد و انتقال از `useRouteOptions` استفاده می‌کنند. `Person={id,display_name}`.

## تیکت (`tickets.api.js`)

| Method | Endpoint | Function | مصرف‌کننده | Query / Body | پاسخ | دسترسی | خطاها / هدف |
|---|---|---|---|---|---|---|---|
| GET | `/tickets/` | `getTickets` | `TicketListPage` | `scope,status,closed,unread,awaiting_support,priority,system_id,section_id,subsection_id,team_id,assignee_id,date_from,date_to,q,ordering`, pagination | P<TicketSummary> | A + scope | 400,401,403؛ فهرست مجاز |
| POST | `/tickets/` | `createTicket` | `TicketNewPage` | `{system_id,section_id,subsection_id?,assignee_id?,subject,body,priority?}` و attachments تکراری در multipart | 201 TicketDetail | دانشجوی فعال | 400,403,413؛ ایجاد |
| GET | `/tickets/overview/` | `getTicketOverview` | `WorkspacePage` | — | شمارنده‌های overview | A | 401؛ خلاصه پنل |
| GET | `/tickets/filter-options/` | `getTicketFilterOptions` | `TicketListPage` | — | آرایهٔ `{id,name}` برای هر فیلتر مسیر، تیم و مسئول | A | 401؛ فیلترهای مجاز |
| GET | `/tickets/upload-options/` | `getTicketUploadOptions` | `TicketFiles` | — | `{max_files,limits}` (سقف بایت بر اساس پسوند) | A | 401؛ محدودیت فایل |
| GET | `/tickets/{id}/` | `getTicketDetails` | `TicketDetailPage` | id | TicketDetail | A + مشاهده | 401,404؛ جزئیات |
| GET | `/tickets/{id}/messages/` | `getTicketMessages` | `TicketConversation` | id, pagination | P<Message> | A + مشاهده | 400,401,404؛ مکالمه |
| POST | `/tickets/{id}/messages/` | `sendTicketMessage` | `TicketConversation` | `{body}`, `attachments` در multipart | 201 Message | A + REPLY | 400,403,404,409,413؛ ارسال |
| POST | `/tickets/{id}/messages/read/` | `markTicketMessagesRead` | `useMessageReads` | `{message_ids}` تا ۱۰۰ UUID | 204 | A + مشاهده | 400,401,404؛ رسید مشاهده |
| GET | `/tickets/{id}/history/` | `getTicketHistory` | `TicketHistory` | pagination | P<Event> | A + مشاهده | 400,401,404؛ تاریخچه |
| POST | `/tickets/{id}/status/` | `changeTicketStatus` | `TicketActions` | `{status}` | TicketDetail | A + CHANGE_STATUS یا CLOSE | 400,403,404,409؛ تغییر وضعیت |
| POST | `/tickets/{id}/priority/` | `changeTicketPriority` | `TicketActions` | `{priority}` | TicketDetail | A + CHANGE_PRIORITY | 400,403,404,409؛ اولویت |
| POST | `/tickets/{id}/assignment/` | `assignTicket` | `TicketActions` | `{assignee_id}` یا null | TicketDetail | مدیر مجاز | 400,403,404,409؛ تخصیص |
| GET | `/tickets/{id}/assignees/` | `getTicketAssignees` | `AssignForm` | pagination | P<Person> | مدیر مجاز | 403,404؛ انتخاب فرد |
| POST | `/tickets/{id}/transfer/` | `transferTicket` | `TicketActions` / `TransferForm` | `{system_id,section_id,subsection_id?,assignee_id?,reason}` | 204 | A + TRANSFER | 400,403,404,409؛ انتقال |
| GET | `/tickets/{id}/feedback/` | `getTicketFeedback` | `TicketFeedbackPanel` | id | Feedback[] | مالک/مدیر مجاز | 403,404؛ بازخورد چرخه‌ها |
| PUT | `/tickets/{id}/feedback/` | `saveTicketFeedback` | `RatingForm` | `{rating,comment,tags}` | 201 یا 200 Feedback | دانشجوی مالک، بسته | 400,403,404,409؛ ثبت یا ویرایش |
| POST | `/tickets/{id}/reopen/` | `reopenTicket` | `TicketActions` | — | 204 | دانشجوی مالک، بسته، تا دو بار | 403,404,409؛ چرخه جدید |
| GET | `/tickets/{id}/attachments/{attachment}/download/` | `downloadTicketAttachment` | `DownloadAttachment` | id, attachment | stream باینری | A + مشاهده/فایل همان تیکت | 401,404؛ دانلود |
| GET | `/tickets/saved-replies/` | `getSavedReplies` | `SavedRepliesPage`, `ReplyPicker` | `q,category,ticket_id`, pagination | P<Reply> | پشتیبان/مدیر مجاز | 400,403,404؛ فهرست |
| POST | `/tickets/saved-replies/` | `createSavedReply` | `SavedRepliesPage` | `{title,category,body,team?}` | 201 Reply | پشتیبان شخصی/مدیر تیمی | 400,403؛ ایجاد |
| GET | `/tickets/saved-replies/{id}/` | — | — | id | Reply | پشتیبان/مدیر مجاز | 403,404؛ جزئیات |
| PUT | `/tickets/saved-replies/{id}/` | — | — | `{title,category,body,team?}` | Reply | مالک پشتیبان/مدیر تیمی | 400,403,404؛ جایگزینی |
| PATCH | `/tickets/saved-replies/{id}/` | `updateSavedReply` | `SavedRepliesPage` | فیلدهای قابل ویرایش Reply | Reply | مالک پشتیبان/مدیر تیمی | 400,403,404؛ اصلاح |
| DELETE | `/tickets/saved-replies/{id}/` | `deleteSavedReply` | `SavedRepliesPage` | id | 204 | مالک پشتیبان/مدیر تیمی | 403,404؛ حذف |

پاسخ‌های تیکت از کلاس‌های `TicketSummary`, `TicketDetail`, `MessageOutput`, `EventOutput`, `FeedbackOutput`, `ReplySerializer` در بک‌اند استخراج شده‌اند.

- TicketSummary: `id,ticket_number,subject,priority,status,route,created_by,assigned_team,assignee,created_at,updated_at,closed_at`. route شامل system/section/subsection؛ شخص از نوع Person و تیم/مسیر `{id,name}`، nullable مطابق serializer.
- TicketDetail: Summary + `allowed_actions,status_options,created_by_me,handling_cycle`.
- Message: `id,author,author_kind,body,attachments,created_at,read_at`؛ Attachment: `id,original_name,content_type,size_bytes,download_url`.
- Event: `id,actor,kind,data,created_at`. Feedback: `cycle,rating,comment,tags,active,created_at,updated_at`.
- Reply: `id,title,category,body,team,team_name,is_personal,updated_at`.
- Overview: `total,open,closed,new,urgent,waiting`؛ Scope: `mine,queue,team,individual,all`.

## FAQ (`faq.api.js`)

| Method | Endpoint | Function | مصرف‌کننده | Query / Body | پاسخ | دسترسی | خطاها / هدف |
|---|---|---|---|---|---|---|---|
| GET | `/faq/categories/` | `getFaqCategories` | `FaqArchivePage` | — | `{slug,name}[]` | Public | فهرست دسته‌های منتشرشده |
| GET | `/faq/posts/` | `getFaqPosts` | `FaqArchivePage`, `FeaturedFaq` | `q,category,featured`, pagination | P<Post> | Public | 400؛ فهرست و جستجو |
| GET | `/faq/posts/featured/` | `getFeaturedFaqPosts` | `FeaturedFaq` | همان فیلتر و pagination | P<Post> | Public | 400؛ منتخب |
| GET | `/faq/posts/{slug}/` | `getFaqPost` | `FaqDetailPage` | slug | Post + body | Public | 404؛ سؤال |
| GET | `/faq/posts/{slug}/answers/` | `getFaqAnswers` | `FaqDetailPage` | pagination | P<Answer> | O | 400,404؛ پاسخ تأییدشده |
| POST | `/faq/posts/{slug}/answers/` | `postFaqAnswer` | `AnswerForm` | `{body}` + attachments اختیاری | 201 Answer | دانشجو/پشتیبان | 400,401,403,404,413؛ ثبت |
| GET | `/faq/posts/{slug}/my-answers/` | `getMyFaqAnswers` | `FaqDetailPage` | pagination | P<Answer> | A | 400,401,404؛ پاسخ خصوصی کاربر |
| GET | `/faq/answers/{id}/` | — | — | id | Answer | O | 404؛ پاسخ منتشرشده |
| PUT / POST | `/faq/answers/{id}/vote/` | `changeFaqVote` (PUT) | `VoteButton` | بدون بدنه؛ CSRF مهمان | `{viewer_has_voted:true,vote_count}` | JWT یا کوکی مهمان + CSRF | 403,404؛ رأی، POST در React استفاده نمی‌شود |
| DELETE | `/faq/answers/{id}/vote/` | `changeFaqVote` | `VoteButton` | بدون بدنه؛ CSRF مهمان | `{viewer_has_voted:false,vote_count}` | JWT یا مهمان + CSRF | 403,404؛ حذف رأی |
| GET | `/faq/upload-options/` | `getFaqUploadOptions` | `AnswerForm` | — | `{max_bytes,max_files,extensions}` | Public | محدودیت فایل |
| GET | `/faq/posts/{slug}/cover/` | URL سرور / `img` | `Question` | slug | image stream | Public | 404؛ تصویر سؤال منتشرشده |
| GET | `/faq/attachments/{id}/download/` | URL سرور / `a` | `AttachmentPreview` | id | file stream | Public | 404؛ فایل پاسخ منتشرشده |

Post: `id,slug,question,excerpt,category,published_at,is_featured,answer_count,has_official_answer,cover_image`؛ جزئیات شامل body. Answer: `id,author_display_name,author_kind,is_official,body,moderation_status,attachments,vote_count,viewer_has_voted,viewer_is_author,created_at,updated_at`. Attachment: `id,file_name,mime_type,size,download_url`. رأی شخص به پاسخ خودش `403 self_vote` است.

## اعلان (`notifications.api.js`)، گزارش (`reporting.api.js`)، Audit (`audit.api.js`)

| Method | Endpoint | Function | مصرف‌کننده | Query / Body | پاسخ | دسترسی | خطاها / هدف |
|---|---|---|---|---|---|---|---|
| GET | `/notifications/` | `getNotifications` | `NotificationsPage` | `unread`, pagination | P<Notification> | A + دریافت‌کننده | 400,401؛ فهرست |
| GET | `/notifications/unread-count/` | `getUnreadNotificationCount` | `WorkspaceLayout` | — | `{unread_count}` | A | 401؛ شمارنده |
| POST | `/notifications/{id}/read/` | `markNotificationRead` | `NotificationsPage` | — | Notification | A + دریافت‌کننده | 401,404؛ خواندن |
| POST | `/notifications/read-all/` | `markAllNotificationsRead` | `NotificationsPage` | — | `{unread_count}` | A | 401؛ خواندن همه |
| GET | `/admin/analytics/overview/` | `getAnalyticsOverview` | `AnalyticsDashboard` | `date_from,date_to` | `{period,total,status,priority,systems,sections,teams,supporters,trends,feedback}` | M | 400,401,403؛ گزارش |
| GET | `/admin/analytics/reviews/` | `getAnalyticsReviews` | `AnalyticsDashboard` | `date_from,date_to`, pagination | P<Review> | M | 400,401,403؛ نقدها |
| GET | `/admin/audit/` | `getAuditEvents` | `AuditPage` | pagination | P<Audit> | M | 400,401,403؛ وقایع |
| GET | `/health/` | — | Compose healthcheck | — | `{status:"ok"}` | Public | 503 `unavailable`؛ سلامت DB |
| GET | `/schema/` | — | Swagger / توسعه | `format,lang` مطابق schema view | OpenAPI | DEBUG یا M | 403؛ قرارداد |
| GET | `/docs/` | — | مرورگر / توسعه | — | HTML Swagger | DEBUG یا M | 403؛ مستندات |

Notification: `id,kind,title,body,link,created_at,read_at`. Review: `id,ticket_number,rating,comment,tags,cycle,created_at`. Audit: `id,actor,action,entity_type,entity_id,description,metadata,ip_address,created_at`.

مسیرهای غیرREST: `/admin/`، `/_private-admin-entry/` و `/internal/admin-page-access/` متعلق به Django Admin و کنترل دسترسی proxy هستند؛ مسیر ورود خصوصی از تنظیمات سرور تعیین می‌شود و در bundle قابل حدس‌زدن تعریف نشده است.
