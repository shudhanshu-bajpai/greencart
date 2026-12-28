import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { assets } from '../assets/assets'
import potatoImg from '../assets/potato_image_1.png'
import milkImg from '../assets/amul_milk_image.png'
import spinachImg from '../assets/spinach_image_1.png'
import paneerImg from '../assets/paneer_image.png'
import breadImg from '../assets/brown_bread_image.png'
import riceImg from '../assets/basmati_rice_image.png'
import eggsImg from '../assets/eggs_image.png'
import flourImg from '../assets/wheat_flour_image.png'

const AUTO_INTERVAL_MS = 5000

const SLIDES = [
  {
    id: 'fresh-savings',
    type: 'photo',
    badge: 'Farm Fresh · 30 Min Delivery',
    titlePrefix: 'Freshness You Can Trust,',
    titleHighlight: 'Savings',
    titleSuffix: 'You’ll Love.',
    subtitle:
      'Handpicked organic produce, daily dairy, and kitchen staples delivered fresh to your doorstep.',
    primaryCta: { label: 'Shop now', to: '/products' },
    secondaryCta: { label: 'Try Smart List', to: '/smart-list' },
  },
  {
    id: 'smart-list-voice',
    type: 'showcase',
    bgClass: 'bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-800 text-white',
    badgeClass: 'bg-white/15 text-emerald-100 border border-white/20',
    subtitleClass: 'text-emerald-100/85',
    badge: 'Voice-Powered · English & Hinglish',
    titlePrefix: 'Speak Your Grocery List,',
    titleHighlight: 'Fill Your Cart',
    titleSuffix: 'in Seconds.',
    highlightClass: 'text-emerald-300',
    subtitle:
      'Just say “1 kg aloo, 1 L doodh, budget 500” — GreenCart matches packs and optimizes swaps automatically.',
    primaryCta: { label: 'Try Voice Smart List', to: '/smart-list' },
    secondaryCta: { label: 'Browse All Items', to: '/products' },
    secondaryClass: 'bg-white/10 hover:bg-white/20 border-white/25 text-white',
    showcaseItems: [
      { img: potatoImg, label: '1 kg Aloo', tag: 'Vegetables' },
      { img: milkImg, label: '1 L Doodh', tag: 'Dairy' },
      { img: spinachImg, label: '500 g Palak', tag: 'Organic' },
      { img: paneerImg, label: '200 g Paneer', tag: 'Fresh' },
    ],
  },
  {
    id: 'kitchen-essentials',
    type: 'showcase',
    bgClass: 'bg-gradient-to-br from-amber-50 via-emerald-50/70 to-teal-50 text-gray-900',
    badgeClass: 'bg-amber-100 text-amber-900',
    subtitleClass: 'text-gray-600',
    badge: '92+ Essentials · Free Delivery Above ₹199',
    titlePrefix: 'Morning Dairy, Bakery &',
    titleHighlight: 'Kitchen Staples',
    titleSuffix: 'All in One.',
    highlightClass: 'text-emerald-700',
    subtitle:
      'Stock up on whole wheat atta, aged basmati rice, farm-fresh eggs, and soft brown bread with big everyday savings.',
    primaryCta: { label: 'Shop Kitchen & Grains', to: '/products/grains' },
    secondaryCta: { label: 'Shop Dairy', to: '/products/dairy' },
    secondaryClass: 'bg-white/90 hover:bg-white border-gray-200 hover:border-emerald-300 text-gray-800',
    showcaseItems: [
      { img: breadImg, label: 'Brown Bread', tag: 'Bakery' },
      { img: riceImg, label: 'Basmati Rice', tag: 'Grains' },
      { img: eggsImg, label: 'Farm Eggs', tag: 'Dairy' },
      { img: flourImg, label: 'Chakki Atta', tag: 'Kitchen' },
    ],
  },
]

const MainBanner = () => {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const touchStartX = useRef(null)

  const total = SLIDES.length

  const next = useCallback(() => {
    setActive((i) => (i + 1) % total)
  }, [total])

  const prev = useCallback(() => {
    setActive((i) => (i - 1 + total) % total)
  }, [total])

  useEffect(() => {
    if (paused) return
    const timer = setInterval(next, AUTO_INTERVAL_MS)
    return () => clearInterval(timer)
  }, [paused, next, active])

  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0]?.clientX ?? null
  }

  const onTouchEnd = (e) => {
    if (touchStartX.current == null) return
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current
    const diff = touchStartX.current - endX
    touchStartX.current = null
    if (Math.abs(diff) > 45) {
      if (diff > 0) next()
      else prev()
    }
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured promotions"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className="relative rounded-3xl overflow-hidden shadow-sm border border-emerald-100/80 select-none"
    >
      {/* Slides Track */}
      <div
        className="flex transition-transform duration-700 ease-out"
        style={{ transform: `translateX(-${active * 100}%)` }}
      >
        {SLIDES.map((slide) => (
          <div key={slide.id} className="w-full shrink-0 relative min-h-[380px] sm:min-h-[420px] md:min-h-[440px]">
            {slide.type === 'photo' ? (
              <>
                <img
                  src={assets.main_banner_bg}
                  alt="Fresh organic groceries banner"
                  className="w-full h-full hidden md:block object-cover absolute inset-0"
                />
                <img
                  src={assets.main_banner_bg_sm}
                  alt="Fresh organic groceries banner"
                  className="w-full h-full md:hidden object-cover absolute inset-0"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white/95 via-white/45 to-transparent md:bg-gradient-to-r md:from-white/90 md:via-white/50 md:to-transparent" />

                <div className="relative z-10 h-full flex flex-col items-center md:items-start justify-end md:justify-center pt-32 pb-16 md:py-16 px-5 sm:px-8 md:pl-14 lg:pl-20">
                  <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-100/95 text-emerald-800 text-xs font-semibold tracking-wide uppercase mb-4 shadow-2xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                    {slide.badge}
                  </span>

                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-gray-900 text-center md:text-left max-w-xs sm:max-w-md lg:max-w-lg leading-[1.12]">
                    {slide.titlePrefix}{' '}
                    <span className="text-primary">{slide.titleHighlight}</span>{' '}
                    {slide.titleSuffix}
                  </h1>

                  <p className="hidden sm:block mt-3.5 text-sm md:text-base text-gray-600 max-w-md text-center md:text-left">
                    {slide.subtitle}
                  </p>

                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-6 font-medium">
                    <Link
                      to={slide.primaryCta.to}
                      className="group inline-flex items-center gap-2.5 px-7 md:px-8 py-3 bg-primary hover:bg-primary-dull active:scale-[0.98] transition-all rounded-full text-white text-sm md:text-base shadow-md shadow-emerald-600/20 cursor-pointer"
                    >
                      {slide.primaryCta.label}
                      <img className="w-4 transition-transform group-hover:translate-x-1" src={assets.white_arrow_icon} alt="" />
                    </Link>

                    <Link
                      to={slide.secondaryCta.to}
                      className="group inline-flex items-center gap-2 px-6 md:px-7 py-3 bg-white/90 hover:bg-white border border-gray-200/90 hover:border-emerald-300 text-gray-800 rounded-full text-sm md:text-base transition-all shadow-xs cursor-pointer"
                    >
                      {slide.secondaryCta.label}
                      <img className="w-3.5 transition-transform group-hover:translate-x-1" src={assets.black_arrow_icon} alt="" />
                    </Link>
                  </div>
                </div>
              </>
            ) : (
              <div className={`h-full w-full ${slide.bgClass} grid md:grid-cols-[1.2fr_1fr] items-center gap-6 px-6 sm:px-10 md:px-14 lg:px-20 pt-10 pb-16 md:py-14`}>
                <div className="flex flex-col items-center md:items-start text-center md:text-left">
                  <span className={`inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold tracking-wide uppercase mb-4 ${slide.badgeClass}`}>
                    <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
                    {slide.badge}
                  </span>

                  <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight max-w-lg leading-[1.12]">
                    {slide.titlePrefix}{' '}
                    <span className={slide.highlightClass}>{slide.titleHighlight}</span>{' '}
                    {slide.titleSuffix}
                  </h2>

                  <p className={`mt-3.5 text-sm md:text-base max-w-md ${slide.subtitleClass}`}>
                    {slide.subtitle}
                  </p>

                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-6 font-medium">
                    <Link
                      to={slide.primaryCta.to}
                      className="group inline-flex items-center gap-2.5 px-7 md:px-8 py-3 bg-primary hover:bg-primary-dull active:scale-[0.98] transition-all rounded-full text-white text-sm md:text-base shadow-md shadow-emerald-600/25 cursor-pointer"
                    >
                      {slide.primaryCta.label}
                      <img className="w-4 transition-transform group-hover:translate-x-1" src={assets.white_arrow_icon} alt="" />
                    </Link>

                    <Link
                      to={slide.secondaryCta.to}
                      className={`inline-flex items-center gap-2 px-6 md:px-7 py-3 border rounded-full text-sm md:text-base transition-all cursor-pointer ${slide.secondaryClass}`}
                    >
                      {slide.secondaryCta.label}
                    </Link>
                  </div>
                </div>

                {/* Product Showcase Grid */}
                <div className="hidden md:grid grid-cols-2 gap-3.5 max-w-sm ml-auto w-full">
                  {slide.showcaseItems.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-2xl bg-white/95 text-gray-900 p-3.5 shadow-lg shadow-black/5 border border-black/[0.04] flex items-center gap-3"
                    >
                      <div className="w-14 h-14 rounded-xl bg-gray-50 p-1.5 flex items-center justify-center shrink-0">
                        <img src={item.img} alt={item.label} className="max-h-full max-w-full object-contain" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                          {item.tag}
                        </p>
                        <p className="font-bold text-sm text-gray-900 truncate">{item.label}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Left / Right Arrows */}
      <button
        type="button"
        aria-label="Previous slide"
        onClick={prev}
        className="hidden sm:flex absolute left-3.5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/85 hover:bg-white text-gray-800 shadow-md border border-black/[0.06] items-center justify-center transition cursor-pointer backdrop-blur-xs"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>
      <button
        type="button"
        aria-label="Next slide"
        onClick={next}
        className="hidden sm:flex absolute right-3.5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/85 hover:bg-white text-gray-800 shadow-md border border-black/[0.06] items-center justify-center transition cursor-pointer backdrop-blur-xs"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>

      {/* Bottom Pill Pagination with Progress Fill */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-xs border border-black/[0.05]">
        {SLIDES.map((s, idx) => {
          const isCurrent = idx === active
          return (
            <button
              key={s.id}
              type="button"
              aria-label={`Go to slide ${idx + 1}`}
              aria-current={isCurrent}
              onClick={() => setActive(idx)}
              className={`relative h-2 rounded-full overflow-hidden transition-all cursor-pointer ${
                isCurrent ? 'w-10 bg-emerald-200' : 'w-2 bg-gray-400/60 hover:bg-gray-500'
              }`}
            >
              {isCurrent && (
                <span
                  key={`${active}-${paused ? 'p' : 'r'}`}
                  className={`block h-full bg-emerald-600 rounded-full ${
                    paused ? 'w-full' : 'animate-slide-progress'
                  }`}
                />
              )}
            </button>
          )
        })}
      </div>
    </section>
  )
}

export default MainBanner
