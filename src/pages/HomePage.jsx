export default function HomePage() {
  return (
    <section className="campus-pattern relative isolate overflow-hidden rounded-3xl px-7 py-20 text-surface sm:px-14">
      <div className="relative z-10 max-w-2xl">
        <h1 className="text-4xl leading-tight font-bold sm:text-6xl">سامانهٔ پشتیبانی دانشگاه</h1>
        <p className="mt-5 max-w-lg text-lg leading-9 text-surface/85">
          درگاه پشتیبانی دانشجویان، استادان و کارکنان دانشگاه صنعتی نوشیروانی بابل
        </p>
        <Link to="/login" className="mt-8 inline-flex min-h-12 items-center rounded-xl bg-copper px-5 py-3 font-bold text-ink transition-colors hover:bg-surface motion-reduce:transition-none">
          ورود به سامانه
        </Link>
      </div>
    </section>
  )
}
import { Link } from 'react-router'
