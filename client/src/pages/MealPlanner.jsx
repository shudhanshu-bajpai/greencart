import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { useAppContext } from '../context/AppContext'
import { RECIPES, resolveRecipeProduct } from '../data/recipes'

const PLANNER_KEY = 'greencart_meal_planner_v1'
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const SLOTS = ['Breakfast', 'Lunch', 'Dinner']

const BALANCED_WEEK = {
  'Mon-Breakfast': 'morning-chai-breakfast',
  'Mon-Lunch': 'dal-tadka-rice',
  'Mon-Dinner': 'palak-paneer',
  'Tue-Breakfast': 'protein-omelette-toast',
  'Tue-Lunch': 'quinoa-power-bowl',
  'Tue-Dinner': 'aloo-gobhi-roti',
  'Wed-Breakfast': 'morning-chai-breakfast',
  'Wed-Dinner': 'dal-tadka-rice',
  'Thu-Breakfast': 'protein-omelette-toast',
  'Thu-Dinner': 'palak-paneer',
  'Fri-Lunch': 'quinoa-power-bowl',
  'Fri-Dinner': 'aloo-gobhi-roti',
  'Sat-Breakfast': 'protein-omelette-toast',
  'Sat-Dinner': 'palak-paneer',
  'Sun-Breakfast': 'morning-chai-breakfast',
  'Sun-Lunch': 'dal-tadka-rice',
}

export default function MealPlanner() {
  const { products, currency, cartItems, saveCart, setCartDrawerOpen } = useAppContext()
  const [plan, setPlan] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(PLANNER_KEY) || '{}')
    } catch {
      return {}
    }
  })
  const [skipPantry, setSkipPantry] = useState(true)

  useEffect(() => {
    try {
      localStorage.setItem(PLANNER_KEY, JSON.stringify(plan))
    } catch {
      // ignore
    }
  }, [plan])

  const assignSlot = (key, recipeId) => {
    setPlan((prev) => {
      const next = { ...prev }
      if (!recipeId) delete next[key]
      else next[key] = recipeId
      return next
    })
  }

  const plannedCount = Object.keys(plan).length

  // Aggregate & deduplicate ingredients across the entire week
  const weeklyBasket = useMemo(() => {
    const byProduct = new Map()

    for (const recipeId of Object.values(plan)) {
      const recipe = RECIPES.find((r) => r.id === recipeId)
      if (!recipe) continue
      for (const ing of recipe.ingredients) {
        if (skipPantry && ing.pantryStaple) continue
        const product = resolveRecipeProduct(ing, products)
        if (!product || !product.inStock) continue
        const existing = byProduct.get(product._id)
        if (existing) {
          existing.uses += 1
          // Smart pack consolidation: 1 pack covers up to 2 meals for staples/veggies
          existing.qty = Math.min(product.stock ?? 999, Math.ceil(existing.uses / 2))
        } else {
          byProduct.set(product._id, {
            product,
            uses: 1,
            qty: 1,
          })
        }
      }
    }

    return [...byProduct.values()].sort((a, b) => b.uses - a.uses)
  }, [plan, products, skipPantry])

  const weeklyTotal = weeklyBasket.reduce((s, i) => s + i.product.offerPrice * i.qty, 0)

  function syncWeekToCart() {
    if (!weeklyBasket.length) {
      toast.error('Plan at least one meal first')
      return
    }
    const next = { ...cartItems }
    for (const { product, qty } of weeklyBasket) {
      const limit = product.stock ?? 999
      next[product._id] = Math.min(limit, (next[product._id] || 0) + qty)
    }
    saveCart(next)
    toast.success(`Synced ${weeklyBasket.length} weekly groceries to your basket!`)
    setCartDrawerOpen(true)
  }

  return (
    <main className="max-w-6xl mx-auto my-8 sm:my-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold uppercase tracking-wider mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
            7-Day Smart Meal Planner
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-gray-900">
            Weekly Meal Planner
          </h1>
          <p className="mt-2 text-sm sm:text-base text-gray-600">
            Map out your week in seconds. We deduplicate overlapping ingredients and sync your entire weekly grocery run to the basket in one click.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setPlan(BALANCED_WEEK)
              toast.success('Balanced 7-day meal plan generated!')
            }}
            className="px-4 py-2.5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs sm:text-sm font-semibold transition cursor-pointer"
          >
            ✨ Auto-Fill Balanced Week
          </button>
          {plannedCount > 0 && (
            <button
              type="button"
              onClick={() => setPlan({})}
              className="px-4 py-2.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs sm:text-sm font-semibold transition cursor-pointer"
            >
              Clear Week
            </button>
          )}
        </div>
      </div>

      {/* Mon–Sun Planner Grid */}
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[780px] grid grid-cols-7 gap-3">
          {DAYS.map((day) => (
            <div
              key={day}
              className="rounded-2xl border border-gray-200/80 bg-white p-3 space-y-3 shadow-2xs"
            >
              <p className="text-center text-xs font-bold uppercase tracking-wider text-emerald-700 pb-2 border-b border-gray-100">
                {day}
              </p>
              {SLOTS.map((slot) => {
                const key = `${day}-${slot}`
                const assignedId = plan[key] || ''
                return (
                  <div key={slot} className="space-y-1">
                    <label htmlFor={key} className="block text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                      {slot}
                    </label>
                    <select
                      id={key}
                      value={assignedId}
                      onChange={(e) => assignSlot(key, e.target.value)}
                      className={`w-full text-xs rounded-xl px-2 py-2 border outline-none transition cursor-pointer ${
                        assignedId
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-semibold'
                          : 'bg-gray-50 border-gray-200 text-gray-500'
                      }`}
                    >
                      <option value="">+ Pick meal</option>
                      {RECIPES.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.title.replace(/Restaurant-Style |Homestyle |High-Protein |Dhaba-Style |Fresh |Kadak /g, '')}
                        </option>
                      ))}
                    </select>
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Aggregated Weekly Grocery Summary */}
      <section className="rounded-3xl border border-gray-200/80 bg-white p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Consolidated Weekly Basket ({weeklyBasket.length} unique items)
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Aggregated from {plannedCount} planned {plannedCount === 1 ? 'meal' : 'meals'} across your week
            </p>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-600 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={skipPantry}
              onChange={(e) => setSkipPantry(e.target.checked)}
              className="accent-emerald-600 w-4 h-4 cursor-pointer"
            />
            Skip pantry staples (salt, oil, ghee, sugar)
          </label>
        </div>

        {weeklyBasket.length === 0 ? (
          <div className="py-10 text-center text-sm text-gray-500">
            Select meals above or click <strong>Auto-Fill Balanced Week</strong> to generate your consolidated shopping list.
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {weeklyBasket.map(({ product, qty, uses }) => (
                <div
                  key={product._id}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-gray-50/80 border border-gray-100"
                >
                  <div className="w-11 h-11 rounded-xl bg-white p-1 flex items-center justify-center shrink-0 border border-gray-100">
                    <img src={product.image[0]} alt={product.name} className="max-h-full max-w-full object-contain" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-gray-900 truncate">{product.name}</p>
                    <p className="text-[11px] text-gray-500">
                      Qty {qty} · used in {uses} {uses === 1 ? 'meal' : 'meals'}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-gray-900 tabular-nums shrink-0">
                    {currency}{(product.offerPrice * qty).toFixed(0)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-gray-500">Estimated weekly total</p>
                <p className="text-2xl font-bold text-gray-900 tabular-nums">
                  {currency}{weeklyTotal.toFixed(0)}
                </p>
              </div>
              <button
                type="button"
                onClick={syncWeekToCart}
                className="px-7 py-3.5 rounded-xl bg-primary hover:bg-primary-dull text-white text-sm font-semibold transition cursor-pointer shadow-md shadow-emerald-600/20"
              >
                Sync {plannedCount} Meals to Basket →
              </button>
            </div>
          </>
        )}
      </section>
    </main>
  )
}
