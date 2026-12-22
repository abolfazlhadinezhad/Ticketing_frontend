import { Link } from 'react-router'

import { primaryButtonClass } from '../../components/ui/Button.jsx'
import AnalyticsDashboard from '../../features/admin/AnalyticsDashboard.jsx'

export default function AdminPage() {
  return (
    <div className="space-y-5">
      <section className="rounded-3xl border border-line bg-surface p-6 sm:p-9">
        <h1 className="text-3xl font-bold">داشبورد مدیریت</h1>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            className={primaryButtonClass}
            to="/app/tickets"
          >
            مشاهدهٔ همهٔ تیکت‌ها
          </Link>
          <a
            className={primaryButtonClass}
            href="/admin/"
          >
            مدیریت سامانه
          </a>
          <Link
            className={primaryButtonClass}
            to="/app/admin/audit"
          >
            گزارش عملیات مدیریتی
          </Link>
          <a
            className={primaryButtonClass}
            href="/admin/tickets/savedreply/"
          >
            مدیریت پاسخ‌های مشترک
          </a>
        </div>
        <nav
          className="mt-5 grid gap-2 sm:grid-cols-2"
          aria-label="مدیریت ساختار دانشگاه"
        >
          {Object.entries({
            universitysystem: 'سامانه‌های دانشگاه',
            section: 'بخش‌ها',
            subsection: 'زیربخش‌ها',
            supportteam: 'تیم‌های پشتیبانی',
            teammembership: 'اعضای تیم',
            supportassignment: 'تخصیص تیم‌ها',
          }).map(([model, label]) => (
            <a
              key={model}
              className="flex min-h-11 items-center rounded-xl border border-line px-3 text-sm font-bold text-campus hover:bg-paper"
              href={'/admin/directory/' + model + '/'}
            >
              {label}
            </a>
          ))}
        </nav>
      </section>
      <AnalyticsDashboard />
    </div>
  )
}
