import { Link } from 'react-router'
import campus from '../assets/campus.jpg'
import { useSession } from '../features/auth/use-session.js'
import FaqCarousel from '../features/faq/FaqCarousel.jsx'

const steps = [
  ['سؤالات را مرور کنید', 'پاسخ‌های پایگاه دانش را برای پیدا کردن راهنمای مرتبط جست‌وجو کنید.'],
  ['وارد سامانه شوید', 'با حساب دانشگاهی خود به پنل پشتیبانی بروید.'],
  ['درخواست ثبت کنید', 'موضوع درخواست و بخش مربوط به آن را مشخص کنید.'],
  ['پاسخ را دریافت کنید', 'پشتیبان بخش، درخواست را بررسی می‌کند و پاسخ می‌دهد.'],
  ['نتیجه را پیگیری کنید', 'وضعیت درخواست را ببینید و پس از پایان، پاسخ را ارزیابی کنید.'],
]

const photoSource = 'https://commons.wikimedia.org/wiki/File:Babol_Noshirvani_University_of_Technology-Main_Building.jpg'

export default function HomePage() {
  const { status } = useSession()
  const signedIn = status === 'authenticated'
  return (
    <div className="space-y-12 sm:space-y-18">
      <section className="grid overflow-hidden rounded-3xl bg-campus-deep text-surface lg:grid-cols-[1.05fr_1fr]" aria-labelledby="homepage-title">
        <div className="campus-pattern relative isolate flex flex-col justify-center overflow-hidden px-6 py-10 sm:px-11 sm:py-14">
          <div className="relative z-10">
            <p className="mb-4 border-s-2 border-copper ps-3 text-sm text-copper sm:text-base">دانشگاه صنعتی نوشیروانی بابل</p>
            <h1 id="homepage-title" className="max-w-130 text-3xl leading-tight font-bold sm:text-5xl xl:text-6xl">سامانهٔ پشتیبانی دانشگاه</h1>
            <p className="mt-5 max-w-110 leading-8 text-surface/85 sm:text-lg sm:leading-9">
              پاسخ پرسش‌هایتان را در پایگاه دانش پیدا کنید و درخواست‌های دانشگاهی را از پشتیبان بخش مربوط پیگیری کنید.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#frequently-asked" className="inline-flex min-h-12 items-center rounded-xl bg-copper px-4 font-bold text-ink hover:bg-surface sm:px-5">مشاهدهٔ سؤالات متداول</a>
              <Link to={signedIn ? '/app' : '/login'} className="inline-flex min-h-12 items-center rounded-xl border border-surface/50 px-4 font-bold hover:bg-surface/10 sm:px-5">
                {signedIn ? 'رفتن به پنل' : 'ورود به سامانه'}
              </Link>
            </div>
          </div>
        </div>
        <figure className="relative isolate min-h-53 bg-campus lg:min-h-99">
          <img src={campus} alt="ساختمان مرکزی دانشگاه صنعتی نوشیروانی بابل" width="960" height="640" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover object-[50%_52%]" />
          <figcaption className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-2 bg-gradient-to-t from-black/90 to-transparent px-4 pt-12 pb-3 text-xs leading-5 text-white sm:px-6">
            <span>ساختمان مرکزی دانشگاه</span>
            <span lang="en" dir="ltr">
              <a className="underline" href={photoSource}>Babol Noshirvani</a> · <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>
            </span>
          </figcaption>
        </figure>
      </section>
      <FaqCarousel />
      <section id="guide" aria-labelledby="guide-title" className="scroll-mt-6 border-t border-line pt-7 sm:pt-10">
        <h2 id="guide-title" className="text-2xl font-bold sm:text-3xl">راهنمای استفاده از سامانه</h2>
        <ol className="mt-5 grid gap-x-6 gap-y-7 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map(([title, detail], index) => (
            <li key={title} className="border-t border-campus/30 pt-4">
              <span className="mb-3 block text-sm font-bold text-campus" aria-hidden="true">{(index + 1).toLocaleString('fa-IR', { minimumIntegerDigits: 2 })}</span>
              <h3 className="font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-7 text-muted">{detail}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
