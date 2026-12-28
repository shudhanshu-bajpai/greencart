import { Link } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
import { RECIPES, resolveRecipeProduct } from '../data/recipes'

export default function RecipeStrip() {
  const { products } = useAppContext()

  return (
    <section className="mt-16">
      <div className="flex items-end justify-between gap-4">
        <div>
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-semibold uppercase tracking-wider mb-1.5">
            Cook & Shop
          </span>
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-gray-900">
            Recipe-to-Cart in One Tap
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Pick a meal, scale servings, and add every missing ingredient straight to your basket
          </p>
        </div>
        <Link
          to="/recipes"
          className="text-sm font-medium text-primary hover:text-primary-dull hover:underline underline-offset-4 shrink-0"
        >
          All recipes →
        </Link>
      </div>

      <div className="flex gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory no-scrollbar mt-6 pb-2 -mx-1 px-1">
        {RECIPES.map((recipe) => {
          const imgs = recipe.ingredients
            .slice(0, 3)
            .map((ing) => resolveRecipeProduct(ing, products)?.image?.[0])
            .filter(Boolean)

          return (
            <Link
              key={recipe.id}
              to={`/recipes?dish=${recipe.id}`}
              className="w-[260px] sm:w-[290px] shrink-0 snap-start rounded-2xl border border-gray-200/80 hover:border-emerald-300 bg-white hover:shadow-lg hover:-translate-y-0.5 transition-all overflow-hidden flex flex-col"
            >
              <div className={`bg-gradient-to-br ${recipe.accent} p-4 text-white`}>
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                  <span className="px-2 py-0.5 rounded-full bg-white/20">⏱ {recipe.time}</span>
                  <span className="px-2 py-0.5 rounded-full bg-white/20">{recipe.protein}</span>
                </div>
                <h3 className="font-bold text-base mt-3 leading-snug line-clamp-1">{recipe.title}</h3>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <p className="text-xs text-gray-500 line-clamp-2">{recipe.tagline}</p>
                <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                  <div className="flex -space-x-2">
                    {imgs.map((src, i) => (
                      <div
                        key={i}
                        className="w-8 h-8 rounded-full bg-gray-50 border-2 border-white p-1 flex items-center justify-center overflow-hidden shadow-2xs"
                      >
                        <img src={src} alt="" className="max-h-full max-w-full object-contain" />
                      </div>
                    ))}
                  </div>
                  <span className="text-xs font-semibold text-emerald-700">
                    Shop {recipe.ingredients.length} items →
                  </span>
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
