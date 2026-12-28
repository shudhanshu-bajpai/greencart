import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAppContext } from '../context/AppContext'
import { RECIPES, resolveRecipeProduct } from '../data/recipes'

const FILTER_TAGS = ['All', 'High Protein', 'Quick', 'Breakfast', 'Dinner', 'Vegetarian']

const KITCHEN_STAPLES = [
  { key: 'spinach', label: 'Spinach / Palak' },
  { key: 'paneer', label: 'Paneer' },
  { key: 'potato', label: 'Potatoes' },
  { key: 'tomato', label: 'Tomatoes' },
  { key: 'onion', label: 'Onions' },
  { key: 'egg', label: 'Eggs' },
  { key: 'milk', label: 'Milk' },
  { key: 'toor dal', label: 'Toor Dal' },
  { key: 'basmati rice', label: 'Basmati Rice' },
  { key: 'brown bread', label: 'Brown Bread' },
  { key: 'cauliflower', label: 'Cauliflower' },
  { key: 'quinoa', label: 'Quinoa' },
  { key: 'oats', label: 'Oats' },
  { key: 'banana', label: 'Bananas' },
  { key: 'ginger', label: 'Ginger' },
  { key: 'coriander', label: 'Coriander' },
]

function ingredientOwnedByKitchen(ing, kitchenSet) {
  if (!kitchenSet.size) return false
  const hay = `${ing.productName} ${ing.fallback || ''} ${ing.label}`.toLowerCase()
  for (const k of kitchenSet) {
    if (hay.includes(k)) return true
  }
  return false
}

export default function Recipes() {
  const { products, currency, cartItems, saveCart, setCartDrawerOpen } = useAppContext()
  const [searchParams, setSearchParams] = useSearchParams()
  const [activeTag, setActiveTag] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [kitchenOwned, setKitchenOwned] = useState([])
  const [showKitchen, setShowKitchen] = useState(false)
  const [servings, setServings] = useState(2)
  const [excluded, setExcluded] = useState({})

  const kitchenSet = useMemo(() => new Set(kitchenOwned), [kitchenOwned])

  const toggleKitchenItem = (key) => {
    setKitchenOwned((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    )
  }

  const filteredRecipes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = RECIPES.filter((r) => {
      if (activeTag !== 'All' && !r.tags.includes(activeTag)) return false
      if (!q) return true
      return (
        r.title.toLowerCase().includes(q) ||
        r.tagline.toLowerCase().includes(q) ||
        r.tags.some((t) => t.toLowerCase().includes(q)) ||
        r.ingredients.some(
          (ing) =>
            ing.productName.toLowerCase().includes(q) ||
            ing.label.toLowerCase().includes(q) ||
            (ing.fallback && ing.fallback.toLowerCase().includes(q))
        )
      )
    }).map((r) => {
      const ownedCount = r.ingredients.filter((ing) => ingredientOwnedByKitchen(ing, kitchenSet)).length
      return {
        ...r,
        _ownedCount: ownedCount,
        _missingCount: r.ingredients.length - ownedCount,
        _matchPct: kitchenSet.size ? Math.round((ownedCount / r.ingredients.length) * 100) : 0,
      }
    })

    if (kitchenSet.size > 0) {
      return [...list].sort((a, b) => b._matchPct - a._matchPct || a._missingCount - b._missingCount)
    }
    return list
  }, [activeTag, searchQuery, kitchenSet])

  const selectedId = searchParams.get('dish')
  const selectedRecipe =
    filteredRecipes.find((r) => r.id === selectedId) || filteredRecipes[0] || null

  const scale = selectedRecipe ? servings / (selectedRecipe.defaultServings || 2) : 1

  const resolvedIngredients = useMemo(() => {
    if (!selectedRecipe) return []
    return selectedRecipe.ingredients.map((ing) => {
      const product = resolveRecipeProduct(ing, products)
      const scaledQty = Math.max(1, Math.ceil(ing.qtyPer2 * scale))
      const key = `${selectedRecipe.id}:${ing.productName}`
      const ownedInKitchen = ingredientOwnedByKitchen(ing, kitchenSet)
      const checked =
        excluded[key] !== undefined ? !excluded[key] : !ing.pantryStaple && !ownedInKitchen
      return { ...ing, key, product, scaledQty, checked, ownedInKitchen }
    })
  }, [selectedRecipe, products, scale, excluded, kitchenSet])

  const checkedItems = resolvedIngredients.filter((i) => i.checked && i.product?.inStock)
  const totalCost = checkedItems.reduce(
    (sum, i) => sum + (i.product?.offerPrice || 0) * i.scaledQty,
    0
  )

  function toggleIngredient(key, currentlyChecked) {
    setExcluded((prev) => ({ ...prev, [key]: currentlyChecked }))
  }

  function addRecipeToCart() {
    if (!checkedItems.length) {
      toast.error('Select at least one available ingredient')
      return
    }
    const next = { ...cartItems }
    for (const item of checkedItems) {
      const id = item.product._id
      const limit = item.product.stock ?? 999
      next[id] = Math.min(limit, (next[id] || 0) + item.scaledQty)
    }
    saveCart(next)
    toast.success(`Added ${checkedItems.length} ingredients for ${selectedRecipe.title}!`)
    setCartDrawerOpen(true)
  }

  return (
    <main className="max-w-6xl mx-auto my-8 sm:my-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold uppercase tracking-wider mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
            Cook & Shop · Recipe-to-Cart
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-gray-900">
            Pick a Dish, Shop Every Ingredient in One Tap
          </h1>
          <p className="mt-2 text-sm sm:text-base text-gray-600">
            Scale servings, uncheck pantry staples you already own, and add the exact fresh ingredients straight to your basket.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowKitchen((v) => !v)}
          className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold border transition cursor-pointer shrink-0 flex items-center gap-2 ${
            showKitchen || kitchenOwned.length > 0
              ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
              : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
          }`}
        >
          <span>What’s in My Kitchen?</span>
          {kitchenOwned.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-white/25 text-[11px]">
              {kitchenOwned.length}
            </span>
          )}
        </button>
      </div>

      {/* What's in My Kitchen Ingredient Matcher */}
      {showKitchen && (
        <section className="rounded-2xl bg-emerald-50/70 border border-emerald-100 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-gray-900">Select ingredients you already have at home</h2>
              <p className="text-xs text-gray-600">
                We’ll rank recipes by highest match and automatically uncheck items you already own so you buy only what’s missing.
              </p>
            </div>
            {kitchenOwned.length > 0 && (
              <button
                type="button"
                onClick={() => setKitchenOwned([])}
                className="text-xs font-semibold text-emerald-800 underline cursor-pointer"
              >
                Clear ({kitchenOwned.length})
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {KITCHEN_STAPLES.map((item) => {
              const selected = kitchenSet.has(item.key)
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => toggleKitchenItem(item.key)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                    selected
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                      : 'bg-white text-gray-700 border-gray-200 hover:border-emerald-300'
                  }`}
                >
                  {selected ? '✓ ' : '+ '}
                  {item.label}
                </button>
              )
            })}
          </div>
        </section>
      )}

      {/* Search & Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 border border-gray-200 bg-gray-50/70 focus-within:bg-white focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/15 px-4 rounded-full w-full md:w-96 transition">
          <svg className="w-4 h-4 text-gray-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search dish or ingredient (e.g. paneer, palak, egg)..."
            className="py-2.5 w-full bg-transparent outline-none text-sm text-gray-800 placeholder-gray-400"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Clear recipe search"
              onClick={() => setSearchQuery('')}
              className="text-gray-400 hover:text-gray-700 cursor-pointer text-lg leading-none px-0.5"
            >
              ×
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {FILTER_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setActiveTag(tag)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition cursor-pointer ${
                activeTag === tag
                  ? 'bg-primary text-white shadow-xs'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200/80'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split Studio */}
      {!selectedRecipe ? (
        <div className="py-16 px-6 rounded-3xl bg-gray-50 border border-gray-200/70 text-center max-w-lg mx-auto">
          <p className="text-lg font-semibold text-gray-900">No recipes matched “{searchQuery}”</p>
          <p className="mt-1 text-sm text-gray-500">Try searching for paneer, dal, eggs, quinoa, or reset your filters.</p>
          <button
            type="button"
            onClick={() => { setSearchQuery(''); setActiveTag('All') }}
            className="mt-5 px-6 py-2.5 rounded-full bg-primary hover:bg-primary-dull text-white text-sm font-semibold transition cursor-pointer"
          >
            Reset search
          </button>
        </div>
      ) : (
      <div className="grid lg:grid-cols-[1fr_1.35fr] gap-8 items-start">
        {/* Left: Recipe Cards List */}
        <div className="space-y-3">
          {filteredRecipes.map((recipe) => {
            const isSelected = recipe.id === selectedRecipe.id
            const previewImgs = recipe.ingredients
              .slice(0, 3)
              .map((ing) => resolveRecipeProduct(ing, products)?.image?.[0])
              .filter(Boolean)

            return (
              <button
                key={recipe.id}
                type="button"
                onClick={() => {
                  setSearchParams({ dish: recipe.id }, { replace: true })
                  setServings(recipe.defaultServings || 2)
                }}
                className={`w-full text-left p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'border-emerald-500 bg-emerald-50/40 shadow-md shadow-emerald-900/[0.04]'
                    : 'border-gray-200/80 bg-white hover:border-emerald-300'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 text-[11px] font-semibold">
                        ⏱ {recipe.time}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-emerald-100/80 text-emerald-800 text-[11px] font-semibold">
                        {recipe.protein}
                      </span>
                      {kitchenSet.size > 0 && recipe._ownedCount > 0 && (
                        <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[11px] font-bold">
                          {recipe._matchPct}% match · {recipe._missingCount} missing
                        </span>
                      )}
                      <span className="text-[11px] text-gray-400">{recipe.calories}</span>
                    </div>
                    <h2 className="font-bold text-base text-gray-900">{recipe.title}</h2>
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">{recipe.tagline}</p>
                  </div>

                  {/* Mini Ingredient Stack */}
                  <div className="flex -space-x-2 shrink-0 pt-1">
                    {previewImgs.map((src, i) => (
                      <div
                        key={i}
                        className="w-10 h-10 rounded-full bg-white border-2 border-white shadow-xs p-1 flex items-center justify-center overflow-hidden"
                      >
                        <img src={src} alt="" className="max-h-full max-w-full object-contain" />
                      </div>
                    ))}
                  </div>
                </div>
              </button>
            )
          })}
        </div>

        {/* Right: Active Recipe Builder */}
        <section className="rounded-3xl border border-gray-200/80 bg-white shadow-sm overflow-hidden lg:sticky lg:top-24">
          {/* Recipe Banner */}
          <div className={`bg-gradient-to-br ${selectedRecipe.accent} text-white p-6 sm:p-7`}>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-white/20">⏱ {selectedRecipe.time}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/20">{selectedRecipe.protein}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/20">{selectedRecipe.calories}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">{selectedRecipe.title}</h2>
            <p className="text-sm text-white/85 mt-1.5">{selectedRecipe.tagline}</p>

            {/* Servings Scaler */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/20">
              <span className="text-xs font-semibold uppercase tracking-wider text-white/85">
                Scale Servings
              </span>
              <div className="inline-flex items-center gap-1 bg-white/15 p-1 rounded-full">
                {[2, 4, 6].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setServings(n)}
                    className={`px-3.5 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                      servings === n ? 'bg-white text-gray-900 shadow-xs' : 'text-white hover:bg-white/15'
                    }`}
                  >
                    {n} servings
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Ingredient Checklist */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
                  Ingredients ({checkedItems.length} selected)
                </h3>
                <span className="text-xs text-gray-400">Uncheck what you already own</span>
              </div>

              <ul className="divide-y divide-gray-100">
                {resolvedIngredients.map((item) => (
                  <li key={item.key} className="py-3 flex items-center gap-3.5">
                    <input
                      type="checkbox"
                      checked={item.checked}
                      disabled={!item.product?.inStock}
                      onChange={() => toggleIngredient(item.key, item.checked)}
                      className="w-4 h-4 accent-emerald-600 rounded cursor-pointer shrink-0"
                    />
                    {item.product && (
                      <div className="w-11 h-11 rounded-xl bg-gray-50 border border-gray-100 p-1 flex items-center justify-center shrink-0">
                        <img
                          src={item.product.image[0]}
                          alt={item.product.name}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-semibold truncate ${item.checked ? 'text-gray-900' : 'text-gray-400 line-through'}`}>
                        {item.product?.name || item.productName}
                      </p>
                      <p className="text-xs text-gray-500">
                        {item.label}
                        {item.ownedInKitchen && (
                          <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold">
                            In your kitchen
                          </span>
                        )}
                        {item.pantryStaple && !item.ownedInKitchen && (
                          <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-500 font-medium">
                            Pantry staple
                          </span>
                        )}
                      </p>
                    </div>
                    {item.product ? (
                      <div className="text-right shrink-0">
                        <p className={`text-sm font-bold tabular-nums ${item.checked ? 'text-gray-900' : 'text-gray-400'}`}>
                          {currency}{(item.product.offerPrice * item.scaledQty).toFixed(0)}
                        </p>
                        <p className="text-[11px] text-gray-400">Qty {item.scaledQty}</p>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400">Unavailable</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* Quick Cooking Steps */}
            <div className="pt-4 border-t border-gray-100">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">
                Quick 3-Step Method
              </h3>
              <ol className="space-y-2.5 text-xs sm:text-sm text-gray-600">
                {selectedRecipe.steps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Sticky Action Footer */}
            <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-gray-500">Selected ingredients ({servings} servings)</p>
                <p className="text-2xl font-bold text-gray-900 tabular-nums">
                  {currency}{totalCost.toFixed(0)}
                </p>
              </div>
              <button
                type="button"
                disabled={!checkedItems.length}
                onClick={addRecipeToCart}
                className="px-7 py-3.5 rounded-xl bg-primary hover:bg-primary-dull active:scale-[0.99] disabled:opacity-50 text-white text-sm font-semibold transition cursor-pointer shadow-md shadow-emerald-600/20"
              >
                Add {checkedItems.length} Ingredients to Basket →
              </button>
            </div>
          </div>
        </section>
      </div>
      )}
    </main>
  )
}
