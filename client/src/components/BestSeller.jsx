import ProductCard from './ProductCard'
import {useAppContext} from '../context/AppContext'

export default function BestSeller() {
    const {products,bestSellers} = useAppContext()
    const available = products.filter(p=>p.inStock)
    const ranked = bestSellers.map(id=>available.find(p=>p._id===id)).filter(Boolean)
    if (!available.length) return null
    return <section className="mt-16">
        <h2 className="text-2xl md:text-3xl font-medium">{ranked.length?'Best Sellers':'Featured products'}</h2>
        {ranked.length>0 && <p className="mt-1 text-sm text-gray-500">Based on packs sold in delivered orders</p>}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-6 lg:grid-cols-5 mt-6">
            {(ranked.length?ranked:available.slice(0,5)).map(p=><ProductCard key={p._id} product={p}/>)}
        </div>
    </section>
}
