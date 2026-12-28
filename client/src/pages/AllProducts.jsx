import React, { useMemo, useState } from 'react'
import { useAppContext } from '../context/AppContext'
import { categories } from '../assets/assets'
import ProductCard from '../components/ProductCard'

const GOAL_FILTERS = [
    { id: 'all', label: 'All Goals' },
    { id: 'under50', label: 'Under ₹50' },
    { id: 'protein', label: 'High Protein' },
    { id: 'deals', label: '15%+ Off' },
    { id: 'fresh', label: 'Farm Fresh' },
]

const AllProducts = () => {
    const { products, searchQuery, setSearchQuery } = useAppContext()
    const [selectedCategory, setSelectedCategory] = useState('all')
    const [goalFilter, setGoalFilter] = useState('all')
    const [sortBy, setSortBy] = useState('featured')

    const visibleProducts = useMemo(() => {
        let list = products.filter((p) => p.inStock)

        if (selectedCategory !== 'all') {
            list = list.filter((p) => p.category.toLowerCase() === selectedCategory.toLowerCase())
        }

        if (goalFilter === 'under50') {
            list = list.filter((p) => p.offerPrice <= 50)
        } else if (goalFilter === 'protein') {
            list = list.filter((p) => {
                const n = `${p.name} ${p.category}`.toLowerCase()
                return n.includes('paneer') || n.includes('egg') || n.includes('dal') || n.includes('milk') || n.includes('yoghurt') || n.includes('yogurt') || n.includes('curd') || n.includes('quinoa') || n.includes('oats') || n.includes('cheese')
            })
        } else if (goalFilter === 'deals') {
            list = list.filter((p) => p.price > p.offerPrice && ((p.price - p.offerPrice) / p.price) >= 0.15)
        } else if (goalFilter === 'fresh') {
            list = list.filter((p) => ['vegetables', 'fruits'].includes(p.category.toLowerCase()))
        }

        if (searchQuery.trim().length > 0) {
            const q = searchQuery.trim().toLowerCase()
            list = list.filter(
                (p) =>
                    p.name.toLowerCase().includes(q) ||
                    p.category.toLowerCase().includes(q) ||
                    (p.brand && p.brand.toLowerCase().includes(q))
            )
        }

        if (sortBy === 'price-asc') {
            list = [...list].sort((a, b) => a.offerPrice - b.offerPrice)
        } else if (sortBy === 'price-desc') {
            list = [...list].sort((a, b) => b.offerPrice - a.offerPrice)
        } else if (sortBy === 'rating') {
            list = [...list].sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0))
        }

        return list
    }, [products, selectedCategory, goalFilter, searchQuery, sortBy])

    return (
      <section className='mt-10 sm:mt-12 flex flex-col'>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className='text-2xl sm:text-3xl font-bold tracking-tight text-gray-900'>All Products</h1>
            <p className="mt-1 text-sm text-gray-500">
              Showing <span className="font-medium text-gray-800">{visibleProducts.length}</span> fresh items
              {searchQuery.trim() && (
                <>
                  {' '}for <span className="font-medium text-emerald-700">“{searchQuery.trim()}”</span>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="ml-2 text-xs underline text-gray-500 hover:text-gray-800 cursor-pointer"
                  >
                    Clear search
                  </button>
                </>
              )}
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <label htmlFor="sort-products" className="text-gray-500 shrink-0">Sort by:</label>
            <select
              id="sort-products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="border border-gray-200 bg-white rounded-xl px-3 py-2 text-sm text-gray-800 outline-none focus:border-emerald-500 cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar mt-6 pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-primary text-white shadow-xs'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200/80'
            }`}
          >
            All
          </button>
          {categories.map((cat) => {
            const active = selectedCategory.toLowerCase() === cat.path.toLowerCase()
            return (
              <button
                key={cat.path}
                type="button"
                onClick={() => setSelectedCategory(cat.path)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition cursor-pointer ${
                  active
                    ? 'bg-primary text-white shadow-xs'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200/80'
                }`}
              >
                {cat.text}
              </button>
            )
          })}
        </div>

        {/* Smart Goal & Nutrition Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar mt-2.5 pb-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 shrink-0 mr-1">
            Smart Goals:
          </span>
          {GOAL_FILTERS.map((goal) => (
            <button
              key={goal.id}
              type="button"
              onClick={() => setGoalFilter(goal.id)}
              className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap border transition cursor-pointer ${
                goalFilter === goal.id
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                  : 'bg-white border-gray-200 text-gray-600 hover:border-emerald-300'
              }`}
            >
              {goal.label}
            </button>
          ))}
        </div>

        {visibleProducts.length > 0 ? (
          <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-5 mt-6'>
            {visibleProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="my-16 py-16 px-6 rounded-3xl bg-gray-50 border border-gray-200/70 text-center max-w-lg mx-auto">
            <p className="text-lg font-semibold text-gray-900">No matching products found</p>
            <p className="mt-1 text-sm text-gray-500">Try clearing your search or switching to another category.</p>
            <button
              type="button"
              onClick={() => { setSelectedCategory('all'); setGoalFilter('all'); setSearchQuery('') }}
              className="mt-5 px-6 py-2.5 rounded-full bg-primary hover:bg-primary-dull text-white text-sm font-medium transition cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        )}
      </section>
    )
}

export default AllProducts
