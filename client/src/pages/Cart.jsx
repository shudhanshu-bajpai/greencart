import {useEffect, useMemo, useState} from 'react'
import {Link} from 'react-router-dom'
import toast from 'react-hot-toast'
import {useAppContext} from '../context/AppContext'

export default function Cart() {
    const {products,cartItems,updateCartItem,navigate,axios,user,authReady,setShowUserLogin,
        setCartItems,fetchProducts,flushCart} = useAppContext()
    const [addresses,setAddresses] = useState([])
    const [address,setAddress] = useState('')
    const [method,setMethod] = useState('cod')
    const [busy,setBusy] = useState(false)
    const [result,setResult] = useState(null)
    const [retry,setRetry] = useState(0)
    const items = useMemo(()=>Object.entries(cartItems).map(([product,quantity])=>({product,quantity})),[cartItems])

    useEffect(()=>{
        let active = true
        setAddress('')
        setAddresses([])
        if (user) axios.get('/api/address/get').then(({data})=>{
            if (!active) return
            if (!data.success) throw new Error(data.message)
            setAddresses(data.addresses)
            setAddress(data.addresses.at(-1)?._id || '')
        }).catch(error=>toast.error(error.message))
        return ()=>{active=false}
    },[axios,user])

    useEffect(()=>{
        if (!items.length) return
        const controller = new AbortController()
        axios.post('/api/order/quote',{items},{signal:controller.signal}).then(({data})=>{
            if (!controller.signal.aborted) setResult({...data,items,retry})
        }).catch(()=>{
            if (!controller.signal.aborted) setResult({items,retry,message:'Could not load your total.'})
        })
        return ()=>controller.abort()
    },[axios,items,retry])

    const current = result?.items === items && result.retry === retry ? result : null
    const quote = current?.quote
    const money = n => (quote.currency === 'INR' ? '₹' : '$') + (n/100).toFixed(2)
    const refresh = ()=>{setRetry(n=>n+1);fetchProducts()}

    async function checkout() {
        if (!user) return setShowUserLogin(true)
        if (!address) return navigate('/add-address')
        if (!quote || busy) return
        setBusy(true)
        try {
            await flushCart()
            const {data} = await axios.post('/api/order/'+method,{items,address,revision:quote.revision,key:current.key})
            if (!data.success) {
                refresh()
                return toast.error(data.message)
            }
            if (data.url) return window.location.assign(data.url)
            setCartItems({})
            fetchProducts()
            toast.success('Order placed')
            navigate('/my-orders')
        } catch {
            toast.error('Unable to confirm checkout. Check My Orders before retrying.')
        } finally {setBusy(false)}
    }

    if (!authReady) return <p className="my-16">Loading basket…</p>
    if (!items.length) return <div className="py-16 text-center">
        <h1 className="text-2xl font-medium">Your cart is empty</h1>
        <button className="mt-5 text-emerald-700 underline" onClick={()=>navigate('/products')}>Browse products</button>
        <Link className="ml-4 text-emerald-700 underline" to="/smart-list">Try Smart List</Link>
    </div>

    return <div className="grid gap-10 lg:grid-cols-[1fr_340px] mt-12 items-start">
        <section className="min-w-0">
            <div className="flex flex-wrap gap-3 justify-between items-center mb-5">
                <h1 className="text-3xl font-medium">Shopping cart</h1>
                <Link to="/smart-list" className="text-emerald-800 underline">Add a grocery list</Link>
            </div>
            {items.map(({product:id,quantity},index)=>{
                const p = products.find(product=>product._id === id)
                const line = quote?.items[index]
                const limit = p?.inStock ? Math.min(p.stock ?? 999,999) : 0
                return <div key={id} className="flex gap-4 py-5 border-b border-gray-200 items-center">
                    {p && <img src={p.image[0]} className="w-16 md:w-24 rounded border border-gray-200" alt=""/>}
                    <div className="min-w-0 flex-1">
                        <p className="font-medium">{line?.name || p?.name || 'Unavailable product'}</p>
                        {p?.packSize && <p className="text-sm text-gray-500">{[p.brand,p.packSize+' '+p.unit].filter(Boolean).join(' · ')}</p>}
                        {quantity>limit && <p className="text-red-700 text-sm">{limit ? 'Only '+limit+' available' : 'Unavailable'}</p>}
                        <div className="flex flex-wrap gap-3 mt-2 items-center text-sm">
                            <select aria-label={'Quantity for '+p?.name} disabled={busy || !limit}
                                className="border border-gray-300 rounded p-1" value={quantity}
                                onChange={e=>updateCartItem(id,Number(e.target.value))}>
                                {Array.from({length:Math.min(999,Math.max(Math.min(limit,Math.max(10,quantity+5)),quantity))},(_,i)=>
                                    <option key={i} value={i+1} disabled={i+1>limit}>{i+1}</option>)}
                            </select>
                            <button disabled={busy} className="text-emerald-700 underline" onClick={()=>updateCartItem(id,0)}>Remove</button>
                        </div>
                    </div>
                    {line && <span>{money(line.unitMinor*quantity)}</span>}
                </div>
            })}
            <button onClick={()=>navigate('/products')} className="mt-6 text-emerald-700">Continue shopping</button>
        </section>
        <section className="bg-gray-50 border border-gray-200 rounded-xl p-5 space-y-5">
            <h2 className="text-xl font-medium">Order summary</h2>
            {user && <div>
                <label className="block font-medium mb-2" htmlFor="address">Delivery address</label>
                {addresses.length>0 && <select className="border w-full rounded p-2 bg-white" id="address" value={address}
                    disabled={busy} onChange={e=>setAddress(e.target.value)}>
                    {addresses.map(a=><option key={a._id} value={a._id}>{a.street}, {a.city}, {a.state}, {a.zipcode}</option>)}
                </select>}
                <button onClick={()=>navigate('/add-address')} className="mt-2 text-emerald-700 text-sm">+ Add address</button>
            </div>}
            <label className="block font-medium">Payment method
                <select className="w-full bg-white border rounded p-2 mt-2 font-normal" value={method} disabled={busy}
                    onChange={e=>setMethod(e.target.value)}>
                    <option value="cod">Cash on delivery</option><option value="stripe">Online payment</option>
                </select>
            </label>
            <div aria-live="polite" className="space-y-2 border-t border-gray-200 pt-4">
                {quote ? <>
                    <p className="flex justify-between">Subtotal <span>{money(quote.subtotalMinor)}</span></p>
                    <p className="flex justify-between">Shipping <span>Free</span></p>
                    <p className="flex justify-between">Tax (2%) <span>{money(quote.taxMinor)}</span></p>
                    <p className="flex justify-between text-lg font-medium">Total <span>{money(quote.totalMinor)}</span></p>
                </> : current ? <><p className="text-red-700">{current.message}</p>
                    <button className="underline" onClick={refresh}>Refresh basket</button></> : 'Checking total…'}
            </div>
            <button onClick={checkout} disabled={busy || !quote}
                className="w-full py-3 rounded-lg bg-emerald-700 text-white disabled:opacity-50 cursor-pointer">
                {busy ? 'Processing…' : !user ? 'Sign in to checkout' : !address ? 'Add delivery address' :
                    method==='cod' ? 'Place order' : 'Proceed to checkout'}
            </button>
        </section>
    </div>
}
