import { useAppContext } from '../context/AppContext'
import ProductCarousel from './ProductCarousel'

export default function BestSeller() {
  const { products, bestSellers } = useAppContext()
  const available = products.filter((p) => p.inStock)
  const ranked = bestSellers.map((id) => available.find((p) => p._id === id)).filter(Boolean)
  if (!available.length) return null

  const items = ranked.length
    ? [...ranked, ...available.filter((p) => !ranked.some((r) => r._id === p._id))].slice(0, 12)
    : available.slice(0, 12)

  return (
    <ProductCarousel
      title={ranked.length ? 'Best Sellers' : 'Featured Products'}
      subtitle={
        ranked.length
          ? 'Most popular picks based on packs sold in delivered orders'
          : 'Handpicked fresh essentials ready for quick delivery'
      }
      products={items}
      viewAllTo="/products"
      viewAllLabel="See all →"
    />
  )
}
