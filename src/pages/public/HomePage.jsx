import { Link } from 'react-router'

import campus from '../../assets/campus.jpg'
import centralBuildingIllustration from '../../assets/central-building-illustration.webp'
import universityGate from '../../assets/university-gate.webp'
import UniversityServices from '../../components/common/UniversityServices.jsx'
import { useSession } from '../../features/auth/use-session.js'
import FeaturedFaq from '../../features/faq/FeaturedFaq.jsx'

const steps = [
  ['سؤالات را مرور کنید', 'پاسخ‌های پایگاه دانش را برای پیدا کردن راهنمای مرتبط جست‌وجو کنید.'],
  ['وارد سامانه شوید', 'با حساب دانشگاهی خود به پنل پشتیبانی بروید.'],
  ['درخواست ثبت کنید', 'موضوع درخواست و بخش مربوط به آن را مشخص کنید.'],
  ['پاسخ را دریافت کنید', 'پشتیبان بخش، درخواست را بررسی می‌کند و پاسخ می‌دهد.'],
  ['نتیجه را پیگیری کنید', 'وضعیت درخواست را ببینید و پس از پایان، پاسخ را ارزیابی کنید.'],
]

const campusPhotos = [
  {
    src: campus,
    width: 960,
    height: 640,
    alt: 'عکس ساختمان مرکزی دانشگاه با نمای شیشه‌ای و دو بال سنگی',
  },
  {
    src: universityGate,
    width: 850,
    height: 500,
    alt: 'عکس سردر قوسی دانشگاه صنعتی نوشیروانی بابل',
  },
]

export default function HomePage() {
  const { status } = useSession()
  const signedIn = status === 'authenticated'
  return (
    <div className="space-y-12 sm:space-y-18">
      <section
        aria-labelledby="homepage-title"
        className="grid overflow-hidden rounded-3xl bg-campus-deep text-parchment shadow-[0_20px_45px_-30px_#153a3159] lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]"
      >
        <div className="relative flex flex-col justify-center px-7 py-10 before:pointer-events-none before:absolute before:inset-3 before:rounded-2xl before:border before:border-copper/25 sm:px-12 sm:py-14 sm:before:inset-4">
          <p className="mb-4 flex items-center gap-3 text-sm font-bold text-copper before:h-px before:w-5 before:shrink-0 before:bg-copper sm:text-base">
            دانشگاه صنعتی نوشیروانی بابل
          </p>
          <h1
            id="homepage-title"
            className="text-4xl leading-[1.24] font-extrabold sm:text-5xl xl:text-[3.4rem]"
          >
            سامانهٔ پشتیبانی <span className="block">دانشگاه</span>
          </h1>
          <p className="mt-5 max-w-100 leading-8 text-parchment/90 sm:text-lg sm:leading-9">
            پاسخ پرسش‌هایتان را در پایگاه دانش پیدا کنید و درخواست‌های دانشگاهی را از پشتیبان بخش
            مربوط پیگیری کنید.
          </p>
          <div className="mt-7 flex flex-wrap gap-2 sm:gap-3">
            <a
              href="#frequently-asked"
              className="inline-flex min-h-12 items-center rounded-xl bg-copper px-3 font-bold text-ink transition-colors hover:bg-parchment sm:px-4"
            >
              مشاهدهٔ سؤالات متداول
            </a>
            <Link
              to={signedIn ? '/app' : '/login'}
              className="inline-flex min-h-12 items-center rounded-xl border border-parchment/60 px-3 font-bold transition-colors hover:bg-parchment/10 sm:px-4"
            >
              {signedIn ? 'رفتن به پنل' : 'ورود به سامانه'}
            </Link>
          </div>
        </div>
        <div className="grid place-items-center bg-parchment p-3 sm:p-5">
          <div className="w-full overflow-hidden rounded-lg border border-campus/20">
            <img
              src={centralBuildingIllustration}
              alt="تصویرسازی آبرنگی ساختمان مرکزی دانشگاه صنعتی نوشیروانی بابل"
              width="1320"
              height="880"
              fetchPriority="high"
              className="block h-auto w-full"
            />
          </div>
        </div>
      </section>
      <FeaturedFaq />
      <UniversityServices />
      <section
        id="guide"
        aria-labelledby="guide-title"
        className="grid scroll-mt-6 gap-8 rounded-3xl border border-line bg-parchment p-5 sm:p-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-10"
      >
        <div>
          <h2
            id="guide-title"
            className="text-2xl leading-relaxed font-extrabold text-campus-deep sm:text-3xl"
          >
            راهنمای استفاده از سامانه
          </h2>
          <ol
            role="list"
            className="mt-4 divide-y divide-campus/15 border-y border-campus/20"
          >
            {steps.map(([title, detail], index) => (
              <li
                key={title}
                className="flex items-start gap-3 py-4 sm:gap-4"
              >
                <span
                  className="grid size-9 shrink-0 place-items-center rounded-lg border border-campus/20 bg-surface font-bold text-campus"
                  aria-hidden="true"
                >
                  {(index + 1).toLocaleString('fa-IR')}
                </span>
                <div>
                  <h3 className="font-bold">{title}</h3>
                  <p className="mt-1 text-sm leading-7 text-muted">{detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="grid content-center gap-3 sm:grid-cols-2 lg:grid-cols-1">
          {campusPhotos.map(({ src, width, height, alt }) => (
            <img
              key={src}
              src={src}
              width={width}
              height={height}
              alt={alt}
              loading="lazy"
              decoding="async"
              className="block aspect-[2/1] w-full rounded-xl border border-campus/20 object-cover object-center"
            />
          ))}
        </div>
      </section>
    </div>
  )
}
