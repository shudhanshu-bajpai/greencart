import { useAppContext } from '../context/AppContext'
import ProductCarousel from './ProductCarousel'

export default function RecentlyViewed() {
  const { products, recentlyViewed } = useAppContext()

  const items = recentlyViewed
    .map((id) => products.find((p) => p._id === id))
    .filter(Boolean)
    .slice(0, 8)

  return (
    <ProductCarousel
      title="Recently Viewed"
      subtitle="Pick up right where you left off"
      products={items}
    />
  )
}
