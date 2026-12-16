import { Link, Outlet } from 'react-router'

export default function PublicLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only z-20 rounded-lg bg-surface px-4 py-2 focus:not-sr-only focus:absolute focus:start-4 focus:top-4">
        رفتن به محتوای اصلی
      </a>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex min-h-20 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link to="/" className="flex min-h-11 items-center gap-3 rounded-sm">
            <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-campus-deep text-xl font-bold text-copper">
              ن
            </span>
            <span className="text-sm leading-6 font-bold sm:text-base">دانشگاه صنعتی نوشیروانی بابل</span>
          </Link>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8 lg:py-16">
        <Outlet />
      </main>
      <footer className="border-t border-line">
        <p className="mx-auto max-w-6xl px-5 py-5 text-sm text-muted sm:px-8">
          سامانهٔ پشتیبانی دانشگاه صنعتی نوشیروانی بابل
        </p>
      </footer>
    </div>
  )
}
