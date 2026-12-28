import { useEffect, useState } from 'react'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'
import Rating from './Rating'

export default function Reviews({ product }) {
    const { axios, user, authReady, fetchProducts, setShowUserLogin } = useAppContext()
    const [rows, setRows] = useState([])
    const [access, setAccess] = useState(null)
    const [rating, setRating] = useState(0)
    const [comment, setComment] = useState('')
    const [busy, setBusy] = useState(false)
    const [refresh, setRefresh] = useState(0)
    const url = '/api/product/' + product._id + '/reviews'

    useEffect(() => {
        if (window.location.hash === '#reviews') document.getElementById('reviews')?.scrollIntoView()
    }, [])

    useEffect(() => {
        let active = true
        if (!authReady) return
        setAccess(null)
        Promise.all([axios.get(url), user && axios.get(url + '/mine')]).then(([all, mine]) => {
            if (!active) return
            if (!all.data.success || (mine && !mine.data.success)) throw new Error('Could not load reviews')
            setRows(all.data.reviews)
            setAccess(mine?.data)
            setRating(mine?.data.review?.rating || 0)
            setComment(mine?.data.review?.comment || '')
        }).catch(error => toast.error(error.message))
        return () => { active = false }
    }, [url, axios, user, authReady, refresh])

    async function save(event) {
        event.preventDefault()
        setBusy(true)
        try {
            const { data } = await axios.post(url, { rating, comment })
            if (!data.success) throw new Error(data.message)
            setRefresh(n => n + 1)
            await fetchProducts()
            toast.success('Review saved')
        } catch (error) { toast.error(error.message) }
        finally { setBusy(false) }
    }

    return (
      <section id="reviews" className="mt-16 pt-10 border-t border-gray-200/80 grid md:grid-cols-2 gap-10">
        <div>
            <h2 className="text-2xl font-semibold tracking-tight text-gray-900 mb-2">Customer reviews</h2>
            <Rating product={product} />

            {rows.length === 0 ? (
              <p className="mt-6 text-sm text-gray-500 bg-gray-50 rounded-2xl p-5 border border-gray-200/60">
                No reviews yet. Be the first to share how fresh this product was!
              </p>
            ) : (
              <div className="mt-4 divide-y divide-gray-200/80">
                {rows.map(r => (
                  <article key={r._id} className="py-5">
                    <div className="flex flex-wrap items-center gap-2.5 text-xs">
                      <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 font-semibold">
                        {r.rating} ★
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-medium">
                        Verified purchase
                      </span>
                      <span className="text-gray-400">{new Date(r.updatedAt).toLocaleDateString()}</span>
                    </div>
                    {r.comment && (
                      <p className="mt-2.5 text-sm text-gray-700 leading-relaxed break-words whitespace-pre-wrap">
                        {r.comment}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
        </div>

        <div className="bg-gray-50/90 border border-gray-200/80 rounded-2xl p-6 self-start">
            {!user ? (
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900">Bought this item?</h3>
                <p className="text-sm text-gray-500">Sign in to rate and review your delivered orders.</p>
                <button
                  className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-dull text-white text-sm font-medium transition cursor-pointer"
                  onClick={() => setShowUserLogin(true)}
                >
                  Sign in to review
                </button>
              </div>
            ) : access?.eligible ? (
              <form className="space-y-4" onSubmit={save}>
                <h3 className="font-semibold text-lg text-gray-900">
                  {access.review ? 'Edit your review' : 'Review your purchase'}
                </h3>
                <fieldset>
                  <legend className="text-xs font-medium text-gray-600 mb-1.5">Your rating</legend>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map(n => (
                      <button
                        type="button"
                        key={n}
                        aria-label={n + ' stars'}
                        aria-pressed={rating === n}
                        onClick={() => setRating(n)}
                        className={'cursor-pointer text-3xl transition-transform hover:scale-110 ' + (rating >= n ? 'text-amber-500' : 'text-gray-300')}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </fieldset>
                <textarea
                  aria-label="Review comment"
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  rows={3}
                  maxLength={1000}
                  placeholder="What did you think? (optional)"
                  className="p-3.5 w-full bg-white border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 outline-none rounded-xl text-sm transition"
                />
                <button
                  disabled={!rating || busy}
                  className="bg-primary hover:bg-primary-dull disabled:opacity-50 text-white text-sm font-semibold py-2.5 px-6 rounded-xl cursor-pointer transition"
                >
                  {busy ? 'Saving…' : access.review ? 'Update review' : 'Post review'}
                </button>
              </form>
            ) : (
              <p className="text-sm text-gray-600">
                {access ? 'You can review this product after it has been delivered.' : 'Checking your purchases…'}
              </p>
            )}
        </div>
      </section>
    )
}
