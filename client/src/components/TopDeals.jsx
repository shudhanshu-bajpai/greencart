import { useMemo } from 'react'
import { useAppContext } from '../context/AppContext'
import ProductCarousel from './ProductCarousel'

export default function TopDeals() {
  const { products } = useAppContext()

  const deals = useMemo(() => {
    return products
      .filter((p) => p.inStock && p.price > p.offerPrice)
      .map((p) => ({ ...p, _pct: (p.price - p.offerPrice) / p.price }))
      .sort((a, b) => b._pct - a._pct)
      .slice(0, 12)
  }, [products])

  return (
    <ProductCarousel
      eyebrow="Biggest Savings"
      title="Today’s Top Deals"
      subtitle="Fresh drops with the highest discounts across our 90+ item catalog"
      products={deals}
      viewAllTo="/products"
      viewAllLabel="Shop all deals →"
    />
  )
}
