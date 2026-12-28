import Rating from "./Rating";
import { assets } from "../assets/assets";
import { useAppContext } from "../context/AppContext";

const ProductCard = ({ product }) => {
    const {
      currency, addToCart, removeFromCart, cartItems, navigate,
      isFavorite, toggleFavorite, setQuickViewProduct,
    } = useAppContext()

    if (!product) return null

    const saved = isFavorite(product._id)
    const discount = product.price > product.offerPrice
      ? Math.round(((product.price - product.offerPrice) / product.price) * 100)
      : 0

    const qty = cartItems[product._id] || 0
    const isLowStock = product.inStock && product.stock != null && product.lowStockThreshold != null && product.stock <= product.lowStockThreshold

    return (
        <article
          onClick={() => { navigate(`/products/${product.category.toLowerCase()}/${product._id}`); scrollTo(0, 0) }}
          className="group flex flex-col h-full border border-gray-200/80 hover:border-emerald-300/80 rounded-2xl p-3 sm:p-3.5 bg-white hover:shadow-lg hover:shadow-gray-900/[0.04] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer min-w-0 w-full"
        >
            {/* Image Stage */}
            <div className="relative flex items-center justify-center h-36 sm:h-44 rounded-xl bg-gray-50/90 overflow-hidden p-3">
                {discount > 0 && product.inStock && (
                  <span className="absolute top-2 left-2 z-10 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[11px] font-semibold tracking-wide shadow-2xs">
                    {discount}% OFF
                  </span>
                )}
                <div className="absolute top-2 right-2 z-10 flex flex-col gap-1.5">
                  <button
                    type="button"
                    aria-label={saved ? `Remove ${product.name} from saved items` : `Save ${product.name}`}
                    aria-pressed={saved}
                    onClick={(e) => { e.stopPropagation(); toggleFavorite(product._id) }}
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition cursor-pointer shadow-2xs ${
                      saved
                        ? 'bg-rose-50 text-rose-500 border border-rose-200'
                        : 'bg-white/90 text-gray-400 hover:text-rose-500 border border-gray-200/80'
                    }`}
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    aria-label={`Quick view ${product.name}`}
                    title="Quick View"
                    onClick={(e) => { e.stopPropagation(); setQuickViewProduct(product) }}
                    className="w-8 h-8 rounded-full bg-white/90 text-gray-500 hover:text-emerald-700 border border-gray-200/80 flex items-center justify-center transition opacity-100 sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer shadow-2xs"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </button>
                </div>
                {!product.inStock ? (
                  <span className="absolute bottom-2 left-2 z-10 px-2 py-0.5 rounded-full bg-gray-800/85 text-white text-[11px] font-medium">
                    Sold out
                  </span>
                ) : isLowStock ? (
                  <span className="absolute bottom-2 left-2 z-10 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-medium">
                    Only {product.stock} left
                  </span>
                ) : null}

                <img
                  className={`max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-108 ${!product.inStock ? 'opacity-50 grayscale' : ''}`}
                  src={product.image[0]}
                  alt={product.name}
                  loading="lazy"
                />
            </div>

            {/* Content */}
            <div className="flex flex-col flex-1 pt-3 text-sm">
                <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400">{product.category}</p>
                <h3 className="text-gray-900 font-semibold text-base leading-snug line-clamp-1 mt-0.5 group-hover:text-emerald-700 transition-colors">
                  {product.name}
                </h3>
                {product.packSize && (
                  <p className="text-xs text-gray-500 truncate mt-0.5">
                    {[product.brand, product.packSize + ' ' + product.unit].filter(Boolean).join(' · ')}
                  </p>
                )}

                <div className="mt-1.5">
                  <Rating product={product} compact />
                </div>

                {/* Price & Action */}
                <div className="flex items-end justify-between gap-2 mt-auto pt-3">
                    <div className="flex flex-col leading-tight">
                        <span className="text-base sm:text-lg font-bold text-gray-900 tabular-nums">
                          {currency}{product.offerPrice}
                        </span>
                        {product.price > product.offerPrice && (
                          <span className="text-gray-400 text-xs line-through tabular-nums">
                            {currency}{product.price}
                          </span>
                        )}
                    </div>

                    <div onClick={(e) => e.stopPropagation()} className="shrink-0">
                        {!product.inStock ? (
                          <span className="text-xs font-medium text-gray-400">Unavailable</span>
                        ) : !qty ? (
                          <button
                            type="button"
                            className="flex items-center justify-center gap-1.5 bg-emerald-50 hover:bg-primary text-primary hover:text-white border border-emerald-200 hover:border-primary px-3 sm:px-3.5 h-9 rounded-xl text-xs sm:text-sm font-semibold transition-all active:scale-95 cursor-pointer group/btn"
                            onClick={() => addToCart(product._id)}
                          >
                            <img src={assets.cart_icon} alt="" className="w-3.5 h-3.5 group-hover/btn:brightness-0 group-hover/btn:invert transition" />
                            Add
                          </button>
                        ) : (
                          <div className="flex items-center justify-between bg-primary text-white h-9 rounded-xl select-none shadow-xs overflow-hidden">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() => removeFromCart(product._id)}
                              className="cursor-pointer px-2.5 h-full hover:bg-primary-dull transition font-semibold text-base"
                            >
                              −
                            </button>
                            <span className="w-6 text-center text-xs sm:text-sm font-semibold tabular-nums">{qty}</span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              disabled={qty >= (product.stock ?? 999)}
                              onClick={() => addToCart(product._id)}
                              className="cursor-pointer px-2.5 h-full hover:bg-primary-dull disabled:opacity-40 transition font-semibold text-base"
                            >
                              +
                            </button>
                          </div>
                        )}
                    </div>
                </div>
            </div>
        </article>
    );
};

export default ProductCard;
