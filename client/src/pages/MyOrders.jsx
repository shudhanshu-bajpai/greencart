import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'

const TRACK_STEPS = ['Order Placed', 'Packed', 'Out for Delivery', 'Delivered']

function getStepIndex(status) {
    const s = (status || '').toLowerCase()
    if (s.includes('deliver')) return 3
    if (s.includes('out') || s.includes('ship') || s.includes('way')) return 2
    if (s.includes('pack') || s.includes('process')) return 1
    return 0
}

const statusBadge = (status) => {
    const s = (status || '').toLowerCase()
    if (s.includes('deliver')) return 'bg-emerald-100 text-emerald-800'
    if (s.includes('cancel')) return 'bg-red-100 text-red-700'
    return 'bg-amber-100 text-amber-800'
}

export default function MyOrders() {
    const {
      currency, axios, user, authReady, setShowUserLogin,
      products, cartItems, saveCart, setCartDrawerOpen,
    } = useAppContext()
    const [orders, setOrders] = useState(null)

    useEffect(() => {
        if (!user) return
        let active = true
        axios.get('/api/order/user').then(({ data }) => {
            if (!data.success) throw new Error(data.message)
            if (active) setOrders(data.orders)
        }).catch(error => toast.error(error.message))
        return () => { active = false }
    }, [axios, user])

    function reorder(order) {
        const next = { ...cartItems }
        let added = 0
        for (const item of order.items) {
            const id = item.product?._id || item.product
            const live = products.find((p) => p._id === id)
            if (!live || !live.inStock) continue
            const limit = live.stock ?? 999
            next[id] = Math.min(limit, (next[id] || 0) + item.quantity)
            added++
        }
        if (!added) {
            toast.error('Items from this order are currently unavailable')
            return
        }
        saveCart(next)
        toast.success(`Added ${added} ${added === 1 ? 'item' : 'items'} to your basket`)
        setCartDrawerOpen(true)
    }

    if (authReady && !user) {
        return (
          <div className="my-16 py-16 px-6 rounded-3xl bg-gray-50 border border-gray-200/70 text-center max-w-lg mx-auto">
            <h1 className="text-xl font-bold text-gray-900">Sign in to view your orders</h1>
            <p className="mt-1.5 text-sm text-gray-500">Track deliveries, view receipts, and reorder past groceries in one click.</p>
            <button
              className="mt-5 px-6 py-2.5 rounded-full bg-primary hover:bg-primary-dull text-white text-sm font-semibold transition cursor-pointer"
              onClick={() => setShowUserLogin(true)}
            >
              Sign in
            </button>
          </div>
        )
    }

    return (
      <section className="max-w-4xl mx-auto my-10 sm:my-12">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">My Orders</h1>
          <p className="text-sm text-gray-500 mt-1">Track delivery progress and reorder your past baskets in one click</p>
        </div>

        {!orders && <p className="text-sm text-gray-500 py-8">Loading orders…</p>}

        {orders?.length === 0 && (
          <div className="py-16 px-6 rounded-3xl bg-gray-50 border border-gray-200/70 text-center">
            <p className="text-lg font-semibold text-gray-900">You have no orders yet</p>
            <p className="mt-1 text-sm text-gray-500">Explore our fresh aisles and place your first order.</p>
            <Link
              to="/products"
              className="inline-block mt-5 px-6 py-2.5 rounded-full bg-primary hover:bg-primary-dull text-white text-sm font-semibold transition"
            >
              Start shopping
            </Link>
          </div>
        )}

        <div className="space-y-6">
          {orders?.map(order => {
              const symbol = order.currency ? (order.currency === 'INR' ? '₹' : '$') : currency
              const isCancelled = (order.status || '').toLowerCase().includes('cancel')
              const activeStep = getStepIndex(order.status)

              return (
                <article key={order._id} className="border border-gray-200/80 rounded-2xl overflow-hidden bg-white shadow-2xs">
                    <div className="flex flex-wrap justify-between items-center gap-3 bg-gray-50/90 px-5 py-4 text-sm border-b border-gray-200/70">
                        <div className="space-y-1">
                            <div className="flex items-center gap-2.5 flex-wrap">
                              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusBadge(order.status)}`}>
                                {order.status}
                              </span>
                              <span className="text-xs text-gray-500">
                                {new Date(order.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <p className="break-all text-xs text-gray-400 font-mono">#{order._id}</p>
                        </div>

                        <div className="flex items-center gap-4">
                          <div className="text-left sm:text-right">
                              <p className="font-bold text-gray-900 tabular-nums">
                                {order.paymentType} · {symbol}{order.amount.toFixed(2)}
                              </p>
                              {order.taxMinor != null && (
                                <p className="text-xs text-gray-500">
                                  Includes {symbol}{(order.taxMinor / 100).toFixed(2)} tax
                                </p>
                              )}
                          </div>
                          <button
                            type="button"
                            onClick={() => reorder(order)}
                            className="px-3.5 py-1.5 rounded-full bg-emerald-50 hover:bg-primary text-emerald-800 hover:text-white border border-emerald-200 hover:border-primary text-xs font-semibold transition cursor-pointer shrink-0"
                          >
                            Reorder all
                          </button>
                        </div>
                    </div>

                    {/* Visual Delivery Tracker */}
                    {!isCancelled && (
                      <div className="px-5 py-3.5 bg-white border-b border-gray-100">
                        <div className="grid grid-cols-4 gap-2">
                          {TRACK_STEPS.map((label, idx) => {
                            const done = idx <= activeStep
                            return (
                              <div key={label} className="flex flex-col items-center text-center">
                                <div className="flex items-center w-full mb-1.5">
                                  <div className={`h-1 flex-1 rounded-full ${idx === 0 ? 'invisible' : done ? 'bg-emerald-500' : 'bg-gray-200'}`} />
                                  <span className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                                    done ? 'bg-emerald-600 text-white' : 'bg-gray-200 text-gray-500'
                                  }`}>
                                    {done ? '✓' : idx + 1}
                                  </span>
                                  <div className={`h-1 flex-1 rounded-full ${idx === TRACK_STEPS.length - 1 ? 'invisible' : idx < activeStep ? 'bg-emerald-500' : 'bg-gray-200'}`} />
                                </div>
                                <span className={`text-[11px] leading-tight ${done ? 'font-semibold text-gray-800' : 'text-gray-400'}`}>
                                  {label}
                                </span>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )}

                    <div className="divide-y divide-gray-100">
                      {order.items.map(i => (
                        <div key={i._id} className="px-5 py-4 flex items-center gap-4">
                            {(i.image || i.product) && (
                              <div className="w-14 h-14 rounded-xl bg-gray-50 border border-gray-100 p-1.5 flex items-center justify-center shrink-0">
                                <img className="max-h-full max-w-full object-contain" src={i.image || i.product?.image[0]} alt="" />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                                <p className="font-medium text-gray-900 truncate">{i.name || i.product?.name || 'Unavailable product'}</p>
                                <p className="text-xs text-gray-500 mt-0.5">
                                  {i.packSize && i.packSize + ' ' + i.unit + ' · '}Qty {i.quantity}
                                </p>
                                {order.status === 'Delivered' && i.product && (
                                  <Link
                                    className="inline-block mt-1 text-emerald-700 hover:underline text-xs font-medium"
                                    to={'/products/' + i.product.category.toLowerCase() + '/' + i.product._id + '#reviews'}
                                  >
                                    Review product →
                                  </Link>
                                )}
                            </div>
                            {i.unitMinor != null && (
                              <p className="font-semibold text-sm text-gray-900 tabular-nums">
                                {symbol}{(i.unitMinor * i.quantity / 100).toFixed(2)}
                              </p>
                            )}
                        </div>
                      ))}
                    </div>
                </article>
              )
          })}
        </div>
      </section>
    )
}
