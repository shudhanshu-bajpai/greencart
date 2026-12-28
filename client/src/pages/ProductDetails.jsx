import { useEffect, useState } from "react";
import { useAppContext } from "../context/AppContext";
import { Link, useParams } from "react-router-dom";
import Rating from "../components/Rating";
import Reviews from "../components/Reviews";
import ProductCarousel from "../components/ProductCarousel";
import { getProductFreshnessMeta } from "../data/recipes";

const ProductDetails = () => {
    const { products, navigate, currency, addToCart, isFavorite, toggleFavorite, trackViewed } = useAppContext()
    const { id } = useParams()

    const [thumbnail, setThumbnail] = useState(null)

    const product = products.find((item) => item._id === id)
    const relatedProducts = products
      .filter((p) => p.inStock && p._id !== id && p.category === product?.category)
      .slice(0, 10)

    useEffect(() => {
        setThumbnail(product?.image[0] ? product.image[0] : null)
        if (product?._id) trackViewed(product._id)
    }, [product, trackViewed])

    if (!product) return null

    const saved = isFavorite(product._id)
    const freshness = getProductFreshnessMeta(product)

    const savings = product.price > product.offerPrice ? product.price - product.offerPrice : 0
    const discount = savings > 0 ? Math.round((savings / product.price) * 100) : 0
    const isLowStock = product.inStock && product.stock != null && product.lowStockThreshold != null && product.stock <= product.lowStockThreshold

    return (
        <div className="mt-8 sm:mt-10">
            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-gray-500">
                <Link to="/" className="hover:text-emerald-700 transition">Home</Link>
                <span className="text-gray-300">/</span>
                <Link to="/products" className="hover:text-emerald-700 transition">Products</Link>
                <span className="text-gray-300">/</span>
                <Link to={`/products/${product.category.toLowerCase()}`} className="hover:text-emerald-700 transition">
                  {product.category}
                </Link>
                <span className="text-gray-300">/</span>
                <span className="text-gray-900 font-medium">{product.name}</span>
            </nav>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-14 mt-6 items-start">
                {/* Gallery */}
                <div className="flex flex-col-reverse sm:flex-row gap-3.5">
                    {product.image.length > 1 && (
                      <div className="flex sm:flex-col gap-2.5 overflow-x-auto no-scrollbar">
                        {product.image.map((image, index) => (
                          <button
                            type="button"
                            key={index}
                            onClick={() => setThumbnail(image)}
                            className={`w-18 h-18 sm:w-20 sm:h-20 shrink-0 rounded-xl bg-gray-50 p-1.5 border transition cursor-pointer overflow-hidden ${
                              thumbnail === image
                                ? 'border-primary ring-2 ring-primary/20'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <img src={image} alt={`Thumbnail ${index + 1}`} className="w-full h-full object-contain" />
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="relative flex-1 bg-gray-50/90 border border-gray-200/80 rounded-2xl p-6 sm:p-10 flex items-center justify-center min-h-[300px] sm:min-h-[400px]">
                        {discount > 0 && product.inStock && (
                          <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-semibold shadow-xs">
                            {discount}% OFF
                          </span>
                        )}
                        <img
                          src={thumbnail}
                          alt={product.name}
                          className="max-h-72 sm:max-h-88 w-auto object-contain"
                        />
                    </div>
                </div>

                {/* Details */}
                <div className="text-sm">
                    <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold uppercase tracking-wide">
                      {product.category}
                    </span>

                    <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-gray-900 mt-3">
                      {product.name}
                    </h1>

                    {product.packSize && (
                      <p className="mt-1.5 text-sm text-gray-500">
                        {[product.brand, product.packSize + ' ' + product.unit].filter(Boolean).join(' · ')}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 mt-3">
                      <Rating product={product} />
                      <span className="text-gray-200">|</span>
                      {!product.inStock ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 text-xs font-semibold">
                          Out of stock
                        </span>
                      ) : isLowStock ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 text-xs font-semibold">
                          Only {product.stock} packs left
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          In stock
                        </span>
                      )}
                    </div>

                    {/* Pricing Box */}
                    <div className="mt-6 p-4 sm:p-5 rounded-2xl bg-gray-50/90 border border-gray-200/70">
                        <div className="flex items-baseline gap-3 flex-wrap">
                          <span className="text-3xl font-bold text-gray-900 tabular-nums">
                            {currency}{product.offerPrice}
                          </span>
                          {savings > 0 && (
                            <>
                              <span className="text-base text-gray-400 line-through tabular-nums">
                                {currency}{product.price}
                              </span>
                              <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-xs font-semibold">
                                Save {currency}{savings}
                              </span>
                            </>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 mt-1.5">2% tax added at checkout · Free delivery</p>
                    </div>

                    <div className="mt-6">
                      <h2 className="text-base font-semibold text-gray-900">About this product</h2>
                      <ul className="mt-2.5 space-y-1.5 text-gray-600 list-disc ml-5 leading-relaxed">
                          {product.description.map((desc, index) => (
                              <li key={index}>{desc}</li>
                          ))}
                      </ul>
                    </div>

                    {/* Freshness & Transparency Card */}
                    <div className="mt-6 p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100/90 space-y-2.5">
                      <div className="flex flex-wrap gap-1.5">
                        {freshness.badges.map((b) => (
                          <span key={b} className="px-2.5 py-0.5 rounded-full bg-white border border-emerald-200/70 text-emerald-800 text-[11px] font-semibold">
                            ✓ {b}
                          </span>
                        ))}
                      </div>
                      <div className="grid sm:grid-cols-2 gap-2.5 pt-1 text-xs">
                        <div>
                          <p className="text-gray-400 font-medium">Shelf Life</p>
                          <p className="font-semibold text-gray-800 mt-0.5">{freshness.shelfLife}</p>
                        </div>
                        <div>
                          <p className="text-gray-400 font-medium">Sourcing</p>
                          <p className="font-semibold text-gray-800 mt-0.5">{freshness.origin}</p>
                        </div>
                        <div className="sm:col-span-2">
                          <p className="text-gray-400 font-medium">Storage Tip</p>
                          <p className="text-gray-700 mt-0.5">{freshness.storage}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center mt-8 gap-3 text-base">
                        <button
                          disabled={!product.inStock}
                          onClick={() => addToCart(product._id)}
                          className="disabled:opacity-50 flex-1 py-3.5 rounded-xl cursor-pointer font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 active:scale-[0.99] transition"
                        >
                            Add to Cart
                        </button>
                        <button
                          disabled={!product.inStock}
                          onClick={() => { if (addToCart(product._id)) navigate("/cart") }}
                          className="disabled:opacity-50 flex-1 py-3.5 rounded-xl cursor-pointer font-semibold bg-primary text-white hover:bg-primary-dull active:scale-[0.99] transition shadow-md shadow-emerald-600/20"
                        >
                            Buy Now
                        </button>
                        <button
                          type="button"
                          aria-label={saved ? 'Remove from saved items' : 'Save to favorites'}
                          aria-pressed={saved}
                          onClick={() => toggleFavorite(product._id)}
                          className={`p-3.5 rounded-xl border transition cursor-pointer shrink-0 ${
                            saved
                              ? 'bg-rose-50 border-rose-200 text-rose-500'
                              : 'bg-white border-gray-200 text-gray-500 hover:border-rose-200 hover:text-rose-500'
                          }`}
                        >
                          <svg className="w-5 h-5" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                          </svg>
                        </button>
                    </div>
                </div>
            </div>

            <Reviews key={id} product={product} />

            <ProductCarousel
              title="Related Products"
              subtitle={`More fresh picks from ${product.category}`}
              products={relatedProducts}
              viewAllTo={`/products/${product.category.toLowerCase()}`}
              viewAllLabel="See all →"
            />
        </div>
    )
}

export default ProductDetails
