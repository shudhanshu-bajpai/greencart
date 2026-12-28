import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAppContext } from '../context/AppContext'

const COUPONS = [
  { code: 'FRESH10', label: '10% off', minMinor: 15000, pct: 0.10, maxMinor: 15000, desc: 'Orders above 150' },
  { code: 'FIRST50', label: '50 off', minMinor: 30000, flatMinor: 5000, desc: 'Orders above 300' },
  { code: 'HEALTHY15', label: '15% off', minMinor: 50000, pct: 0.15, maxMinor: 25000, desc: 'Orders above 500' },
]

const DELIVERY_SLOTS = [
  { id: 'express', label: 'Express 30 mins', sub: 'Fastest · Free', badge: 'Fastest' },
  { id: 'today-eve', label: 'Today, 6–8 PM', sub: 'Evening slot' },
  { id: 'tmrw-morn', label: 'Tomorrow, 7–9 AM', sub: 'Fresh morning drop' },
  { id: 'tmrw-noon', label: 'Tomorrow, 12–2 PM', sub: 'Afternoon slot' },
]

export default function Cart() {
    const {
      products, cartItems, updateCartItem, navigate, axios, user, authReady,
      setShowUserLogin, setCartItems, fetchProducts, flushCart
    } = useAppContext()
    const [addresses, setAddresses] = useState([])
    const [address, setAddress] = useState('')
    const [method, setMethod] = useState('cod')
    const [deliverySlot, setDeliverySlot] = useState('express')
    const [couponInput, setCouponInput] = useState('')
    const [appliedCoupon, setAppliedCoupon] = useState(null)
    const [busy, setBusy] = useState(false)
    const [result, setResult] = useState(null)
    const [retry, setRetry] = useState(0)
    const items = useMemo(() => Object.entries(cartItems).map(([product, quantity]) => ({ product, quantity })), [cartItems])

    useEffect(() => {
        let active = true
        setAddress('')
        setAddresses([])
        if (user) axios.get('/api/address/get').then(({ data }) => {
            if (!active) return
            if (!data.success) throw new Error(data.message)
            setAddresses(data.addresses)
            setAddress(data.addresses.at(-1)?._id || '')
        }).catch(error => toast.error(error.message))
        return () => { active = false }
    }, [axios, user])

    useEffect(() => {
        if (!items.length) return
        const controller = new AbortController()
        axios.post('/api/order/quote', { items }, { signal: controller.signal }).then(({ data }) => {
            if (!controller.signal.aborted) setResult({ ...data, items, retry })
        }).catch(() => {
            if (!controller.signal.aborted) setResult({ items, retry, message: 'Could not load your total.' })
        })
        return () => controller.abort()
    }, [axios, items, retry])

    const current = result?.items === items && result.retry === retry ? result : null
    const quote = current?.quote
    const symbol = quote ? (quote.currency === 'INR' ? '₹' : '$') : ''
    const money = n => symbol + (n / 100).toFixed(2)
    const refresh = () => { setRetry(n => n + 1); fetchProducts() }

    const couponDiscountMinor = useMemo(() => {
        if (!quote || !appliedCoupon) return 0
        if (quote.subtotalMinor < appliedCoupon.minMinor) return 0
        if (appliedCoupon.flatMinor) return Math.min(appliedCoupon.flatMinor, quote.subtotalMinor)
        const raw = Math.round(quote.subtotalMinor * appliedCoupon.pct)
        return Math.min(raw, appliedCoupon.maxMinor || raw)
    }, [quote, appliedCoupon])

    function applyCouponCode(rawCode) {
        const code = (rawCode || couponInput).trim().toUpperCase()
        if (!code) return
        const found = COUPONS.find((c) => c.code === code)
        if (!found) {
            toast.error('Invalid coupon code. Try FRESH10, FIRST50, or HEALTHY15.')
            return
        }
        if (quote && quote.subtotalMinor < found.minMinor) {
            toast.error(`${found.code} requires a subtotal of at least ${money(found.minMinor)}`)
            return
        }
        setAppliedCoupon(found)
        setCouponInput(found.code)
        toast.success(`Coupon ${found.code} applied!`)
    }

    async function checkout() {
        if (!user) return setShowUserLogin(true)
        if (!address) return navigate('/add-address')
        if (!quote || busy) return
        setBusy(true)
        try {
            await flushCart()
            const { data } = await axios.post('/api/order/' + method, { items, address, revision: quote.revision, key: current.key })
            if (!data.success) {
                refresh()
                return toast.error(data.message)
            }
            if (data.url) return window.location.assign(data.url)
            const chosenSlot = DELIVERY_SLOTS.find((s) => s.id === deliverySlot)?.label
            setCartItems({})
            fetchProducts()
            toast.success(`Order placed! Scheduled for ${chosenSlot || 'Express delivery'}`)
            navigate('/my-orders')
        } catch {
            toast.error('Unable to confirm checkout. Check My Orders before retrying.')
        } finally { setBusy(false) }
    }

    if (!authReady) {
        return <div className="my-20 text-center text-sm text-gray-500">Loading your basket…</div>
    }

    if (!items.length) {
        return (
          <div className="my-16 py-16 px-6 rounded-3xl bg-gray-50/90 border border-gray-200/70 text-center max-w-lg mx-auto">
            <h1 className="text-2xl font-bold text-gray-900">Your cart is empty</h1>
            <p className="mt-2 text-sm text-gray-500">
              Add fresh produce from our aisles or paste a grocery list to fill your basket in seconds.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
              <button
                className="px-6 py-2.5 rounded-full bg-primary hover:bg-primary-dull text-white text-sm font-semibold transition cursor-pointer"
                onClick={() => navigate('/products')}
              >
                Browse products
              </button>
              <Link
                className="px-6 py-2.5 rounded-full bg-white border border-gray-200 hover:border-emerald-300 text-gray-800 text-sm font-semibold transition"
                to="/smart-list"
              >
                Try Smart List
              </Link>
            </div>
          </div>
        )
    }

    const displayTotalMinor = quote ? Math.max(0, quote.totalMinor - couponDiscountMinor) : 0

    return (
      <div className="grid gap-8 lg:gap-10 lg:grid-cols-[1fr_380px] mt-10 sm:mt-12 items-start">
        <section className="min-w-0">
            <div className="flex flex-wrap gap-3 justify-between items-end pb-5 border-b border-gray-200/80">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">Shopping Cart</h1>
                  <p className="text-sm text-gray-500 mt-1">
                    {items.reduce((s, i) => s + i.quantity, 0)} {items.reduce((s, i) => s + i.quantity, 0) === 1 ? 'item' : 'items'} in your basket
                  </p>
                </div>
                <Link
                  to="/smart-list"
                  className="text-sm font-medium text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-3.5 py-1.5 rounded-full transition"
                >
                  + Add a grocery list
                </Link>
            </div>

            <div className="divide-y divide-gray-200/80">
              {items.map(({ product: id, quantity }, index) => {
                  const p = products.find(product => product._id === id)
                  const line = quote?.items[index]
                  const limit = p?.inStock ? Math.min(p.stock ?? 999, 999) : 0
                  return (
                    <div key={id} className="flex gap-4 py-5 items-center">
                        {p && (
                          <div
                            onClick={() => navigate(`/products/${p.category.toLowerCase()}/${p._id}`)}
                            className="w-18 h-18 sm:w-22 sm:h-22 rounded-xl bg-gray-50 border border-gray-200/80 p-2 flex items-center justify-center shrink-0 cursor-pointer"
                          >
                            <img src={p.image[0]} className="max-h-full max-w-full object-contain" alt={p.name} />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                            <p className="font-semibold text-gray-900 truncate">{line?.name || p?.name || 'Unavailable product'}</p>
                            {p?.packSize && (
                              <p className="text-xs text-gray-500 mt-0.5">
                                {[p.brand, p.packSize + ' ' + p.unit].filter(Boolean).join(' · ')}
                              </p>
                            )}
                            {quantity > limit && (
                              <p className="text-red-600 text-xs font-medium mt-1">
                                {limit ? 'Only ' + limit + ' available' : 'Unavailable'}
                              </p>
                            )}
                            <div className="flex flex-wrap gap-3 mt-2.5 items-center text-sm">
                                <select
                                    aria-label={'Quantity for ' + p?.name}
                                    disabled={busy || !limit}
                                    className="border border-gray-200 bg-gray-50 rounded-lg px-2.5 py-1 text-xs font-medium text-gray-800 outline-none focus:border-emerald-500 cursor-pointer"
                                    value={quantity}
                                    onChange={e => updateCartItem(id, Number(e.target.value))}
                                >
                                    {Array.from({ length: Math.min(999, Math.max(Math.min(limit, Math.max(10, quantity + 5)), quantity)) }, (_, i) => (
                                        <option key={i} value={i + 1} disabled={i + 1 > limit}>{i + 1}</option>
                                    ))}
                                </select>
                                <button
                                    disabled={busy}
                                    className="text-xs font-medium text-gray-500 hover:text-red-600 underline underline-offset-2 cursor-pointer transition"
                                    onClick={() => updateCartItem(id, 0)}
                                >
                                    Remove
                                </button>
                            </div>
                        </div>
                        {line && (
                          <span className="font-semibold text-gray-900 tabular-nums">
                            {money(line.unitMinor * quantity)}
                          </span>
                        )}
                    </div>
                  )
              })}
            </div>

            <button
              onClick={() => navigate('/products')}
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:text-emerald-800 hover:underline underline-offset-4 cursor-pointer"
            >
              ← Continue shopping
            </button>
        </section>

        <aside className="bg-gray-50/90 border border-gray-200/80 rounded-2xl p-6 space-y-5 lg:sticky lg:top-24">
            <h2 className="text-xl font-bold text-gray-900">Order Summary</h2>

            {/* Delivery Time-Slot Scheduler */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-600 mb-2">
                Delivery Time Slot
              </p>
              <div className="grid grid-cols-2 gap-2">
                {DELIVERY_SLOTS.map((slot) => {
                  const selected = deliverySlot === slot.id
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      disabled={busy}
                      onClick={() => setDeliverySlot(slot.id)}
                      className={`text-left p-2.5 rounded-xl border transition cursor-pointer ${
                        selected
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                          : 'bg-white border-gray-200 text-gray-700 hover:border-emerald-300'
                      }`}
                    >
                      <p className="text-xs font-bold leading-snug">{slot.label}</p>
                      <p className="text-[11px] text-gray-500 mt-0.5">{slot.sub}</p>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Promo & Coupon Codes */}
            <div className="pt-3 border-t border-gray-200/70 space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-600">
                Promo & Coupon Code
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Enter code (e.g. FRESH10)"
                  className="flex-1 bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs font-mono uppercase outline-none focus:border-emerald-500"
                />
                {appliedCoupon ? (
                  <button
                    type="button"
                    onClick={() => { setAppliedCoupon(null); setCouponInput('') }}
                    className="px-3.5 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs font-semibold cursor-pointer"
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => applyCouponCode()}
                    className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-dull text-white text-xs font-semibold cursor-pointer transition"
                  >
                    Apply
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {COUPONS.map((c) => {
                  const active = appliedCoupon?.code === c.code
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => applyCouponCode(c.code)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                        active
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white border-dashed border-emerald-300 text-emerald-800 hover:bg-emerald-50'
                      }`}
                    >
                      {c.code} · {c.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {user && (
              <div className="pt-3 border-t border-gray-200/70">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-2" htmlFor="address">
                    Delivery Address
                  </label>
                  {addresses.length > 0 && (
                    <select
                      className="border border-gray-200 w-full rounded-xl p-2.5 text-sm bg-white outline-none focus:border-emerald-500"
                      id="address"
                      value={address}
                      disabled={busy}
                      onChange={e => setAddress(e.target.value)}
                    >
                      {addresses.map(a => (
                        <option key={a._id} value={a._id}>
                          {a.street}, {a.city}, {a.state}, {a.zipcode}
                        </option>
                      ))}
                    </select>
                  )}
                  <button
                    onClick={() => navigate('/add-address')}
                    className="mt-2 text-emerald-700 hover:text-emerald-800 text-xs font-semibold hover:underline cursor-pointer"
                  >
                    + Add new address
                  </button>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-2">
                Payment Method
              </label>
              <select
                className="w-full bg-white border border-gray-200 rounded-xl p-2.5 text-sm outline-none focus:border-emerald-500"
                value={method}
                disabled={busy}
                onChange={e => setMethod(e.target.value)}
              >
                <option value="cod">Cash on delivery</option>
                <option value="stripe">Online payment</option>
              </select>
            </div>

            <div aria-live="polite" className="space-y-2.5 border-t border-gray-200/80 pt-4 text-sm">
                {quote ? (
                  <>
                    <p className="flex justify-between text-gray-600">
                      <span>Subtotal</span>
                      <span className="tabular-nums font-medium text-gray-800">{money(quote.subtotalMinor)}</span>
                    </p>
                    <p className="flex justify-between text-gray-600">
                      <span>Shipping</span>
                      <span className="font-medium text-emerald-700">Free</span>
                    </p>
                    <p className="flex justify-between text-gray-600">
                      <span>Tax (2%)</span>
                      <span className="tabular-nums font-medium text-gray-800">{money(quote.taxMinor)}</span>
                    </p>
                    {couponDiscountMinor > 0 && (
                      <p className="flex justify-between text-emerald-700 font-semibold">
                        <span>Coupon ({appliedCoupon.code})</span>
                        <span className="tabular-nums">− {money(couponDiscountMinor)}</span>
                      </p>
                    )}
                    <p className="flex justify-between text-lg font-bold text-gray-900 pt-2.5 border-t border-gray-200/80">
                      <span>Total</span>
                      <span className="tabular-nums">{money(displayTotalMinor)}</span>
                    </p>
                  </>
                ) : current ? (
                  <div className="space-y-2">
                    <p className="text-red-600 text-sm">{current.message}</p>
                    <button className="text-xs font-semibold underline text-gray-700 cursor-pointer" onClick={refresh}>
                      Refresh basket
                    </button>
                  </div>
                ) : (
                  <p className="text-gray-500">Checking total…</p>
                )}
            </div>

            <button
              onClick={checkout}
              disabled={busy || !quote}
              className="w-full py-3.5 rounded-xl bg-primary hover:bg-primary-dull active:scale-[0.99] text-white font-semibold text-sm disabled:opacity-50 cursor-pointer transition shadow-md shadow-emerald-600/20"
            >
                {busy ? 'Processing…' : !user ? 'Sign in to checkout' : !address ? 'Add delivery address' :
                    method === 'cod' ? 'Place Order' : 'Proceed to Checkout'}
            </button>
        </aside>
      </div>
    )
}
