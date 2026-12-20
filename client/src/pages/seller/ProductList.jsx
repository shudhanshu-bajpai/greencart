import {useEffect, useState} from 'react'
import {useAppContext} from '../../context/AppContext'
import {ProductForm} from './AddProduct'

function stockStatus(p) {
    if (p.stock == null) return p.inStock ? 'Not counted' : 'Unavailable · not counted'
    if (!p.stock) return 'Out of stock'
    return p.stock <= p.lowStockThreshold ? 'Low stock' : 'In stock'
}

export default function ProductList() {
    const {products,currency,fetchProducts} = useAppContext()
    const [editing,setEditing] = useState(null)
    useEffect(()=>{fetchProducts()},[fetchProducts])
    const low = products.filter(p=>p.stock <= p.lowStockThreshold).length
    const untracked = products.filter(p=>p.stock == null).length
    return <div className="flex-1 min-w-0 max-w-5xl p-4 md:p-10">
        <div className="flex flex-wrap justify-between gap-2 items-center">
            <h1 className="text-xl font-medium">Inventory</h1>
            <button className="text-emerald-700 underline" onClick={fetchProducts}>Refresh</button>
        </div>
        <p className="mt-2 text-sm text-gray-600">{products.length} products · {low} low or out of stock</p>
        {untracked>0 && <p className="mt-4 bg-amber-50 text-amber-900 p-3 rounded-lg text-sm">
            {untracked} without a count. Edit these products to start tracking available packs.
        </p>}
        <div className="mt-5 divide-y divide-gray-200 border border-gray-200 rounded-xl">
            {products.map(p=><div key={p._id} className="p-4">
                {editing?._id===p._id ? <ProductForm product={editing} onClose={()=>setEditing(null)}/> :
                    <div className="flex flex-wrap items-center gap-4 text-sm">
                        <img src={p.image[0]} className="w-14 h-14 object-contain" alt=""/>
                        <div className="flex-1 min-w-32">
                            <p className="font-medium text-base">{p.name}</p>
                            <p className="text-gray-500">{[p.brand,p.packSize && p.packSize+' '+p.unit,p.category].filter(Boolean).join(' · ')}</p>
                            <p>{currency}{p.offerPrice.toFixed(2)}</p>
                        </div>
                        <div className="sm:w-48">
                            <p className={stockStatus(p)==='In stock'?'text-emerald-700':'text-amber-800'}>{stockStatus(p)}</p>
                            {p.stock!=null && <p>{p.stock} available · {p.reserved || 0} held</p>}
                        </div>
                        <button onClick={()=>setEditing(p)} className="border border-gray-300 rounded-lg px-4 py-2 cursor-pointer">Edit</button>
                    </div>}
            </div>)}
        </div>
    </div>
}
