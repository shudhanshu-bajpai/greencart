import { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
import { getSmartCartPairings } from '../data/recipes'

const FREE_DELIVERY_THRESHOLD = 199

export default function CartDrawer() {
  const {
    cartDrawerOpen,
    setCartDrawerOpen,
    cartItems,
    products,
    currency,
    addToCart,
    removeFromCart,
    updateCartItem,
    navigate,
  } = useAppContext()

  useEffect(() => {
    if (!cartDrawerOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') setCartDrawerOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [cartDrawerOpen, setCartDrawerOpen])

  const entries = useMemo(
    () =>
      Object.entries(cartItems)
        .map(([id, qty]) => ({ id, qty, product: products.find((p) => p._id === id) }))
        .filter((e) => e.qty > 0),
    [cartItems, products]
  )

  const subtotal = entries.reduce((sum, e) => sum + (e.product?.offerPrice || 0) * e.qty, 0)
  const mrpTotal = entries.reduce((sum, e) => sum + (e.product?.price || 0) * e.qty, 0)
  const totalSavings = Math.max(0, mrpTotal - subtotal)
  const itemCount = entries.reduce((sum, e) => sum + e.qty, 0)
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal)
  const progressPct = Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100))
  const pairings = useMemo(() => getSmartCartPairings(cartItems, products), [cartItems, products])

  if (!cartDrawerOpen) return null

  return (
    <div
      onClick={() => setCartDrawerOpen(false)}
      className="fixed inset-0 z-50 bg-gray-950/45 backdrop-blur-xs flex justify-end"
    >
      <aside
        role="dialog"
        aria-label="Quick shopping cart"
        onClick={(e) => e.stopPropagation()}
        className="animate-drawer-in w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-200/80 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Your Basket</h2>
            <p className="text-xs text-gray-500">
              {itemCount} {itemCount === 1 ? 'item' : 'items'} · 30 min express delivery
            </p>
          </div>
          <button
            type="button"
            aria-label="Close cart drawer"
            onClick={() => setCartDrawerOpen(false)}
            className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-800 hover:bg-gray-100 transition cursor-pointer text-xl"
          >
            ×
          </button>
        </div>

        {/* Free Delivery Progress Bar */}
        {entries.length > 0 && (
          <div className="px-5 py-3 bg-emerald-50/70 border-b border-emerald-100">
            <div className="flex items-center justify-between text-xs font-medium text-emerald-900 mb-1.5">
              {remainingForFree > 0 ? (
                <span>
                  Add <strong className="font-bold">{currency}{remainingForFree.toFixed(0)}</strong> more for Free Express Delivery
                </span>
              ) : (
                <span className="font-semibold text-emerald-800">
                  ✓ You unlocked Free Express Delivery!
                </span>
              )}
              <span className="tabular-nums text-emerald-700">{progressPct}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-emerald-100 overflow-hidden">
              <div
                className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-3 divide-y divide-gray-100">
          {entries.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center text-2xl mb-3">
                🛒
              </div>
              <p className="font-semibold text-gray-900">Your basket is empty</p>
              <p className="text-xs text-gray-500 mt-1 max-w-xs">
                Add fresh veggies, dairy, or kitchen staples — or speak your grocery list with Smart List.
              </p>
              <div className="flex gap-2.5 mt-5">
                <button
                  type="button"
                  onClick={() => {
                    setCartDrawerOpen(false)
                    navigate('/products')
                  }}
                  className="px-4 py-2 rounded-full bg-primary hover:bg-primary-dull text-white text-xs font-semibold transition cursor-pointer"
                >
                  Browse Store
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCartDrawerOpen(false)
                    navigate('/smart-list')
                  }}
                  className="px-4 py-2 rounded-full bg-emerald-50 text-emerald-800 hover:bg-emerald-100 text-xs font-semibold transition cursor-pointer"
                >
                  Try Smart List
                </button>
              </div>
            </div>
          ) : (
            entries.map(({ id, qty, product }) => (
              <div key={id} className="py-3.5 flex items-center gap-3.5">
                {product && (
                  <div
                    onClick={() => {
                      setCartDrawerOpen(false)
                      navigate(`/products/${product.category.toLowerCase()}/${product._id}`)
                    }}
                    className="w-15 h-15 rounded-xl bg-gray-50 border border-gray-100 p-1.5 flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <img
                      src={product.image[0]}
                      alt={product.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-gray-900 truncate">
                    {product?.name || 'Product'}
                  </p>
                  {product?.packSize && (
                    <p className="text-xs text-gray-500">
                      {product.packSize} {product.unit}
                    </p>
                  )}
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-sm font-bold text-gray-900 tabular-nums">
                      {currency}{((product?.offerPrice || 0) * qty).toFixed(0)}
                    </span>
                    {product && product.price > product.offerPrice && (
                      <span className="text-xs text-gray-400 line-through tabular-nums">
                        {currency}{(product.price * qty).toFixed(0)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <div className="flex items-center bg-primary text-white h-8 rounded-lg overflow-hidden select-none">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => removeFromCart(id)}
                      className="px-2.5 h-full hover:bg-primary-dull cursor-pointer font-semibold"
                    >
                      −
                    </button>
                    <span className="w-6 text-center text-xs font-semibold tabular-nums">{qty}</span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      disabled={qty >= (product?.stock ?? 999)}
                      onClick={() => addToCart(id)}
                      className="px-2.5 h-full hover:bg-primary-dull disabled:opacity-40 cursor-pointer font-semibold"
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateCartItem(id, 0)}
                    className="text-[11px] text-gray-400 hover:text-red-600 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Smart Recipe-Completion Pairings */}
        {pairings.length > 0 && (
          <div className="px-5 py-3 border-t border-gray-100 bg-white space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
              Don’t forget · Smart Pairings
            </p>
            <div className="space-y-2">
              {pairings.map(({ product, reason }) => (
                <div
                  key={product._id}
                  className="flex items-center gap-2.5 p-2 rounded-xl bg-emerald-50/50 border border-emerald-100"
                >
                  <div className="w-10 h-10 rounded-lg bg-white p-1 flex items-center justify-center shrink-0">
                    <img src={product.image[0]} alt={product.name} className="max-h-full max-w-full object-contain" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-900 truncate">{product.name}</p>
                    <p className="text-[11px] text-emerald-800 truncate">{reason} · {currency}{product.offerPrice}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addToCart(product._id)}
                    className="px-2.5 py-1 rounded-lg bg-primary hover:bg-primary-dull text-white text-xs font-semibold transition cursor-pointer shrink-0"
                  >
                    + Add
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        {entries.length > 0 && (
          <div className="p-5 border-t border-gray-200/80 bg-gray-50/70 space-y-3">
            {totalSavings > 0 && (
              <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-100 text-xs font-semibold text-emerald-800 flex items-center justify-between">
                <span>Total MRP Savings</span>
                <span className="tabular-nums">− {currency}{totalSavings.toFixed(2)}</span>
              </div>
            )}
            <div className="flex items-center justify-between text-base font-bold text-gray-900">
              <span>Estimated Subtotal</span>
              <span className="tabular-nums">{currency}{subtotal.toFixed(2)}</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                to="/smart-list"
                onClick={() => setCartDrawerOpen(false)}
                className="text-center py-2.5 rounded-xl bg-white border border-gray-200 hover:border-emerald-300 text-gray-800 text-xs sm:text-sm font-semibold transition"
              >
                + Smart List
              </Link>
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false)
                  navigate('/cart')
                }}
                className="py-2.5 rounded-xl bg-primary hover:bg-primary-dull text-white text-xs sm:text-sm font-semibold transition shadow-sm shadow-emerald-600/20 cursor-pointer"
              >
                Checkout →
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  )
}
