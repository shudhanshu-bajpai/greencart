import React, { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
import { categories } from '../assets/assets'
import ProductCard from '../components/ProductCard'

const ProductCategory = () => {
    const { products } = useAppContext()
    const { category } = useParams()
    const [sortBy, setSortBy] = useState('featured')

    const searchCategory = categories.find((item) => item.path.toLowerCase() === category)

    const filteredProducts = useMemo(() => {
        const list = products.filter((product) => product.category.toLowerCase() === category)
        if (sortBy === 'price-asc') return [...list].sort((a, b) => a.offerPrice - b.offerPrice)
        if (sortBy === 'price-desc') return [...list].sort((a, b) => b.offerPrice - a.offerPrice)
        if (sortBy === 'rating') return [...list].sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0))
        return list
    }, [products, category, sortBy])

    return (
      <section className='mt-10 sm:mt-12'>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-200/80">
          <div className="flex items-center gap-4">
            {searchCategory && (
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center p-2 border border-black/[0.04] shrink-0"
                style={{ backgroundColor: searchCategory.bgColor }}
              >
                <img src={searchCategory.image} alt="" className="max-h-full object-contain" />
              </div>
            )}
            <div>
              <Link to="/products" className="text-xs font-medium text-emerald-700 hover:underline">
                ← All Products
              </Link>
              <h1 className='text-2xl sm:text-3xl font-bold tracking-tight text-gray-900'>
                {searchCategory ? searchCategory.text : category}
              </h1>
              <p className="text-sm text-gray-500">
                {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'} available
              </p>
            </div>
          </div>

          {filteredProducts.length > 1 && (
            <div className="flex items-center gap-2 text-sm">
              <label htmlFor="cat-sort" className="text-gray-500">Sort by:</label>
              <select
                id="cat-sort"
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
          )}
        </div>

        {filteredProducts.length > 0 ? (
          <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-5 mt-6'>
            {filteredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className='my-16 py-16 px-6 rounded-3xl bg-gray-50 border border-gray-200/70 text-center max-w-lg mx-auto'>
            <p className='text-lg font-semibold text-gray-900'>No products found in this category</p>
            <p className="mt-1 text-sm text-gray-500">Check back soon or browse all available groceries.</p>
            <Link
              to="/products"
              className="inline-block mt-5 px-6 py-2.5 rounded-full bg-primary hover:bg-primary-dull text-white text-sm font-medium transition"
            >
              Browse all products
            </Link>
          </div>
        )}
      </section>
    )
}

export default ProductCategory
