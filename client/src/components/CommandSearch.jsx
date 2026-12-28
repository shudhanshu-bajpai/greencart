import { useEffect, useMemo, useRef, useState } from 'react'
import { useAppContext } from '../context/AppContext'
import { RECIPES } from '../data/recipes'

const QUICK_ACTIONS = [
  { label: 'Voice Smart List', sub: 'Speak groceries in English or Hinglish', to: '/smart-list' },
  { label: 'Cook & Shop Recipes', sub: 'Add all ingredients for a dish in 1 tap', to: '/recipes' },
  { label: 'Saved Items', sub: 'Your favorite everyday essentials', to: '/wishlist' },
  { label: '24/7 Customer Support', sub: 'Raise a ticket or browse FAQs', to: '/profile?tab=support' },
]

export default function CommandSearch() {
  const { products, currency, addToCart, navigate } = useAppContext()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((prev) => !prev)
      } else if (e.key === 'Escape') {
        setOpen(false)
      }
    }
    const onCustomOpen = () => setOpen(true)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('greencart:open-search', onCustomOpen)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('greencart:open-search', onCustomOpen)
    }
  }, [])

  useEffect(() => {
    if (open) {
      setQuery('')
      setTimeout(() => inputRef.current?.focus(), 20)
    }
  }, [open])

  const q = query.trim().toLowerCase()

  const matchedProducts = useMemo(() => {
    const available = products.filter((p) => p.inStock)
    if (!q) return available.slice(0, 5)
    return available
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.brand && p.brand.toLowerCase().includes(q))
      )
      .slice(0, 6)
  }, [products, q])

  const matchedRecipes = useMemo(() => {
    if (!q) return RECIPES.slice(0, 3)
    return RECIPES.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.tagline.toLowerCase().includes(q) ||
        r.tags.some((t) => t.toLowerCase().includes(q))
    ).slice(0, 3)
  }, [q])

  if (!open) return null

  return (
    <div
      onClick={() => setOpen(false)}
      className="fixed inset-0 z-50 bg-gray-950/50 backdrop-blur-xs flex items-start justify-center p-4 pt-16 sm:pt-24"
    >
      <div
        role="dialog"
        aria-label="Spotlight search"
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-in w-full max-w-2xl rounded-2xl bg-white shadow-2xl border border-gray-200/80 overflow-hidden"
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-gray-100">
          <svg className="w-5 h-5 text-gray-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 92+ products, recipes (e.g. Palak Paneer), or actions..."
            className="flex-1 bg-transparent outline-none text-sm sm:text-base text-gray-900 placeholder-gray-400"
          />
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-[11px] font-medium text-gray-400 bg-gray-100 rounded-md">
            ESC
          </kbd>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-3 space-y-4">
          {/* Matching Products */}
          {matchedProducts.length > 0 && (
            <div>
              <p className="px-2.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                {q ? 'Matching Products' : 'Popular in Store'}
              </p>
              <div className="space-y-1">
                {matchedProducts.map((p) => (
                  <div
                    key={p._id}
                    onClick={() => {
                      setOpen(false)
                      navigate(`/products/${p.category.toLowerCase()}/${p._id}`)
                    }}
                    className="flex items-center gap-3 px-2.5 py-2 rounded-xl hover:bg-emerald-50/70 transition cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-lg bg-gray-50 border border-gray-100 p-1 flex items-center justify-center shrink-0">
                      <img src={p.image[0]} alt="" className="max-h-full max-w-full object-contain" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">{p.name}</p>
                      <p className="text-xs text-gray-500">
                        {p.category}
                        {p.packSize ? ` · ${p.packSize} ${p.unit}` : ''}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-gray-900 tabular-nums">
                      {currency}{p.offerPrice}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        addToCart(p._id)
                      }}
                      className="px-3 py-1 rounded-lg bg-emerald-50 hover:bg-primary text-emerald-800 hover:text-white border border-emerald-200 text-xs font-semibold transition cursor-pointer shrink-0"
                    >
                      + Add
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Matching Recipes */}
          {matchedRecipes.length > 0 && (
            <div>
              <p className="px-2.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                Cook & Shop Recipes
              </p>
              <div className="space-y-1">
                {matchedRecipes.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      setOpen(false)
                      navigate(`/recipes?dish=${r.id}`)
                    }}
                    className="w-full text-left flex items-center justify-between gap-3 px-3 py-2 rounded-xl hover:bg-emerald-50/70 transition cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">{r.title}</p>
                      <p className="text-xs text-gray-500 truncate">{r.time} · {r.protein} · {r.ingredients.length} ingredients</p>
                    </div>
                    <span className="text-xs font-semibold text-emerald-700 shrink-0">Shop dish →</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quick Actions */}
          {!q && (
            <div>
              <p className="px-2.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                Quick Actions
              </p>
              <div className="grid sm:grid-cols-2 gap-1.5">
                {QUICK_ACTIONS.map((a) => (
                  <button
                    key={a.label}
                    type="button"
                    onClick={() => {
                      setOpen(false)
                      navigate(a.to)
                    }}
                    className="text-left px-3 py-2.5 rounded-xl bg-gray-50 hover:bg-emerald-50 transition cursor-pointer"
                  >
                    <p className="text-xs font-semibold text-gray-900">{a.label}</p>
                    <p className="text-[11px] text-gray-500 mt-0.5">{a.sub}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {q && !matchedProducts.length && !matchedRecipes.length && (
            <p className="text-center text-sm text-gray-500 py-8">
              No products or recipes matched “{query}”. Try Voice Smart List instead!
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
