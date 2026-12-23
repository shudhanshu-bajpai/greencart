import {useState} from 'react'
import {Link} from 'react-router-dom'
import toast from 'react-hot-toast'
import {useAppContext} from '../context/AppContext'
import potato from '../assets/potato_image_1.png'
import milk from '../assets/amul_milk_image.png'
import spinach from '../assets/spinach_image_1.png'

const example = '1 kg aloo\n1 L doodh\naadha kilo palak\n200 g paneer\n400 g bread'
const button = 'rounded-lg bg-emerald-800 text-white font-medium py-3 px-5 hover:bg-emerald-900 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'
const field = 'rounded-lg border border-gray-300 focus-within:ring-2 focus-within:ring-emerald-700'
const labelFor = o => [o.brand && !o.name.toLowerCase().includes(o.brand.toLowerCase()) && o.brand,o.name].filter(Boolean).join(' ')

function ListItem({row, money, choose, busy}) {
    const {selected,options,problem,locked,replaced} = row
    return <li className="py-5 space-y-3">
        <div className="flex items-center justify-between gap-3">
            <p className="break-words min-w-0 text-sm text-gray-600">{row.label}</p>
            {(locked || selected) && <button disabled={busy} onClick={()=>choose(row.key,locked?null:selected.id)}
                aria-label={(locked?'Unlock ':'Lock ')+row.label} aria-pressed={locked}
                className="text-sm text-emerald-800 font-medium cursor-pointer shrink-0 underline underline-offset-4">
                {locked?'Unlock':'Lock choice'}
            </button>}
        </div>
        {problem && <p className="text-sm text-amber-900 bg-amber-50 rounded-lg p-3">{problem}</p>}
        {selected && <div className="flex gap-3 items-center">
            <img src={selected.image} alt="" className="h-14 w-14 object-contain rounded-lg border border-gray-100"/>
            <div className="flex-1 min-w-0">
                <p className="font-medium break-words">{labelFor(selected)}</p>
                <p className="text-sm text-gray-600">{selected.quantity} × {selected.pack} · {money(selected.cost/selected.quantity)} each</p>
                <p className="text-xs text-emerald-800 mt-1">{row.reason}
                    {selected.surplus>0 && ' · '+Number(selected.surplus.toFixed(3))+' '+row.unit+' extra'}
                </p>
            </div>
            <p className="font-medium tabular-nums">{money(selected.cost)}</p>
        </div>}
        {replaced && <p className="text-sm bg-emerald-50 text-emerald-900 rounded-lg p-3">
            Switching from {labelFor(replaced)} saves {money(replaced.cost-selected.cost)} before tax.{' '}
            <button className="cursor-pointer underline font-medium" disabled={busy}
                onClick={()=>choose(row.key,replaced.id)}>Keep original</button>
        </p>}
        {(options.length>1 || (!selected && options.length>0)) && <select
            aria-label={'Choose a product for '+row.label} disabled={busy}
            className="block w-full min-w-0 border border-gray-200 bg-white rounded-lg p-2 text-sm"
            value={selected?.id || ''} onChange={e=>choose(row.key,e.target.value)}>
            {!selected && <option value="" disabled>Choose an alternative</option>}
            {options.map(o=><option key={o.id} value={o.id} disabled={!o.available}>
                {labelFor(o)} · {o.quantity} × {o.pack} · {money(o.cost)}{!o.available?' (unavailable)':!o.exact?' (substitute)':''}
            </option>)}
        </select>}
    </li>
}

function Example({load}) {
    return <section className="rounded-2xl bg-emerald-50/70 p-6 sm:p-9 self-start">
        <h2 className="text-xl font-medium text-emerald-950">Try a mixed-language list</h2>
        <p className="mt-2 text-gray-600 text-sm">GreenCart checks the catalog for pack sizes and prices. Review every match before adding it.</p>
        <div className="my-6 divide-y divide-emerald-900/10">
            {[[potato,'1 kg aloo','Potatoes'],[milk,'1 L doodh','Milk'],[spinach,'aadha kilo palak','Spinach · 500 g']].map(([src,query,name])=>
                <div key={query} className="py-3 flex gap-3 items-center">
                    <img src={src} className="w-12 h-12 rounded-lg object-contain bg-white" alt=""/>
                    <div className="flex-1 text-sm text-gray-600">{query}</div>
                    <span className="font-medium text-sm text-right">{name}</span>
                </div>)}
        </div>
        <button type="button" onClick={load} className="text-emerald-800 underline underline-offset-4 cursor-pointer">Use the five-item example</button>
    </section>
}

export default function SmartList() {
    const {axios,user,cartItems,saveCart,navigate,authReady,currency,fetchProducts} = useAppContext()
    const [text,setText] = useState('')
    const [budget,setBudget] = useState('')
    const [result,setResult] = useState(null)
    const [busy,setBusy] = useState(false)
    const [error,setError] = useState('')
    const plan = result?.cart===cartItems && result?.user===user ? result.plan : null
    const quote = plan?.quote
    const symbol = quote ? (quote.currency==='INR'?'₹':'$') : currency
    const money = minor => symbol+(minor/100).toFixed(2)
    const cart = Object.entries(cartItems).map(([product,quantity])=>({product,quantity}))

    async function preview(locks={}, list=text) {
        setError('')
        setBusy(true)
        try {
            const budgetMinor = budget ? Math.round(Number(budget)*100) : null
            const {data} = await axios.post(user?'/api/cart/plan/mine':'/api/cart/plan',
                {text:list,budgetMinor,locks,cart})
            if (!data.success) throw new Error(data.message)
            const kept = data.plan.rows.filter(row=>row.locked).map(row=>[row.key,locks[row.key]])
            setResult({plan:data.plan,locks:Object.fromEntries(kept),user,cart:cartItems})
        } catch (e) {
            setError(e.message)
        } finally {setBusy(false)}
    }

    function choose(key,id) {
        const locks = {...result.locks}
        if (id) locks[key] = id
        else delete locks[key]
        preview(locks)
    }

    async function add() {
        if (!plan?.complete || plan.overBudget || busy) return
        setBusy(true)
        setError('')
        try {
            const items = quote.items.map(({product,quantity})=>({product,quantity}))
            const {data} = await axios.post('/api/order/quote',{items})
            if (!data.success || data.quote.revision!==quote.revision) {
                await Promise.all([fetchProducts(),preview(result.locks)])
                setError('Prices or stock changed. Check the latest preview before adding.')
                return
            }
            saveCart(Object.fromEntries(items.map(i=>[i.product,i.quantity])))
            toast.success('List added to your cart')
            navigate('/cart')
        } catch (e) { setError(e.message) }
        finally {setBusy(false)}
    }

    function edit(value) {
        setText(value)
        setResult(old=>value && old ? {...old,plan:null} : null)
        setError('')
    }

    return <main className="max-w-6xl mx-auto pt-8 md:pt-12">
        <h1 className="text-3xl md:text-4xl font-medium tracking-tight">Smart List</h1>
        <p className="mt-2 text-gray-600">Write your groceries in English or Hinglish. We’ll find available packs that fit your budget.</p>
        <div className="grid lg:grid-cols-[2fr_3fr] gap-8 lg:gap-12 mt-8 items-start">
            <form onSubmit={e=>{e.preventDefault();preview(result?.locks)}} className="space-y-5 min-w-0">
                <div>
                    <div className="flex justify-between items-center gap-3 mb-2">
                        <label htmlFor="list" className="font-medium">Grocery list</label>
                        {text && <button type="button" disabled={busy} className="cursor-pointer text-sm text-gray-600 underline"
                            onClick={()=>edit('')}>Clear list</button>}
                    </div>
                    <textarea id="list" rows={6} value={text} required maxLength={2000} disabled={busy}
                        className={field+' p-4 block w-full leading-7 outline-none'}
                        placeholder={'1 kg aloo, 1 L milk\n500 g spinach'} onChange={e=>edit(e.target.value)}/>
                    <p className="text-sm text-gray-500 mt-2">Up to 30 items. Separate with commas or new lines.</p>
                </div>
                <div>
                    <label className="font-medium" htmlFor="budget">Cart budget <span className="font-normal text-gray-500">(optional)</span></label>
                    <div className={field+' mt-2 flex items-center gap-2 px-4'}>
                        <span>{currency}</span>
                        <input id="budget" type="number" min="0.01" max="999999.99" step="0.01" inputMode="decimal"
                            placeholder="No limit" className="w-full py-3 outline-none" value={budget} disabled={busy}
                            onChange={e=>{setBudget(e.target.value);setError('');setResult(old=>old && {...old,plan:null})}}/>
                    </div>
                    <p className="text-sm mt-2 text-gray-500">Includes tax and everything already in your <Link to="/cart" className="underline">cart</Link>.</p>
                </div>
                <button className={button+' w-full'} disabled={busy || !authReady || !text.trim()}>{busy?'Checking…':'Preview basket'}</button>
                {user && <p className="text-gray-500 text-sm">Matches favor products from your last 30 delivered orders. Choose another pack to lock it in.</p>}
                {error && !plan && <p role="alert" className="text-red-700">{error}</p>}
            </form>
            {!plan ? <Example load={()=>{if (!busy) {edit(example);preview({},example)}}}/> :
                <section className="min-w-0 rounded-2xl border border-gray-200 px-4 md:px-6 py-5" aria-busy={busy}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-xl font-medium">Basket preview</h2>
                        <span className="text-sm text-gray-600">{plan.rows.filter(r=>r.selected).length} of {plan.rows.length} matched</span>
                    </div>
                    {plan.complete && plan.budgetMinor!==null && <div className="mt-4 text-sm">
                        <div className="flex justify-between gap-3 mb-2">
                            <span>Cart with tax</span>
                            <span className="font-medium">{money(quote.totalMinor)} of {money(plan.budgetMinor)}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-gray-100 overflow-hidden">
                            <div className={'h-full '+(plan.overBudget?'bg-amber-600':'bg-emerald-600')}
                                style={{width:Math.min(100,100*quote.totalMinor/plan.budgetMinor)+'%'}}/>
                        </div>
                    </div>}
                    <ul className="divide-y divide-gray-200">{plan.rows.map(row=>
                        <ListItem key={row.key} row={row} money={money} choose={choose} busy={busy}/>)}</ul>
                    <div aria-live="polite" className="border-t border-gray-200 pt-4 space-y-2 text-sm">
                        {quote && <>
                            {plan.existing>0 && <p className="flex justify-between">Already in cart <span>{money(plan.existing)}</span></p>}
                            <p className="flex justify-between">New items <span>{money(quote.subtotalMinor-plan.existing)}</span></p>
                            <p className="flex justify-between">Tax (2%) <span>{money(quote.taxMinor)}</span></p>
                            <p className="flex justify-between text-lg font-medium">{plan.complete?'Cart total':'Matched items only'} <span>{money(quote.totalMinor)}</span></p>
                            {plan.savings>0 && <p className="text-emerald-800">Suggested swaps save {money(plan.savings)} including tax.</p>}
                        </>}
                        {!plan.complete ? <p className="text-amber-900">Resolve every unmatched request before adding this list.</p> :
                            plan.overBudget ? <p className="text-amber-900">{money(quote.totalMinor-plan.budgetMinor)} over budget. Unlock a choice, edit the list or raise the limit.</p> :
                            plan.budgetMinor!==null && <p className="text-emerald-800">{money(plan.budgetMinor-quote.totalMinor)} left in your budget.</p>}
                    </div>
                    {error && <p role="alert" className="text-red-700 mt-3">{error}</p>}
                    <button onClick={add} className={button+' w-full mt-4'} disabled={busy || !plan.complete || plan.overBudget}>
                        {plan.savings>0?'Approve swaps and add to cart':'Add list to cart'}
                    </button>
                </section>}
        </div>
    </main>
}
