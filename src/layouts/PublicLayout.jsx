import { Link, NavLink, Outlet, useLocation } from 'react-router'

import universityMark from '../assets/university-mark.svg'
import TicketCreateLink from '../components/common/TicketCreateLink.jsx'
import { useSession } from '../features/auth/use-session.js'

export default function PublicLayout() {
  const { pathname } = useLocation()
  const { status } = useSession()
  const signedIn = status === 'authenticated'
  const navClass =
    'inline-flex min-h-11 items-center whitespace-nowrap rounded-sm px-1 text-sm font-bold text-muted hover:text-campus aria-[current=page]:text-campus aria-[current=page]:underline aria-[current=page]:underline-offset-8'
  return (
    <div className="university-background flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only z-20 rounded-lg bg-surface px-4 py-2 focus:not-sr-only focus:absolute focus:start-4 focus:top-4"
      >
        رفتن به محتوای اصلی
      </a>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto grid min-h-20 max-w-6xl grid-cols-[1fr_auto] items-center gap-x-3 px-5 py-3 sm:px-8 lg:grid-cols-[1fr_auto_1fr] lg:gap-x-6">
          <Link
            to="/"
            className="flex min-h-11 items-center gap-2 rounded-sm sm:gap-3"
          >
            <img
              src={universityMark}
              alt=""
              width="96"
              height="112"
              className="h-10 w-9 shrink-0 object-contain sm:h-11 sm:w-10"
            />
            <span>
              <span className="block text-sm leading-6 font-extrabold sm:text-base">
                سامانهٔ پشتیبانی
              </span>
              <span className="block text-xs leading-5 text-muted">
                دانشگاه صنعتی نوشیروانی بابل
              </span>
            </span>
          </Link>
          <nav
            aria-label="ناوبری اصلی"
            className="col-span-2 row-start-2 mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-line pt-1 sm:gap-x-6 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:mt-0 lg:border-0 lg:pt-0"
          >
            <NavLink
              end
              to="/"
              className={navClass}
            >
              صفحهٔ اصلی
            </NavLink>
            <NavLink
              to="/faq"
              className={navClass}
            >
              آرشیو سؤالات متداول
            </NavLink>
            <TicketCreateLink showBeforeSignIn />
          </nav>
          {pathname !== '/login' && pathname !== '/login/' && (
            <Link
              to={signedIn ? '/app' : '/login'}
              className={`col-start-2 row-start-1 inline-flex min-h-11 items-center justify-self-end rounded-xl px-3 text-sm font-bold sm:px-5 lg:col-start-3 ${signedIn ? 'border border-campus/25 text-campus hover:bg-paper' : 'bg-campus text-surface hover:bg-campus-deep'}`}
            >
              {signedIn ? 'پنل کاربری' : 'ورود به سامانه'}
            </Link>
          )}
        </div>
      </header>
      <main
        id="main"
        className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8 lg:py-16"
      >
        <Outlet />
      </main>
      <footer className="border-t border-line bg-parchment">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-2 px-5 py-5 text-sm text-muted sm:px-8">
          <p>سامانهٔ پشتیبانی دانشگاه صنعتی نوشیروانی بابل</p>
          <nav
            aria-label="پیوندهای پایین صفحه"
            className="flex flex-wrap gap-x-4"
          >
            <Link
              to="/"
              className={navClass}
            >
              خانه
            </Link>
            <Link
              to="/faq"
              className={navClass}
            >
              آرشیو سؤال‌ها
            </Link>
            <a
              href="/#guide"
              className={navClass}
            >
              راهنمای استفاده
            </a>
            <a
              href="https://github.com/abolfazlhadinezhad/Ticketing_frontend/blob/main/docs/assets/campus/README.md"
              className={navClass}
            >
              منابع تصاویر
            </a>
          </nav>
        </div>
      </footer>
    </div>
  )
}
