import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from './ProductCard'

export default function ProductCarousel({
  eyebrow,
  title,
  subtitle,
  products,
  viewAllTo,
  viewAllLabel = 'See all →',
}) {
  const trackRef = useRef(null)
  const [canLeft, setCanLeft] = useState(false)
  const [canRight, setCanRight] = useState(false)

  const syncButtons = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    setCanLeft(el.scrollLeft > 4)
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4)
  }, [])

  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    syncButtons()
    const observer = new ResizeObserver(syncButtons)
    observer.observe(el)
    return () => observer.disconnect()
  }, [products, syncButtons])

  const scrollByDir = (dir) => {
    const el = trackRef.current
    if (!el) return
    const distance = Math.max(260, el.clientWidth * 0.8)
    el.scrollBy({ left: dir * distance, behavior: 'smooth' })
  }

  if (!products?.length) return null

  return (
    <section className="mt-16">
      <div className="flex items-end justify-between gap-4">
        <div>
          {eyebrow && (
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold uppercase tracking-wider mb-1.5">
              {eyebrow}
            </span>
          )}
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-gray-900">
            {title}
          </h2>
          {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {viewAllTo && (
            <Link
              to={viewAllTo}
              className="hidden sm:inline text-sm font-medium text-primary hover:text-primary-dull hover:underline underline-offset-4"
            >
              {viewAllLabel}
            </Link>
          )}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label={`Scroll ${title} left`}
              disabled={!canLeft}
              onClick={() => scrollByDir(-1)}
              className="w-9 h-9 rounded-full border border-gray-200 bg-white hover:border-emerald-400 hover:bg-emerald-50 text-gray-700 hover:text-emerald-700 disabled:opacity-30 disabled:hover:bg-white disabled:hover:border-gray-200 flex items-center justify-center transition cursor-pointer disabled:cursor-default shadow-2xs"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <button
              type="button"
              aria-label={`Scroll ${title} right`}
              disabled={!canRight}
              onClick={() => scrollByDir(1)}
              className="w-9 h-9 rounded-full border border-gray-200 bg-white hover:border-emerald-400 hover:bg-emerald-50 text-gray-700 hover:text-emerald-700 disabled:opacity-30 disabled:hover:bg-white disabled:hover:border-gray-200 flex items-center justify-center transition cursor-pointer disabled:cursor-default shadow-2xs"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className="relative mt-6">
        <div
          ref={trackRef}
          onScroll={syncButtons}
          className="flex gap-4 md:gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory no-scrollbar pb-2 -mx-1 px-1"
        >
          {products.map((product) => (
            <div
              key={product._id}
              className="w-[180px] sm:w-[215px] md:w-[235px] shrink-0 snap-start flex"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
