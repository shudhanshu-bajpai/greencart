import { useEffect } from 'react'
import { useAppContext } from '../context/AppContext'
import { getProductFreshnessMeta } from '../data/recipes'
import Rating from './Rating'

export default function QuickViewModal() {
  const {
    quickViewProduct: product,
    setQuickViewProduct,
    currency,
    addToCart,
    removeFromCart,
    cartItems,
    isFavorite,
    toggleFavorite,
    navigate,
  } = useAppContext()

  useEffect(() => {
    if (!product) return
    const onKey = (e) => {
      if (e.key === 'Escape') setQuickViewProduct(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [product, setQuickViewProduct])

  if (!product) return null

  const saved = isFavorite(product._id)
  const qty = cartItems[product._id] || 0
  const freshness = getProductFreshnessMeta(product)
  const savings = product.price > product.offerPrice ? product.price - product.offerPrice : 0
  const discount = savings > 0 ? Math.round((savings / product.price) * 100) : 0

  return (
    <div
      onClick={() => setQuickViewProduct(null)}
      className="fixed inset-0 z-50 bg-gray-950/55 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        role="dialog"
        aria-label={`Quick view ${product.name}`}
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-in relative w-full max-w-2xl rounded-3xl bg-white border border-gray-200/80 shadow-2xl overflow-hidden grid sm:grid-cols-2"
      >
        <button
          type="button"
          aria-label="Close quick view"
          onClick={() => setQuickViewProduct(null)}
          className="absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-full bg-white/90 hover:bg-gray-100 text-gray-500 hover:text-gray-900 flex items-center justify-center text-lg shadow-xs cursor-pointer transition"
        >
          ×
        </button>

        {/* Image Stage */}
        <div className="relative bg-gray-50 p-6 sm:p-8 flex items-center justify-center min-h-[220px] sm:min-h-[340px]">
          {discount > 0 && product.inStock && (
            <span className="absolute top-4 left-4 px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-xs font-semibold">
              {discount}% OFF
            </span>
          )}
          <img
            src={product.image[0]}
            alt={product.name}
            className="max-h-56 sm:max-h-64 w-auto object-contain"
          />
        </div>

        {/* Info Column */}
        <div className="p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold uppercase tracking-wide">
              {product.category}
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 leading-snug pr-6">
              {product.name}
            </h2>
            {product.packSize && (
              <p className="text-xs text-gray-500">
                {[product.brand, `${product.packSize} ${product.unit}`].filter(Boolean).join(' · ')}
              </p>
            )}
            <Rating product={product} />

            <div className="flex items-baseline gap-2.5 pt-1">
              <span className="text-2xl font-bold text-gray-900 tabular-nums">
                {currency}{product.offerPrice}
              </span>
              {savings > 0 && (
                <>
                  <span className="text-sm text-gray-400 line-through tabular-nums">
                    {currency}{product.price}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[11px] font-semibold">
                    Save {currency}{savings}
                  </span>
                </>
              )}
            </div>

            <div className="rounded-xl bg-emerald-50/60 border border-emerald-100 p-3 text-xs space-y-1">
              <p className="font-semibold text-emerald-900">✓ {freshness.shelfLife}</p>
              <p className="text-gray-600">{freshness.storage}</p>
            </div>

            {product.description?.length > 0 && (
              <ul className="list-disc ml-4 text-xs text-gray-600 space-y-1">
                {product.description.slice(0, 2).map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="space-y-2.5 pt-2 border-t border-gray-100">
            <div className="flex items-center gap-2">
              {!product.inStock ? (
                <span className="flex-1 text-center py-2.5 rounded-xl bg-gray-100 text-gray-400 text-sm font-semibold">
                  Out of stock
                </span>
              ) : !qty ? (
                <button
                  type="button"
                  onClick={() => addToCart(product._id)}
                  className="flex-1 py-2.5 rounded-xl bg-primary hover:bg-primary-dull text-white text-sm font-semibold transition cursor-pointer shadow-xs"
                >
                  Add to Basket
                </button>
              ) : (
                <div className="flex-1 flex items-center justify-between bg-primary text-white h-10 rounded-xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => removeFromCart(product._id)}
                    className="px-4 h-full hover:bg-primary-dull font-bold cursor-pointer"
                  >
                    −
                  </button>
                  <span className="font-semibold text-sm tabular-nums">{qty} in basket</span>
                  <button
                    type="button"
                    disabled={qty >= (product.stock ?? 999)}
                    onClick={() => addToCart(product._id)}
                    className="px-4 h-full hover:bg-primary-dull disabled:opacity-40 font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
              )}

              <button
                type="button"
                aria-label={saved ? 'Remove from saved' : 'Save item'}
                onClick={() => toggleFavorite(product._id)}
                className={`p-2.5 rounded-xl border transition cursor-pointer ${
                  saved
                    ? 'bg-rose-50 border-rose-200 text-rose-500'
                    : 'bg-white border-gray-200 text-gray-500 hover:text-rose-500'
                }`}
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setQuickViewProduct(null)
                navigate(`/products/${product.category.toLowerCase()}/${product._id}`)
              }}
              className="w-full text-center text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
            >
              View full details & reviews →
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
