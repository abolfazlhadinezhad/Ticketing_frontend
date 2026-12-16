import { primaryButtonClass } from '../components/ui/Button.jsx'

export default function AdminPage() {
  return (
    <section className="rounded-3xl border border-line bg-surface p-6 sm:p-9">
      <h1 className="text-3xl font-bold">داشبورد مدیریت</h1>
      <p className="mt-4 leading-8 text-muted">برای مدیریت حساب‌ها و پروفایل‌ها، وارد مدیریت سامانه شوید.</p>
      <a className={`${primaryButtonClass} mt-6`} href="/admin/">مدیریت سامانه</a>
    </section>
  )
}
