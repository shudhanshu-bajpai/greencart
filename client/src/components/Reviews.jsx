import {useEffect,useState} from 'react'
import {useAppContext} from '../context/AppContext'
import toast from 'react-hot-toast'
import Rating from './Rating'

export default function Reviews({product}) {
    const {axios,user,authReady,fetchProducts,setShowUserLogin} = useAppContext()
    const [rows,setRows] = useState([])
    const [access,setAccess] = useState(null)
    const [rating,setRating] = useState(0)
    const [comment,setComment] = useState('')
    const [busy,setBusy] = useState(false)
    const [refresh,setRefresh] = useState(0)
    const url = '/api/product/'+product._id+'/reviews'

    useEffect(()=>{
        if (window.location.hash==='#reviews') document.getElementById('reviews')?.scrollIntoView()
    },[])
    useEffect(()=>{
        let active = true
        if (!authReady) return
        setAccess(null)
        Promise.all([axios.get(url),user && axios.get(url+'/mine')]).then(([all,mine])=>{
            if (!active) return
            if (!all.data.success || (mine && !mine.data.success)) throw new Error('Could not load reviews')
            setRows(all.data.reviews)
            setAccess(mine?.data)
            setRating(mine?.data.review?.rating || 0)
            setComment(mine?.data.review?.comment || '')
        }).catch(error=>toast.error(error.message))
        return ()=>{active=false}
    },[url,axios,user,authReady,refresh])

    async function save(event) {
        event.preventDefault()
        setBusy(true)
        try {
            const {data} = await axios.post(url,{rating,comment})
            if (!data.success) throw new Error(data.message)
            setRefresh(n=>n+1)
            await fetchProducts()
            toast.success('Review saved')
        } catch (error) {toast.error(error.message)}
        finally {setBusy(false)}
    }

    return <section id="reviews" className="mt-14 pt-8 border-t border-gray-200 grid md:grid-cols-2 gap-8">
        <div>
            <h2 className="text-2xl font-medium mb-2">Customer reviews</h2>
            <Rating product={product}/>
            {rows.map(r=><article key={r._id} className="border-b border-gray-200 py-5">
                <p className="text-sm"><span className="text-amber-700 font-medium">{r.rating} ★</span>
                    <span className="text-emerald-700 mx-3">Verified purchase</span>{new Date(r.updatedAt).toLocaleDateString()}</p>
                {r.comment && <p className="mt-2 break-words whitespace-pre-wrap">{r.comment}</p>}
            </article>)}
        </div>
        <div className="bg-gray-50 rounded-xl p-5 self-start">
            {!user ? <button className="text-emerald-700 underline" onClick={()=>setShowUserLogin(true)}>Sign in to review a purchase</button> :
                access?.eligible ? <form className="space-y-3" onSubmit={save}>
                    <h3 className="font-medium text-lg">{access.review?'Edit your review':'Review your purchase'}</h3>
                    <fieldset><legend className="text-sm">Your rating</legend>
                        <div className="flex gap-2">{[1,2,3,4,5].map(n=><button type="button"
                            key={n} aria-label={n+' stars'} aria-pressed={rating===n} onClick={()=>setRating(n)}
                            className={'cursor-pointer text-3xl '+(rating>=n?'text-amber-600':'text-gray-300')}>★</button>)}</div>
                    </fieldset>
                    <textarea aria-label="Review comment" value={comment} onChange={e=>setComment(e.target.value)}
                        rows={3} maxLength={1000} placeholder="What did you think? (optional)" className="p-3 w-full bg-white border border-gray-300 rounded-lg"/>
                    <button disabled={!rating || busy} className="bg-emerald-700 disabled:opacity-50 text-white py-2 px-4 rounded-lg cursor-pointer">
                        {access.review?'Update review':'Post review'}
                    </button>
                </form> : <p>{access?'You can review this product after delivery.':'Checking purchases…'}</p>}
        </div>
    </section>
}
