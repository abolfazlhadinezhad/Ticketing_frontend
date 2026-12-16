import { Link } from 'react-router'
import { primaryButtonClass } from '../components/ui/Button.jsx'
import { useSession } from '../features/auth/use-session.js'

const workspaceTitles = {
  STUDENT: 'پنل دانشجو',
  PROFESSOR: 'پنل استاد',
  SUPPORTER: 'پنل پشتیبان',
  ADMIN: 'پنل مدیر',
}

export default function WorkspacePage() {
  const { user } = useSession()
  return (
    <section className="campus-pattern relative isolate overflow-hidden rounded-3xl px-6 py-11 text-surface sm:px-10">
      <div className="relative z-10">
        <h1 className="text-3xl font-bold">{workspaceTitles[user.role]}</h1>
        <p className="mt-4 leading-8 text-surface/85"><bdi>{user.display_name}</bdi>، به سامانه خوش آمدید.</p>
        {user.capabilities.can_view_admin_dashboard && (
          <Link to="/app/admin/analytics" className={`${primaryButtonClass} mt-5 border border-surface/35`}>
            داشبورد مدیریت
          </Link>
        )}
      </div>
    </section>
  )
}
