import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAppContext } from '../context/AppContext'

const TICKETS_KEY = 'greencart_support_tickets_v1'
const PREFS_KEY = 'greencart_user_prefs_v1'

const DELIVERY_PRESETS = [
  'Ring doorbell on arrival',
  'Leave at front door',
  'Call me when outside',
  'Hand to security desk',
]

const FAQS = [
  {
    q: 'How fast is GreenCart delivery?',
    a: 'Most orders are packed and delivered within 30 minutes from your nearest fresh hub. Orders above ₹199 qualify for Free Express Delivery.',
  },
  {
    q: 'What if a vegetable or dairy item is not fresh?',
    a: 'We offer a 100% Freshness Guarantee. Raise a ticket within 24 hours of delivery for an instant replacement or full refund — no questions asked.',
  },
  {
    q: 'How does Smart List voice dictation work?',
    a: 'Open Smart List, tap Speak, and dictate your groceries in English, Hindi, or Hinglish. You can even say “budget 500” to auto-optimize packs within your limit.',
  },
  {
    q: 'What payment methods are accepted?',
    a: 'You can pay online securely via Stripe (cards/UPI) or choose Cash on Delivery at checkout.',
  },
]

function Icon({ name, className = 'w-4 h-4' }) {
  const props = {
    className,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.8',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  }
  switch (name) {
    case 'grid':
      return <svg {...props}><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /></svg>
    case 'pin':
      return <svg {...props}><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>
    case 'sliders':
      return <svg {...props}><line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" /><line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" /><line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" /><line x1="2" y1="14" x2="6" y2="14" /><line x1="10" y1="8" x2="14" y2="8" /><line x1="18" y1="16" x2="22" y2="16" /></svg>
    case 'headset':
      return <svg {...props}><path d="M3 18v-6a9 9 0 0 1 18 0v6" /><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z" /><path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3Z" /></svg>
    case 'bag':
      return <svg {...props}><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>
    case 'heart':
      return <svg {...props}><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>
    case 'logout':
      return <svg {...props}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>
    case 'shield':
      return <svg {...props}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></svg>
    default:
      return null
  }
}

const TABS = [
  { id: 'overview', label: 'Overview', icon: 'grid' },
  { id: 'addresses', label: 'Saved Addresses', icon: 'pin' },
  { id: 'preferences', label: 'Preferences', icon: 'sliders' },
  { id: 'support', label: 'Customer Support', icon: 'headset' },
]

export default function Profile() {
  const {
    user,
    authReady,
    setShowUserLogin,
    axios,
    currency,
    favorites,
    getCartCount,
    navigate,
    setUser,
    setCartItems,
  } = useAppContext()

  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = TABS.some((t) => t.id === searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'overview'

  const [orders, setOrders] = useState([])
  const [addresses, setAddresses] = useState([])
  const [loading, setLoading] = useState(true)

  const [issueType, setIssueType] = useState('Missing or damaged item')
  const [relatedOrder, setRelatedOrder] = useState('')
  const [message, setMessage] = useState('')
  const [openFaq, setOpenFaq] = useState(0)
  const [tickets, setTickets] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(TICKETS_KEY) || '[]')
    } catch {
      return []
    }
  })

  const [prefs, setPrefs] = useState(() => {
    try {
      return {
        deliveryNote: 'Ring doorbell on arrival',
        orderUpdates: true,
        weeklyDeals: true,
        lowStockAlerts: false,
        ...JSON.parse(localStorage.getItem(PREFS_KEY) || '{}'),
      }
    } catch {
      return {
        deliveryNote: 'Ring doorbell on arrival',
        orderUpdates: true,
        weeklyDeals: true,
        lowStockAlerts: false,
      }
    }
  })

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }
    let active = true
    setLoading(true)
    Promise.all([
      axios.get('/api/order/user').catch(() => ({ data: { success: false, orders: [] } })),
      axios.get('/api/address/get').catch(() => ({ data: { success: false, addresses: [] } })),
    ]).then(([ordersRes, addrRes]) => {
      if (!active) return
      if (ordersRes.data?.success) setOrders(ordersRes.data.orders || [])
      if (addrRes.data?.success) setAddresses(addrRes.data.addresses || [])
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [axios, user])

  const totalSpent = useMemo(
    () => orders.reduce((sum, o) => sum + (Number(o.amount) || 0), 0),
    [orders]
  )
  const deliveredCount = useMemo(
    () => orders.filter((o) => (o.status || '').toLowerCase().includes('deliver')).length,
    [orders]
  )

  const setTab = (tabId) => setSearchParams({ tab: tabId }, { replace: true })

  function submitTicket(e) {
    e.preventDefault()
    if (!message.trim()) return
    const ticket = {
      id: 'GC-' + Math.floor(10000 + Math.random() * 90000),
      issueType,
      relatedOrder: relatedOrder || null,
      message: message.trim(),
      status: 'Open · Agent assigned',
      createdAt: new Date().toISOString(),
    }
    const next = [ticket, ...tickets].slice(0, 10)
    setTickets(next)
    try {
      localStorage.setItem(TICKETS_KEY, JSON.stringify(next))
    } catch {
      // ignore
    }
    setMessage('')
    setRelatedOrder('')
    toast.success(`Ticket #${ticket.id} submitted! Average reply under 5 mins.`)
  }

  function savePreferences(e) {
    e.preventDefault()
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs))
    } catch {
      // ignore
    }
    toast.success('Preferences updated')
  }

  async function logout() {
    try {
      const { data } = await axios.get('/api/user/logout')
      if (data.success) {
        toast.success(data.message)
        setUser(null)
        setCartItems({})
        navigate('/')
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  if (authReady && !user) {
    return (
      <div className="my-16 py-16 px-6 rounded-3xl bg-gray-50 border border-gray-200/70 text-center max-w-lg mx-auto">
        <h1 className="text-2xl font-bold text-gray-900">Sign in to your account</h1>
        <p className="mt-2 text-sm text-gray-500">
          Manage orders, saved addresses, preferences, and 24/7 customer support.
        </p>
        <button
          type="button"
          onClick={() => setShowUserLogin(true)}
          className="mt-6 px-7 py-2.5 rounded-full bg-primary hover:bg-primary-dull text-white text-sm font-semibold transition cursor-pointer"
        >
          Sign in
        </button>
      </div>
    )
  }

  const userInitial = (user?.name || user?.email || 'U').charAt(0).toUpperCase()

  return (
    <main className="max-w-6xl mx-auto my-8 sm:my-12">
      <div className="grid lg:grid-cols-[280px_1fr] gap-8 items-start">
        {/* Left Sticky Account Sidebar */}
        <aside className="rounded-3xl border border-gray-200/80 bg-white shadow-sm overflow-hidden lg:sticky lg:top-24">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center gap-3.5">
              <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center text-xl font-bold shadow-md shadow-emerald-600/20 shrink-0">
                {userInitial}
              </div>
              <div className="min-w-0">
                <h1 className="font-bold text-base text-gray-900 truncate">
                  {user?.name || 'GreenCart Member'}
                </h1>
                <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                <span className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-semibold uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Fresh Member
                </span>
              </div>
            </div>
          </div>

          <nav className="p-3 space-y-1">
            {TABS.map((tab) => {
              const active = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTab(tab.id)}
                  className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                    active
                      ? 'bg-emerald-50 text-emerald-800 font-semibold'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon name={tab.icon} className={`w-4 h-4 ${active ? 'text-emerald-600' : 'text-gray-400'}`} />
                    {tab.label}
                  </span>
                  {tab.id === 'support' && tickets.length > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold">
                      {tickets.length}
                    </span>
                  )}
                </button>
              )
            })}

            <div className="my-2 border-t border-gray-100 pt-2 space-y-1">
              <Link
                to="/my-orders"
                className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition"
              >
                <span className="flex items-center gap-3">
                  <Icon name="bag" className="w-4 h-4 text-gray-400" />
                  My Orders
                </span>
                <span className="text-xs text-gray-400 tabular-nums">{orders.length}</span>
              </Link>
              <Link
                to="/wishlist"
                className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition"
              >
                <span className="flex items-center gap-3">
                  <Icon name="heart" className="w-4 h-4 text-gray-400" />
                  Saved Items
                </span>
                <span className="text-xs text-gray-400 tabular-nums">{favorites.length}</span>
              </Link>
            </div>

            <div className="border-t border-gray-100 pt-2">
              <button
                type="button"
                onClick={logout}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition cursor-pointer"
              >
                <Icon name="logout" className="w-4 h-4" />
                Sign out
              </button>
            </div>
          </nav>
        </aside>

        {/* Right Main Content */}
        <div className="min-w-0 space-y-6">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <>
              {/* KPI Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {[
                  { label: 'Total Orders', value: loading ? '…' : orders.length, sub: `${deliveredCount} delivered` },
                  { label: 'Total Spent', value: loading ? '…' : `${currency}${totalSpent.toFixed(0)}`, sub: 'All-time value' },
                  { label: 'Saved Items', value: favorites.length, sub: 'In wishlist' },
                  { label: 'In Basket', value: getCartCount(), sub: `${addresses.length} addresses` },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-gray-200/80 bg-white p-4 sm:p-5 shadow-2xs"
                  >
                    <p className="text-xs font-medium text-gray-500">{stat.label}</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1 tabular-nums">{stat.value}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">{stat.sub}</p>
                  </div>
                ))}
              </div>

              {/* Recent Orders + Quick Shortcuts */}
              <div className="grid md:grid-cols-2 gap-6">
                <section className="rounded-3xl border border-gray-200/80 bg-white p-6 shadow-2xs flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-base font-bold text-gray-900">Recent Orders</h2>
                    <Link to="/my-orders" className="text-xs font-semibold text-primary hover:underline">
                      View all →
                    </Link>
                  </div>

                  {orders.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
                      <p className="text-sm font-semibold text-gray-800">No orders yet</p>
                      <p className="text-xs text-gray-500 mt-1">Start exploring 90+ fresh essentials.</p>
                      <Link
                        to="/products"
                        className="mt-4 px-5 py-2 rounded-full bg-primary hover:bg-primary-dull text-white text-xs font-semibold transition"
                      >
                        Browse Store
                      </Link>
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {orders.slice(0, 4).map((order) => (
                        <div key={order._id} className="py-3 flex items-center justify-between gap-3 text-sm">
                          <div className="min-w-0">
                            <p className="font-semibold text-gray-900 truncate">
                              {order.items.length} {order.items.length === 1 ? 'item' : 'items'} · {order.status}
                            </p>
                            <p className="text-xs text-gray-400 mt-0.5">
                              {new Date(order.createdAt).toLocaleDateString()} · {order.paymentType}
                            </p>
                          </div>
                          <span className="font-bold text-gray-900 tabular-nums shrink-0">
                            {currency}{Number(order.amount || 0).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <section className="rounded-3xl border border-gray-200/80 bg-white p-6 shadow-2xs space-y-4">
                  <h2 className="text-base font-bold text-gray-900">Quick Actions</h2>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { title: 'Smart List', desc: 'Voice & budget', to: '/smart-list' },
                      { title: 'Saved Items', desc: `${favorites.length} favorites`, to: '/wishlist' },
                      { title: 'Add Address', desc: 'Fast checkout', to: '/add-address' },
                      { title: 'Get Support', desc: '24/7 live help', onClick: () => setTab('support') },
                    ].map((item) =>
                      item.to ? (
                        <Link
                          key={item.title}
                          to={item.to}
                          className="p-4 rounded-2xl bg-gray-50/80 hover:bg-emerald-50/70 border border-gray-100 hover:border-emerald-200 transition group"
                        >
                          <p className="font-semibold text-sm text-gray-900 group-hover:text-emerald-800">{item.title}</p>
                          <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
                        </Link>
                      ) : (
                        <button
                          key={item.title}
                          type="button"
                          onClick={item.onClick}
                          className="text-left p-4 rounded-2xl bg-gray-50/80 hover:bg-emerald-50/70 border border-gray-100 hover:border-emerald-200 transition group cursor-pointer"
                        >
                          <p className="font-semibold text-sm text-gray-900 group-hover:text-emerald-800">{item.title}</p>
                          <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
                        </button>
                      )
                    )}
                  </div>
                </section>
              </div>

              {/* Sleek Dark Slate Guarantee Banner */}
              <section className="rounded-3xl bg-gray-900 text-white p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                    <Icon name="shield" className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold">100% Freshness & 30-Min Express Promise</h3>
                    <p className="text-xs sm:text-sm text-gray-400 mt-1 max-w-xl leading-relaxed">
                      Free express delivery above {currency}199 and instant no-questions-asked refunds if any produce arrives below par.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setTab('support')}
                  className="px-5 py-2.5 rounded-full bg-white text-gray-900 hover:bg-emerald-50 text-xs sm:text-sm font-semibold transition cursor-pointer shrink-0"
                >
                  Contact Support
                </button>
              </section>
            </>
          )}

          {/* TAB 2: ADDRESSES */}
          {activeTab === 'addresses' && (
            <section className="rounded-3xl border border-gray-200/80 bg-white p-6 sm:p-7 shadow-2xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Saved Addresses</h2>
                  <p className="text-xs text-gray-500 mt-0.5">Manage your home and office delivery locations</p>
                </div>
                <Link
                  to="/add-address"
                  className="px-4 py-2 rounded-full bg-primary hover:bg-primary-dull text-white text-xs sm:text-sm font-semibold transition"
                >
                  + Add New Address
                </Link>
              </div>

              {addresses.length === 0 ? (
                <div className="py-12 px-6 rounded-2xl bg-gray-50 border border-gray-100 text-center">
                  <p className="font-semibold text-gray-900">No saved addresses yet</p>
                  <p className="text-xs text-gray-500 mt-1">Add a delivery address for faster one-tap checkout.</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {addresses.map((a, idx) => (
                    <div
                      key={a._id}
                      className="p-5 rounded-2xl bg-gray-50/70 border border-gray-200/70 space-y-1.5 text-sm"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-gray-900">
                          {a.firstName} {a.lastName}
                        </p>
                        {idx === addresses.length - 1 && (
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-semibold uppercase tracking-wide">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="text-gray-600">{a.street}</p>
                      <p className="text-gray-600">
                        {a.city}, {a.state} — {a.zipcode}
                      </p>
                      <p className="text-xs text-gray-500 pt-1">
                        {a.country} · {a.phone}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* TAB 3: PREFERENCES */}
          {activeTab === 'preferences' && (
            <form
              onSubmit={savePreferences}
              className="rounded-3xl border border-gray-200/80 bg-white p-6 sm:p-7 shadow-2xs space-y-6"
            >
              <div>
                <h2 className="text-xl font-bold text-gray-900">Delivery & Notification Preferences</h2>
                <p className="text-xs text-gray-500 mt-0.5">Personalize how GreenCart delivers and keeps you updated</p>
              </div>

              <div className="space-y-2.5">
                <label htmlFor="delivery-note" className="block text-sm font-semibold text-gray-800">
                  Default Delivery Instructions
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {DELIVERY_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setPrefs((p) => ({ ...p, deliveryNote: preset }))}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer ${
                        prefs.deliveryNote === preset
                          ? 'bg-emerald-600 text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <input
                  id="delivery-note"
                  type="text"
                  value={prefs.deliveryNote}
                  onChange={(e) => setPrefs((p) => ({ ...p, deliveryNote: e.target.value }))}
                  placeholder="Custom delivery instructions..."
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 focus:bg-white focus:border-emerald-500 outline-none text-sm"
                />
              </div>

              <div className="divide-y divide-gray-100 border-t border-gray-100">
                {[
                  { key: 'orderUpdates', title: 'Live Order & Delivery Updates', desc: 'Instant updates when your basket is packed and out for delivery' },
                  { key: 'weeklyDeals', title: 'Weekly Fresh Deals', desc: 'Curated discounts on seasonal produce, dairy, and pantry staples' },
                  { key: 'lowStockAlerts', title: 'Saved Item Restock Alerts', desc: 'Notify me when a favorited item is back in stock' },
                ].map((item) => {
                  const enabled = Boolean(prefs[item.key])
                  return (
                    <div key={item.key} className="py-4 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{item.title}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={enabled}
                        onClick={() => setPrefs((p) => ({ ...p, [item.key]: !p[item.key] }))}
                        className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
                          enabled ? 'bg-emerald-600' : 'bg-gray-200'
                        }`}
                      >
                        <span
                          className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                            enabled ? 'translate-x-5.5' : 'translate-x-0.5'
                          }`}
                        />
                      </button>
                    </div>
                  )
                })}
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-dull text-white text-sm font-semibold transition cursor-pointer shadow-xs"
              >
                Save Preferences
              </button>
            </form>
          )}

          {/* TAB 4: CUSTOMER SUPPORT */}
          {activeTab === 'support' && (
            <div className="space-y-6">
              {/* Contact Channels */}
              <div className="grid sm:grid-cols-3 gap-3.5">
                {[
                  { title: '24/7 Helpline', value: '1800-123-FRESH', sub: 'Toll-free phone support' },
                  { title: 'Email Desk', value: 'help@greencart.dev', sub: 'Detailed order queries' },
                  { title: 'Avg Response', value: 'Under 5 mins', sub: 'Live delivery rescue' },
                ].map((ch) => (
                  <div
                    key={ch.title}
                    className="p-4 rounded-2xl bg-white border border-gray-200/80 shadow-2xs"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                      {ch.title}
                    </p>
                    <p className="text-sm font-bold text-gray-900 mt-1 break-all">{ch.value}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{ch.sub}</p>
                  </div>
                ))}
              </div>

              <div className="grid xl:grid-cols-[1.15fr_1fr] gap-6 items-start">
                {/* Support Ticket Composer */}
                <div className="space-y-6">
                  <form
                    onSubmit={submitTicket}
                    className="rounded-3xl border border-gray-200/80 bg-white p-6 shadow-2xs space-y-4"
                  >
                    <div>
                      <h2 className="text-lg font-bold text-gray-900">Raise a Support Request</h2>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Our support team resolves freshness, delivery, and billing issues right away.
                      </p>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1.5">Topic</label>
                        <select
                          value={issueType}
                          onChange={(e) => setIssueType(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm outline-none focus:border-emerald-500"
                        >
                          <option>Missing or damaged item</option>
                          <option>Late delivery</option>
                          <option>Payment or refund</option>
                          <option>Quality / freshness issue</option>
                          <option>Account or Smart List help</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                          Related Order <span className="font-normal text-gray-400">(optional)</span>
                        </label>
                        <select
                          value={relatedOrder}
                          onChange={(e) => setRelatedOrder(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm outline-none focus:border-emerald-500"
                        >
                          <option value="">General inquiry</option>
                          {orders.map((o) => (
                            <option key={o._id} value={o._id}>
                              #{o._id.slice(-6)} · {new Date(o.createdAt).toLocaleDateString()} ({currency}{Number(o.amount || 0).toFixed(0)})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                        Describe your issue
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Tell us what happened so we can help immediately..."
                        className="w-full p-3.5 rounded-xl border border-gray-200 bg-gray-50/50 focus:bg-white focus:border-emerald-500 outline-none text-sm"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 rounded-xl bg-primary hover:bg-primary-dull text-white text-sm font-semibold transition cursor-pointer shadow-sm shadow-emerald-600/20"
                    >
                      Submit Support Ticket
                    </button>
                  </form>

                  {tickets.length > 0 && (
                    <section className="rounded-3xl border border-gray-200/80 bg-white p-6 shadow-2xs space-y-3">
                      <h3 className="text-base font-bold text-gray-900">Your Support Tickets</h3>
                      <div className="divide-y divide-gray-100">
                        {tickets.map((t) => (
                          <div key={t.id} className="py-3 space-y-1">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <span className="text-xs font-bold text-gray-900 font-mono">
                                #{t.id} · {t.issueType}
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold">
                                {t.status}
                              </span>
                            </div>
                            <p className="text-xs text-gray-600 leading-relaxed">{t.message}</p>
                            <p className="text-[11px] text-gray-400">
                              {new Date(t.createdAt).toLocaleString()}
                              {t.relatedOrder ? ` · Order #${t.relatedOrder.slice(-6)}` : ''}
                            </p>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                </div>

                {/* FAQ Accordion */}
                <section className="rounded-3xl border border-gray-200/80 bg-white p-6 shadow-2xs space-y-2">
                  <h2 className="text-lg font-bold text-gray-900 mb-2">Frequently Asked Questions</h2>
                  <div className="divide-y divide-gray-100">
                    {FAQS.map((faq, idx) => {
                      const isOpen = openFaq === idx
                      return (
                        <div key={faq.q} className="py-3.5">
                          <button
                            type="button"
                            onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                            className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
                          >
                            <span className="text-sm font-semibold text-gray-900">{faq.q}</span>
                            <span
                              className={`text-lg text-emerald-700 font-medium shrink-0 transition-transform duration-200 ${
                                isOpen ? 'rotate-45' : ''
                              }`}
                            >
                              +
                            </span>
                          </button>
                          {isOpen && (
                            <p className="mt-2 text-xs text-gray-600 leading-relaxed">{faq.a}</p>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </section>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
