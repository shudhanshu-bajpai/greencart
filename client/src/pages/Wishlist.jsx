import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAppContext } from '../context/AppContext'
import ProductCard from '../components/ProductCard'

export default function Wishlist() {
  const { products, favorites, cartItems, saveCart, setCartDrawerOpen } = useAppContext()

  const savedProducts = favorites
    .map((id) => products.find((p) => p._id === id))
    .filter(Boolean)

  function addAllToCart() {
    const inStock = savedProducts.filter((p) => p.inStock)
    if (!inStock.length) {
      toast.error('No in-stock saved items to add')
      return
    }
    const next = { ...cartItems }
    for (const p of inStock) {
      next[p._id] = Math.min(p.stock ?? 999, (next[p._id] || 0) + 1)
    }
    saveCart(next)
    toast.success(`Added ${inStock.length} saved items to your basket`)
    setCartDrawerOpen(true)
  }

  return (
    <section className="mt-10 sm:mt-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-gray-200/80">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
            Saved Items
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {savedProducts.length} {savedProducts.length === 1 ? 'favorite' : 'favorites'} saved for quick re-ordering
          </p>
        </div>

        {savedProducts.length > 0 && (
          <button
            type="button"
            onClick={addAllToCart}
            className="px-5 py-2.5 rounded-full bg-primary hover:bg-primary-dull text-white text-sm font-semibold transition cursor-pointer shadow-xs shrink-0"
          >
            Add all to basket
          </button>
        )}
      </div>

      {savedProducts.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-5 mt-6">
          {savedProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      ) : (
        <div className="my-16 py-16 px-6 rounded-3xl bg-gray-50/90 border border-gray-200/70 text-center max-w-lg mx-auto">
          <p className="text-lg font-semibold text-gray-900">No saved items yet</p>
          <p className="mt-1.5 text-sm text-gray-500">
            Tap the heart icon on any product to save your everyday favorites here.
          </p>
          <Link
            to="/products"
            className="inline-block mt-5 px-6 py-2.5 rounded-full bg-primary hover:bg-primary-dull text-white text-sm font-semibold transition"
          >
            Explore products
          </Link>
        </div>
      )}
    </section>
  )
}
