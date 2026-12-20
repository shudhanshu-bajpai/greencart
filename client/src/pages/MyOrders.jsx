import {useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {useAppContext} from '../context/AppContext'
import toast from 'react-hot-toast'

export default function MyOrders() {
    const {currency,axios,user,authReady,setShowUserLogin} = useAppContext()
    const [orders,setOrders] = useState(null)
    useEffect(()=>{
        if (!user) return
        let active = true
        axios.get('/api/order/user').then(({data})=>{
            if (!data.success) throw new Error(data.message)
            if (active) setOrders(data.orders)
        }).catch(error=>toast.error(error.message))
        return ()=>{active=false}
    },[axios,user])
    if (authReady && !user) return <button className="my-12 underline" onClick={()=>setShowUserLogin(true)}>Sign in to view orders</button>
    return <section className="max-w-4xl my-12">
        <h1 className="text-2xl font-medium mb-6">My orders</h1>
        {!orders && <p>Loading orders…</p>}
        {orders?.length===0 && <p>You have no orders yet.</p>}
        {orders?.map(order=>{
            const symbol = order.currency ? (order.currency==='INR'?'₹':'$') : currency
            return <article key={order._id} className="mb-6 border border-gray-200 rounded-xl overflow-hidden">
                <div className="flex flex-wrap justify-between gap-3 bg-gray-50 p-4 text-sm">
                    <div><p className="font-medium">{order.status} · {new Date(order.createdAt).toLocaleDateString()}</p>
                        <p className="break-all text-gray-500">#{order._id}</p></div>
                    <div>{order.paymentType} · {symbol}{order.amount.toFixed(2)}
                        {order.taxMinor!=null && <p className="text-gray-500">Includes {symbol}{(order.taxMinor/100).toFixed(2)} tax</p>}
                    </div>
                </div>
                {order.items.map(i=><div key={i._id} className="p-4 flex items-center gap-4 border-t border-gray-100">
                    {(i.image || i.product) && <img className="w-14" src={i.image || i.product?.image[0]} alt=""/>}
                    <div className="flex-1">
                        <p>{i.name || i.product?.name || 'Unavailable product'}</p>
                        <p className="text-sm text-gray-500">{i.packSize && i.packSize+' '+i.unit+' · '}Qty {i.quantity}</p>
                        {order.status==='Delivered' && i.product && <Link className="text-emerald-700 underline text-sm"
                            to={'/products/'+i.product.category.toLowerCase()+'/'+i.product._id+'#reviews'}>Review product</Link>}
                    </div>
                    {i.unitMinor!=null && <p>{symbol}{(i.unitMinor*i.quantity/100).toFixed(2)}</p>}
                </div>)}
            </article>
        })}
    </section>
}
