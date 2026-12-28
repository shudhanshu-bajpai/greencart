import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { categories } from '../assets/assets'
import { useAppContext } from '../context/AppContext'

const Categories = () => {
  const { navigate } = useAppContext()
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
  }, [syncButtons])

  const scrollByDir = (dir) => {
    const el = trackRef.current
    if (!el) return
    el.scrollBy({ left: dir * Math.max(240, el.clientWidth * 0.75), behavior: 'smooth' })
  }

  return (
    <section className='mt-16'>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className='text-2xl md:text-3xl font-semibold tracking-tight text-gray-900'>Shop by Category</h2>
          <p className="mt-1 text-sm text-gray-500">Explore fresh aisles curated for your daily kitchen</p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link to="/products" className="hidden sm:inline text-sm font-medium text-primary hover:text-primary-dull hover:underline underline-offset-4">
            View all →
          </Link>
          {(canLeft || canRight) && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Scroll categories left"
                disabled={!canLeft}
                onClick={() => scrollByDir(-1)}
                className="w-8 h-8 rounded-full border border-gray-200 bg-white hover:border-emerald-400 hover:bg-emerald-50 text-gray-700 disabled:opacity-30 flex items-center justify-center transition cursor-pointer disabled:cursor-default"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <button
                type="button"
                aria-label="Scroll categories right"
                disabled={!canRight}
                onClick={() => scrollByDir(1)}
                className="w-8 h-8 rounded-full border border-gray-200 bg-white hover:border-emerald-400 hover:bg-emerald-50 text-gray-700 disabled:opacity-30 flex items-center justify-center transition cursor-pointer disabled:cursor-default"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>

      <div
        ref={trackRef}
        onScroll={syncButtons}
        className='flex lg:grid lg:grid-cols-7 mt-6 gap-4 sm:gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory no-scrollbar pb-2 -mx-1 px-1'
      >
        {categories.map((category, index) => (
          <button
            type="button"
            key={index}
            className='w-[140px] sm:w-[160px] lg:w-auto shrink-0 snap-start group cursor-pointer py-5 px-3 gap-3 rounded-2xl border border-black/[0.04] hover:border-emerald-300/70 hover:shadow-md hover:-translate-y-1 transition-all duration-200 flex flex-col justify-center items-center text-center'
            style={{ backgroundColor: category.bgColor }}
            onClick={() => {
              navigate(`/products/${category.path.toLowerCase()}`)
              scrollTo(0, 0)
            }}
          >
            <div className="h-20 sm:h-24 flex items-center justify-center">
              <img
                src={category.image}
                alt={category.text}
                className='group-hover:scale-110 transition-transform duration-300 max-h-20 sm:max-h-24 w-auto object-contain'
              />
            </div>
            <p className='text-sm font-medium text-gray-800 group-hover:text-gray-950'>{category.text}</p>
          </button>
        ))}
      </div>
    </section>
  )
}

export default Categories
