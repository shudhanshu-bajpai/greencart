import {useCallback,useEffect,useState} from 'react'
import {useAppContext} from '../../context/AppContext'
import toast from 'react-hot-toast'

export default function Orders() {
    const {currency,axios,fetchProducts} = useAppContext()
    const [orders,setOrders] = useState([])
    const [saving,setSaving] = useState('')
    const load = useCallback(async ()=>{
        try {
            const {data} = await axios.get('/api/order/seller')
            if (!data.success) throw new Error(data.message)
            setOrders(data.orders)
        } catch (error) {toast.error(error.message)}
    },[axios])
    useEffect(()=>{load()},[load])

    async function deliver(order) {
        const cod = order.paymentType==='COD'
        if (!window.confirm(cod?'Confirm delivery and receipt of cash?':'Confirm this order was delivered?')) return
        setSaving(order._id)
        try {
            const {data} = await axios.post('/api/order/deliver',{id:order._id})
            if (!data.success) throw new Error(data.message)
            await Promise.all([load(),fetchProducts()])
            toast.success('Delivery confirmed')
        } catch (error) {toast.error(error.message)}
        finally {setSaving('')}
    }

    return <section className="min-w-0 flex-1 max-w-5xl p-4 md:p-10">
        <h1 className="text-xl font-medium mb-5">Orders</h1>
        {orders.map(order=>{
            const a = order.address
            return <article key={order._id} className="border border-gray-200 rounded-xl p-4 mb-4 text-sm space-y-3">
                <div className="flex justify-between gap-2 flex-wrap font-medium">
                    <p className="break-all">#{order._id}</p>
                    <p>{order.status} · {new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="grid gap-3 md:grid-cols-3">
                    <div>{order.items.map(i=><p key={i._id}>
                        {i.name || i.product?.name || 'Unavailable item'} {i.packSize && '('+i.packSize+' '+i.unit+')'} × {i.quantity}
                    </p>)}</div>
                    {a && <div><p>{a.firstName} {a.lastName}</p><p>{a.street}, {a.city}, {a.state}, {a.zipcode}, {a.country}</p><p>{a.phone}</p></div>}
                    <div><p>{order.currency || currency} {order.amount.toFixed(2)}</p>
                        <p>{order.paymentType} · {order.isPaid?'Paid':'Payment due'}</p></div>
                </div>
                {order.status==='Order Placed' && <button disabled={Boolean(saving)} onClick={()=>deliver(order)}
                    className="text-white bg-emerald-700 rounded-lg px-4 py-2 cursor-pointer">
                    {order.paymentType==='COD'?'Confirm delivery & cash collected':'Mark delivered'}
                </button>}
            </article>
        })}
    </section>
}
