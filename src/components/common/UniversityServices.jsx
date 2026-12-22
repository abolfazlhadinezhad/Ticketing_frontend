const services = [
  {
    name: 'بهستان',
    description: 'انتخاب واحد، برنامهٔ درسی و امور آموزشی',
    url: 'https://ems.nit.ac.ir/',
    icon: 'M12 14 2 9l10-5 10 5-10 5ZM6 11v5a9 9 0 0 0 12 0v-5m4-2v7',
  },
  {
    name: 'ویانا',
    description: 'آموزش الکترونیکی، درس‌ها و تکالیف',
    url: 'https://elearning.nit.ac.ir/',
    icon: 'M3 4h18v13H3zm5 17h8m-4-4v4m-2-13 5 2.5-5 2.5Z',
  },
  {
    name: 'سامانهٔ سلف',
    description: 'رزرو غذا و مشاهدهٔ برنامهٔ هفتگی',
    url: 'https://food.nit.ac.ir/',
    icon: 'M3 3v6a3 3 0 0 0 6 0V3M6 3v18M19 3c-3 1-5 4-5 9h5m0-9v18',
  },
]

export default function UniversityServices() {
  return (
    <section
      aria-labelledby="university-services"
      className="rounded-3xl border border-campus/15 bg-parchment p-5 sm:p-8"
    >
      <h2
        id="university-services"
        className="text-2xl leading-relaxed font-extrabold text-campus-deep sm:text-3xl"
      >
        سامانه‌های دانشگاه
      </h2>
      <p className="mt-1 leading-8 text-muted">دسترسی مستقیم به خدمات آموزشی و دانشجویی</p>
      <ul
        role="list"
        className="mt-5 grid gap-3 md:grid-cols-3"
      >
        {services.map(({ name, description, url, icon }) => (
          <li key={name}>
            <a
              href={url}
              className="group flex h-full items-start gap-3 rounded-xl border border-campus/15 bg-surface px-4 py-4 transition-colors hover:border-campus/50 hover:bg-paper"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-parchment text-campus">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-5"
                >
                  <path d={icon} />
                </svg>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold text-campus-deep group-hover:underline">
                  {name}
                </span>
                <span className="mt-1 block text-sm leading-6 text-muted">{description}</span>
              </span>
              <span
                aria-hidden="true"
                className="shrink-0 text-campus"
              >
                ↗
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
