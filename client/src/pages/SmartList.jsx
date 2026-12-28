import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAppContext } from '../context/AppContext'
import { useVoiceGrocery } from '../hooks/useVoiceGrocery'
import potato from '../assets/potato_image_1.png'
import milk from '../assets/amul_milk_image.png'
import spinach from '../assets/spinach_image_1.png'

const SAVED_LISTS_KEY = 'greencart_smart_lists_v1'

const QUICK_STAPLES = [
  '1 kg aloo',
  '1 L doodh',
  '500 g palak',
  '200 g paneer',
  '500 g tomatoes',
  '1 kg onions',
  '6 eggs',
  '1 pack curd',
]

const BUNDLES = [
  {
    name: 'Daily Essentials',
    tag: '5 items · Hinglish',
    text: '1 kg aloo\n1 L doodh\naadha kilo palak\n200 g paneer\n500 g tamatar',
  },
  {
    name: 'Fresh Veggie Box',
    tag: '4 items',
    text: '1 kg potatoes\n500 g tomatoes\n500 g onions\n500 g carrots',
  },
  {
    name: 'Dairy & Breakfast',
    tag: '4 items',
    text: '1 L milk\n6 eggs\n1 pack curd\n1 pack oats',
  },
]

const BUDGET_PRESETS = ['', '200', '500', '1000']

const VOICE_LANGS = [
  { code: 'auto', label: 'Auto (English + Hindi)' },
  { code: 'hi-IN', label: 'हिन्दी (Hindi)' },
  { code: 'en-IN', label: 'English (India)' },
  { code: 'en-US', label: 'English (US)' },
]

const button =
  'rounded-xl bg-primary text-white font-semibold py-3 px-5 hover:bg-primary-dull active:scale-[0.99] transition shadow-sm shadow-emerald-600/20 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'
const field =
  'rounded-xl border border-gray-200 bg-gray-50/50 focus-within:bg-white focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/15 transition'
const labelFor = (o) =>
  [o.brand && !o.name.toLowerCase().includes(o.brand.toLowerCase()) && o.brand, o.name]
    .filter(Boolean)
    .join(' ')

function splitItems(text) {
  return text
    .split(/[,;\n&]+|\s+(?:and|aur|और|plus)\s+/i)
    .map((s) => s.trim())
    .filter(Boolean)
}

function MicIcon({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" x2="12" y1="19" y2="22" />
    </svg>
  )
}

function SpeakerIcon({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  )
}

function ListItem({ row, money, choose, removeRow, busy }) {
  const { selected, options, problem, locked, replaced } = row
  return (
    <li className="py-5 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className="break-words min-w-0 text-xs font-medium uppercase tracking-wide text-gray-500">
          {row.label}
        </p>
        <div className="flex items-center gap-3 shrink-0">
          {(locked || selected) && (
            <button
              disabled={busy}
              onClick={() => choose(row.key, locked ? null : selected.id)}
              aria-label={(locked ? 'Unlock ' : 'Lock ') + row.label}
              aria-pressed={locked}
              className="text-xs text-emerald-700 hover:text-emerald-800 font-semibold cursor-pointer underline underline-offset-4"
            >
              {locked ? 'Unlock' : 'Lock choice'}
            </button>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={() => removeRow(row.label)}
            aria-label={'Remove ' + row.label}
            className="text-xs text-gray-400 hover:text-red-600 font-medium cursor-pointer transition"
          >
            Remove
          </button>
        </div>
      </div>

      {problem && (
        <p className="text-sm text-amber-900 bg-amber-50 border border-amber-200/70 rounded-xl p-3">
          {problem}
        </p>
      )}

      {selected && (
        <div className="flex gap-3.5 items-center">
          <div className="h-14 w-14 rounded-xl bg-gray-50 border border-gray-100 p-1.5 flex items-center justify-center shrink-0">
            <img src={selected.image} alt="" className="max-h-full max-w-full object-contain" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-gray-900 break-words">{labelFor(selected)}</p>
            <p className="text-xs text-gray-500 mt-0.5">
              {selected.quantity} × {selected.pack} · {money(selected.cost / selected.quantity)} each
            </p>
            <p className="text-xs text-emerald-700 font-medium mt-1">
              {row.reason}
              {selected.surplus > 0 && ' · ' + Number(selected.surplus.toFixed(3)) + ' ' + row.unit + ' extra'}
            </p>
          </div>
          <p className="font-semibold text-gray-900 tabular-nums">{money(selected.cost)}</p>
        </div>
      )}

      {replaced && (
        <p className="text-xs bg-emerald-50 border border-emerald-100 text-emerald-900 rounded-xl p-3">
          Switching from {labelFor(replaced)} saves {money(replaced.cost - selected.cost)} before tax.{' '}
          <button
            className="cursor-pointer underline font-semibold"
            disabled={busy}
            onClick={() => choose(row.key, replaced.id)}
          >
            Keep original
          </button>
        </p>
      )}

      {(options.length > 1 || (!selected && options.length > 0)) && (
        <select
          aria-label={'Choose a product for ' + row.label}
          disabled={busy}
          className="block w-full min-w-0 border border-gray-200 bg-white rounded-xl p-2.5 text-sm outline-none focus:border-emerald-500"
          value={selected?.id || ''}
          onChange={(e) => choose(row.key, e.target.value)}
        >
          {!selected && (
            <option value="" disabled>
              Choose an alternative
            </option>
          )}
          {options.map((o) => (
            <option key={o.id} value={o.id} disabled={!o.available}>
              {labelFor(o)} · {o.quantity} × {o.pack} · {money(o.cost)}
              {!o.available ? ' (unavailable)' : !o.exact ? ' (substitute)' : ''}
            </option>
          ))}
        </select>
      )}
    </li>
  )
}

function StarterPanel({ loadBundle, savedLists, loadSaved, deleteSaved, busy }) {
  return (
    <div className="space-y-6 self-start">
      <section className="rounded-2xl bg-gradient-to-br from-emerald-50/90 to-teal-50/50 border border-emerald-100 p-6 sm:p-7">
        <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold uppercase tracking-wider mb-3">
          Voice & Multilingual
        </span>
        <h2 className="text-xl font-bold text-gray-900">Speak or type your grocery list</h2>
        <p className="mt-1.5 text-gray-600 text-sm leading-relaxed">
          Tap the mic and say things like <span className="font-medium text-gray-800">“1 kg aloo, 1 L doodh, budget 500”</span>. GreenCart matches pack sizes, optimizes for your budget, and lets you review every item.
        </p>

        <div className="my-5 divide-y divide-emerald-900/10">
          {[
            [potato, '“1 kg aloo”', 'Potatoes'],
            [milk, '“1 L doodh”', 'Milk'],
            [spinach, '“aadha kilo palak”', 'Spinach · 500 g'],
          ].map(([src, query, name]) => (
            <div key={query} className="py-2.5 flex gap-3.5 items-center">
              <div className="w-11 h-11 rounded-xl bg-white border border-emerald-100 p-1.5 flex items-center justify-center shrink-0">
                <img src={src} className="max-h-full max-w-full object-contain" alt="" />
              </div>
              <div className="flex-1 text-sm text-gray-600 font-mono">{query}</div>
              <span className="font-semibold text-sm text-gray-900 text-right">{name}</span>
            </div>
          ))}
        </div>

        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800 mb-2.5">
          One-click starter bundles
        </p>
        <div className="grid sm:grid-cols-3 gap-2.5">
          {BUNDLES.map((b) => (
            <button
              key={b.name}
              type="button"
              disabled={busy}
              onClick={() => loadBundle(b.text)}
              className="text-left p-3 rounded-xl bg-white hover:bg-emerald-600 text-gray-900 hover:text-white border border-emerald-200/80 hover:border-emerald-600 transition cursor-pointer shadow-2xs group"
            >
              <p className="font-semibold text-sm leading-snug">{b.name}</p>
              <p className="text-xs text-gray-500 group-hover:text-emerald-100 mt-0.5">{b.tag}</p>
            </button>
          ))}
        </div>
      </section>

      {savedLists.length > 0 && (
        <section className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-2xs">
          <h3 className="text-base font-bold text-gray-900">Your Saved Lists</h3>
          <p className="text-xs text-gray-500 mt-0.5">Reload a repeat grocery list in one click</p>
          <ul className="mt-4 divide-y divide-gray-100">
            {savedLists.map((item) => (
              <li key={item.id} className="py-3 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => loadSaved(item)}
                  className="text-left min-w-0 flex-1 group cursor-pointer"
                >
                  <p className="font-semibold text-sm text-gray-900 group-hover:text-emerald-700 truncate">
                    {item.name}
                  </p>
                  <p className="text-xs text-gray-500 truncate mt-0.5">
                    {splitItems(item.text).length} items
                    {item.budget ? ` · Budget ${item.budget}` : ''}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => deleteSaved(item.id)}
                  className="text-xs text-gray-400 hover:text-red-600 cursor-pointer px-2 py-1"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

export default function SmartList() {
  const { axios, user, products, cartItems, saveCart, navigate, authReady, currency, fetchProducts } =
    useAppContext()
  const [text, setText] = useState('')
  const [budget, setBudget] = useState('')
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [voiceLang, setVoiceLang] = useState('auto')
  const [quickTab, setQuickTab] = useState('Popular')
  const [autoPreviewVoice, setAutoPreviewVoice] = useState(true)
  const [showSaveInput, setShowSaveInput] = useState(false)
  const [listName, setListName] = useState('')
  const [savedLists, setSavedLists] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(SAVED_LISTS_KEY) || '[]')
    } catch {
      return []
    }
  })

  const latestTextRef = useRef(text)
  latestTextRef.current = text
  const latestBudgetRef = useRef(budget)
  latestBudgetRef.current = budget
  const voiceAddedRef = useRef(false)

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_LISTS_KEY, JSON.stringify(savedLists))
    } catch {
      // ignore quota errors
    }
  }, [savedLists])

  const plan = result?.cart === cartItems && result?.user === user ? result.plan : null
  const quote = plan?.quote
  const symbol = quote ? (quote.currency === 'INR' ? '₹' : '$') : currency
  const money = (minor) => symbol + (minor / 100).toFixed(2)
  const cart = Object.entries(cartItems).map(([product, quantity]) => ({ product, quantity }))
  const parsedChips = useMemo(() => splitItems(text), [text])

  const quickCategories = useMemo(() => {
    const cats = [...new Set(products.filter((p) => p.inStock).map((p) => p.category))]
    return ['Popular', ...cats]
  }, [products])

  const quickItems = useMemo(() => {
    if (quickTab === 'Popular') return QUICK_STAPLES
    return products
      .filter((p) => p.inStock && p.category === quickTab)
      .map((p) => {
        const cat = (p.category || '').toLowerCase()
        if (cat === 'vegetables' || cat === 'fruits') return `500 g ${p.name}`
        if (cat === 'dairy' && p.name.toLowerCase().includes('milk')) return `1 L ${p.name}`
        return `1 pack ${p.name}`
      })
  }, [quickTab, products])

  async function preview(locks = {}, list = text, budgetOverride = undefined) {
    const targetList = list.trim()
    if (!targetList) return
    const targetBudget = budgetOverride !== undefined ? budgetOverride : budget
    setError('')
    setBusy(true)
    try {
      const budgetMinor = targetBudget ? Math.round(Number(targetBudget) * 100) : null
      const { data } = await axios.post(user ? '/api/cart/plan/mine' : '/api/cart/plan', {
        text: targetList,
        budgetMinor,
        locks,
        cart,
      })
      if (!data.success) throw new Error(data.message)
      const kept = data.plan.rows
        .filter((row) => row.locked)
        .map((row) => [row.key, locks[row.key]])
      setResult({ plan: data.plan, locks: Object.fromEntries(kept), user, cart: cartItems })
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  const voice = useVoiceGrocery({
    lang: voiceLang,
    products,
    onResult: (newItems, detected) => {
      voiceAddedRef.current = true
      setText((prev) => {
        const prefix = prev.trim() ? prev.trim() + '\n' : ''
        const next = prefix + newItems.join('\n')
        latestTextRef.current = next
        return next
      })
      setResult((old) => (old ? { ...old, plan: null } : null))
      setError('')
      toast.success(
        `Added ${newItems.length} ${newItems.length === 1 ? 'item' : 'items'}${detected ? ` (${detected})` : ''}`
      )
    },
    onBudget: (spokenBudget) => {
      voiceAddedRef.current = true
      setBudget(spokenBudget)
      latestBudgetRef.current = spokenBudget
      setResult((old) => (old ? { ...old, plan: null } : null))
      toast.success(`Budget set to ${currency}${spokenBudget}`)
    },
    onClear: () => {
      setText('')
      latestTextRef.current = ''
      setResult(null)
      setError('')
      toast('List cleared by voice')
    },
    onStop: () => {
      if (autoPreviewVoice && voiceAddedRef.current && latestTextRef.current.trim()) {
        voiceAddedRef.current = false
        preview({}, latestTextRef.current, latestBudgetRef.current)
      } else {
        voiceAddedRef.current = false
      }
    },
  })

  function choose(key, id) {
    const locks = { ...result.locks }
    if (id) locks[key] = id
    else delete locks[key]
    preview(locks)
  }

  function removeChip(indexToRemove) {
    const remaining = parsedChips.filter((_, i) => i !== indexToRemove)
    const nextText = remaining.join('\n')
    edit(nextText)
    if (plan && nextText.trim()) {
      preview(result?.locks || {}, nextText)
    }
  }

  function removePreviewRow(rowLabel) {
    const parts = rowLabel.split(' + ').map((p) => p.trim().toLowerCase())
    const remaining = parsedChips.filter((item) => !parts.includes(item.toLowerCase()))
    const nextText = remaining.join('\n')
    edit(nextText)
    if (nextText.trim()) {
      preview(result?.locks || {}, nextText)
    }
  }

  function appendStaple(staple) {
    const next = text.trim() ? `${text.trim()}\n${staple}` : staple
    edit(next)
  }

  function saveCurrentList(e) {
    e.preventDefault()
    if (!listName.trim() || !text.trim()) return
    const entry = {
      id: Date.now().toString(),
      name: listName.trim(),
      text: text.trim(),
      budget,
    }
    setSavedLists((prev) => [entry, ...prev].slice(0, 12))
    setListName('')
    setShowSaveInput(false)
    toast.success(`Saved "${entry.name}"`)
  }

  function loadSaved(item) {
    setText(item.text)
    setBudget(item.budget || '')
    preview({}, item.text, item.budget || '')
  }

  function deleteSaved(id) {
    setSavedLists((prev) => prev.filter((item) => item.id !== id))
    toast.success('Saved list removed')
  }

  function speakSummary() {
    if (!plan || !quote) return
    if (voice.speaking) {
      voice.stopSpeaking()
      return
    }
    const matched = plan.rows.filter((r) => r.selected)
    const totalNum = (quote.totalMinor / 100).toFixed(2)
    const currencyWord = quote.currency === 'INR' ? 'rupees' : 'dollars'
    const parts = [
      `Matched ${matched.length} of ${plan.rows.length} items.`,
      `Your cart total with tax is ${totalNum} ${currencyWord}.`,
    ]
    if (plan.savings > 0) {
      parts.push(`Budget swaps save ${(plan.savings / 100).toFixed(2)} ${currencyWord}.`)
    }
    if (plan.overBudget) {
      parts.push('This basket is currently over your budget.')
    } else if (plan.complete) {
      parts.push('Everything is in stock and ready to add to your cart.')
    }
    voice.speak(parts.join(' '))
  }

  async function copyList() {
    if (!text.trim()) return
    try {
      await navigator.clipboard.writeText(text.trim())
      toast.success('List copied to clipboard')
    } catch {
      toast.error('Could not copy list')
    }
  }

  async function add() {
    if (!plan?.complete || plan.overBudget || busy) return
    setBusy(true)
    setError('')
    try {
      const items = quote.items.map(({ product, quantity }) => ({ product, quantity }))
      const { data } = await axios.post('/api/order/quote', { items })
      if (!data.success || data.quote.revision !== quote.revision) {
        await Promise.all([fetchProducts(), preview(result.locks)])
        setError('Prices or stock changed. Check the latest preview before adding.')
        return
      }
      saveCart(Object.fromEntries(items.map((i) => [i.product, i.quantity])))
      toast.success('List added to your cart')
      navigate('/cart')
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  function edit(value) {
    setText(value)
    setResult((old) => (value && old ? { ...old, plan: null } : null))
    setError('')
  }

  return (
    <main className="max-w-6xl mx-auto pt-8 sm:pt-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold uppercase tracking-wider mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
            Voice-Powered Smart Basket
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-gray-900">Smart List</h1>
          <p className="mt-2 text-gray-600 text-sm sm:text-base">
            Speak or type your groceries in English, Hinglish, or Hindi. We match packs, optimize for your budget, and fill your cart in seconds.
          </p>
        </div>

        {/* Voice Language Control */}
        <div className="flex items-center gap-2 text-xs">
          <label htmlFor="voice-lang" className="text-gray-500 font-medium shrink-0">
            Voice language:
          </label>
          <select
            id="voice-lang"
            value={voiceLang}
            disabled={voice.listening}
            onChange={(e) => setVoiceLang(e.target.value)}
            className="border border-gray-200 bg-white rounded-xl px-3 py-2 text-xs font-medium text-gray-800 outline-none focus:border-emerald-500 cursor-pointer disabled:opacity-60"
          >
            {VOICE_LANGS.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid lg:grid-cols-[2fr_3fr] gap-8 lg:gap-10 mt-8 items-start">
        {/* Left: Input + Voice Studio */}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            preview(result?.locks)
          }}
          className="space-y-5 min-w-0 bg-white border border-gray-200/80 rounded-2xl p-5 sm:p-6 shadow-2xs"
        >
          {/* Voice Action Banner */}
          <div
            className={`rounded-2xl p-4 border transition-all ${
              voice.listening
                ? 'bg-red-50/80 border-red-200'
                : 'bg-emerald-50/60 border-emerald-100'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-900">
                  {voice.listening ? 'Listening to your list…' : 'Dictate with your voice'}
                </p>
                <p className="text-xs text-gray-600 mt-0.5">
                  {voice.listening
                    ? 'Say items & budget, e.g. “1 kg aloo and 1 L milk, budget 500”'
                    : voice.supported
                    ? 'Hands-free English, Hinglish & Hindi voice input'
                    : 'Voice requires Chrome, Edge, or Safari'}
                </p>
              </div>
              <button
                type="button"
                disabled={!voice.supported || busy}
                onClick={voice.toggle}
                aria-pressed={voice.listening}
                className={`relative shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  voice.listening
                    ? 'bg-red-600 hover:bg-red-700 text-white shadow-md shadow-red-600/25'
                    : 'bg-primary hover:bg-primary-dull text-white shadow-sm shadow-emerald-600/20'
                }`}
              >
                {voice.listening && (
                  <span className="absolute -inset-1 rounded-full border-2 border-red-400 animate-ping opacity-40 pointer-events-none" />
                )}
                <MicIcon className="w-4 h-4" />
                <span>{voice.listening ? 'Stop' : 'Speak'}</span>
              </button>
            </div>

            {voice.listening && (
              <div className="mt-3 px-3 py-2.5 rounded-xl bg-white/90 border border-red-100 text-xs text-gray-700 flex items-center gap-3">
                {/* Live Mic Audio Level Bars */}
                <div className="flex items-end gap-0.5 h-4 shrink-0" aria-hidden="true">
                  {[0.35, 0.7, 1, 0.65, 0.4].map((weight, i) => {
                    const heightPct = Math.max(22, Math.min(100, Math.round(voice.audioLevel * weight * 130)))
                    return (
                      <span
                        key={i}
                        className="w-1 rounded-full bg-red-500 transition-all duration-75"
                        style={{ height: `${heightPct}%` }}
                      />
                    )
                  })}
                </div>
                <span className="italic truncate flex-1">
                  {voice.interim || 'Listening… speak in English, Hindi, or Hinglish'}
                </span>
                {voice.detectedLang && (
                  <span className="shrink-0 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-semibold">
                    {voice.detectedLang}
                  </span>
                )}
              </div>
            )}

            {voice.error && (
              <p role="alert" className="mt-2.5 text-xs text-red-700 font-medium">
                {voice.error}
              </p>
            )}

            {voice.supported && (
              <label className="mt-3 flex items-center gap-2 text-xs text-gray-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoPreviewVoice}
                  onChange={(e) => setAutoPreviewVoice(e.target.checked)}
                  className="accent-emerald-600 rounded cursor-pointer"
                />
                Auto-preview basket when I stop speaking
              </label>
            )}
          </div>

          {/* Grocery List Textarea */}
          <div>
            <div className="flex justify-between items-center gap-3 mb-2">
              <label htmlFor="list" className="text-sm font-semibold text-gray-800">
                Grocery list
                {parsedChips.length > 0 && (
                  <span className="ml-2 text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    {parsedChips.length}/30
                  </span>
                )}
              </label>
              <div className="flex items-center gap-3">
                {text.trim() && (
                  <>
                    <button
                      type="button"
                      onClick={() => setShowSaveInput((v) => !v)}
                      className="cursor-pointer text-xs font-medium text-emerald-700 hover:underline"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={copyList}
                      className="cursor-pointer text-xs font-medium text-gray-500 hover:text-gray-800 hover:underline"
                    >
                      Copy
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      className="cursor-pointer text-xs font-medium text-gray-500 hover:text-red-600 underline"
                      onClick={() => edit('')}
                    >
                      Clear
                    </button>
                  </>
                )}
              </div>
            </div>

            {showSaveInput && (
              <div className="mb-2.5 flex gap-2">
                <input
                  type="text"
                  value={listName}
                  onChange={(e) => setListName(e.target.value)}
                  placeholder="List name (e.g. Weekly Groceries)"
                  maxLength={40}
                  className="flex-1 text-xs px-3 py-2 rounded-xl border border-gray-200 outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={saveCurrentList}
                  disabled={!listName.trim()}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                >
                  Save
                </button>
              </div>
            )}

            <textarea
              id="list"
              rows={5}
              value={text}
              required
              maxLength={2000}
              disabled={busy}
              className={field + ' p-4 block w-full text-sm leading-7 outline-none'}
              placeholder={'1 kg aloo, 1 L milk\n500 g spinach\n200 g paneer'}
              onChange={(e) => edit(e.target.value)}
            />

            {/* Parsed Removable Chips */}
            {parsedChips.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2.5">
                {parsedChips.map((chip, idx) => (
                  <span
                    key={`${chip}-${idx}`}
                    className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-full bg-gray-100 text-gray-700 text-xs font-medium"
                  >
                    <span className="max-w-36 truncate">{chip}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${chip}`}
                      onClick={() => removeChip(idx)}
                      className="w-4 h-4 rounded-full hover:bg-gray-300/80 flex items-center justify-center text-gray-500 hover:text-gray-900 cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Quick-Add All Store Items by Category */}
            <div className="mt-3.5 pt-3 border-t border-gray-100">
              <div className="flex items-center justify-between gap-2 mb-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                  Quick add ({products.filter((p) => p.inStock).length} store items)
                </p>
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2">
                {quickCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setQuickTab(cat)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition cursor-pointer ${
                      quickTab === cat
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
                {quickItems.map((item) => (
                  <button
                    key={item}
                    type="button"
                    disabled={busy}
                    onClick={() => appendStaple(item)}
                    className="px-2.5 py-1 rounded-full border border-gray-200 hover:border-emerald-300 hover:bg-emerald-50 text-gray-600 hover:text-emerald-800 text-xs font-medium transition cursor-pointer"
                  >
                    + {item}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Budget Control + Presets */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label className="text-sm font-semibold text-gray-800" htmlFor="budget">
                Cart budget <span className="font-normal text-gray-400">(optional)</span>
              </label>
              <div className="flex items-center gap-1">
                {BUDGET_PRESETS.map((preset) => {
                  const active = budget === preset
                  return (
                    <button
                      key={preset || 'none'}
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        setBudget(preset)
                        setError('')
                        setResult((old) => old && { ...old, plan: null })
                      }}
                      className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition cursor-pointer ${
                        active
                          ? 'bg-emerald-600 text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {preset ? `${currency}${preset}` : 'Any'}
                    </button>
                  )
                })}
              </div>
            </div>
            <div className={field + ' mt-2 flex items-center gap-2 px-4'}>
              <span className="text-gray-500 font-medium">{currency}</span>
              <input
                id="budget"
                type="number"
                min="0.01"
                max="999999.99"
                step="0.01"
                inputMode="decimal"
                placeholder="No limit"
                className="w-full py-2.5 bg-transparent text-sm outline-none"
                value={budget}
                disabled={busy}
                onChange={(e) => {
                  setBudget(e.target.value)
                  setError('')
                  setResult((old) => old && { ...old, plan: null })
                }}
              />
            </div>
            <p className="text-xs mt-2 text-gray-500">
              Includes tax and everything already in your{' '}
              <Link to="/cart" className="underline text-emerald-700">
                cart
              </Link>
              .
            </p>
          </div>

          <button className={button + ' w-full text-sm'} disabled={busy || !authReady || !text.trim()}>
            {busy ? 'Checking catalog…' : 'Preview basket'}
          </button>

          {user && (
            <p className="text-gray-500 text-xs leading-relaxed">
              Matches favor products from your last 30 delivered orders. Lock any choice to keep it fixed during budget optimization.
            </p>
          )}
          {error && !plan && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}
        </form>

        {/* Right: Starter / Saved Lists OR Basket Preview */}
        {!plan ? (
          <StarterPanel
            busy={busy}
            savedLists={savedLists}
            loadSaved={loadSaved}
            deleteSaved={deleteSaved}
            loadBundle={(bundleText) => {
              if (!busy) {
                edit(bundleText)
                preview({}, bundleText)
              }
            }}
          />
        ) : (
          <section
            className="min-w-0 rounded-2xl border border-gray-200/80 bg-white shadow-2xs px-5 md:px-6 py-6"
            aria-busy={busy}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <h2 className="text-xl font-bold text-gray-900">Basket Preview</h2>
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold">
                  {plan.rows.filter((r) => r.selected).length} of {plan.rows.length} matched
                </span>
              </div>

              {voice.ttsSupported && quote && (
                <button
                  type="button"
                  onClick={speakSummary}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                    voice.speaking
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-gray-50 hover:bg-emerald-50 text-gray-700 hover:text-emerald-800 border-gray-200'
                  }`}
                >
                  <SpeakerIcon className="w-3.5 h-3.5" />
                  {voice.speaking ? 'Stop reading' : 'Read aloud'}
                </button>
              )}
            </div>

            {plan.complete && plan.budgetMinor !== null && (
              <div className="mt-4 text-sm">
                <div className="flex justify-between gap-3 mb-2">
                  <span className="text-gray-600">Cart with tax</span>
                  <span className="font-semibold tabular-nums">
                    {money(quote.totalMinor)} of {money(plan.budgetMinor)}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                  <div
                    className={
                      'h-full rounded-full transition-all ' +
                      (plan.overBudget ? 'bg-amber-500' : 'bg-emerald-500')
                    }
                    style={{ width: Math.min(100, (100 * quote.totalMinor) / plan.budgetMinor) + '%' }}
                  />
                </div>
              </div>
            )}

            <ul className="divide-y divide-gray-200/80">
              {plan.rows.map((row) => (
                <ListItem
                  key={row.key}
                  row={row}
                  money={money}
                  choose={choose}
                  removeRow={removePreviewRow}
                  busy={busy}
                />
              ))}
            </ul>

            <div aria-live="polite" className="border-t border-gray-200/80 pt-4 space-y-2 text-sm">
              {quote && (
                <>
                  {plan.existing > 0 && (
                    <p className="flex justify-between text-gray-600">
                      <span>Already in cart</span>
                      <span className="tabular-nums">{money(plan.existing)}</span>
                    </p>
                  )}
                  <p className="flex justify-between text-gray-600">
                    <span>New items</span>
                    <span className="tabular-nums">{money(quote.subtotalMinor - plan.existing)}</span>
                  </p>
                  <p className="flex justify-between text-gray-600">
                    <span>Tax (2%)</span>
                    <span className="tabular-nums">{money(quote.taxMinor)}</span>
                  </p>
                  <p className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t border-gray-100">
                    <span>{plan.complete ? 'Cart total' : 'Matched items only'}</span>
                    <span className="tabular-nums">{money(quote.totalMinor)}</span>
                  </p>
                  {plan.savings > 0 && (
                    <p className="text-emerald-700 font-medium">
                      Suggested swaps save {money(plan.savings)} including tax.
                    </p>
                  )}
                </>
              )}
              {!plan.complete ? (
                <p className="text-amber-800 bg-amber-50 rounded-xl p-3 text-xs font-medium">
                  Resolve or remove every unmatched request before adding this list.
                </p>
              ) : plan.overBudget ? (
                <p className="text-amber-800 bg-amber-50 rounded-xl p-3 text-xs font-medium">
                  {money(quote.totalMinor - plan.budgetMinor)} over budget. Unlock a choice, remove an item, or raise the limit.
                </p>
              ) : (
                plan.budgetMinor !== null && (
                  <p className="text-emerald-700 text-xs font-medium">
                    {money(plan.budgetMinor - quote.totalMinor)} left in your budget.
                  </p>
                )
              )}
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-600 mt-3">
                {error}
              </p>
            )}
            <button
              onClick={add}
              className={button + ' w-full mt-5 text-sm'}
              disabled={busy || !plan.complete || plan.overBudget}
            >
              {plan.savings > 0 ? 'Approve swaps and add to cart' : 'Add list to cart'}
            </button>
          </section>
        )}
      </div>
    </main>
  )
}
