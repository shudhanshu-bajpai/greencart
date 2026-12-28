import { useState } from 'react'
import toast from 'react-hot-toast'

const NewsLetter = () => {
    const [email, setEmail] = useState('')

    const handleSubmit = (e) => {
        e.preventDefault()
        if (!email.trim()) return
        toast.success('Subscribed! Watch your inbox for weekly deals.')
        setEmail('')
    }

    return (
        <section className="mt-20 mb-4 rounded-3xl bg-gradient-to-br from-emerald-50 via-white to-teal-50/70 border border-emerald-100 px-6 py-12 sm:py-16 text-center">
            <div className="max-w-xl mx-auto">
                <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold uppercase tracking-wider mb-3">
                    Weekly Deals
                </span>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-gray-900">
                    Never Miss a Fresh Deal!
                </h2>
                <p className="mt-2.5 text-sm sm:text-base text-gray-600">
                    Subscribe to get seasonal harvests, new arrivals, and exclusive member discounts.
                </p>
                <form
                  onSubmit={handleSubmit}
                  className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 max-w-lg mx-auto"
                >
                    <input
                        className="flex-1 bg-white border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 rounded-full px-5 py-3 text-sm text-gray-800 placeholder-gray-400 outline-none transition shadow-2xs"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email address"
                        required
                    />
                    <button
                        type="submit"
                        className="px-7 py-3 text-sm font-semibold text-white bg-primary hover:bg-primary-dull active:scale-[0.98] transition-all cursor-pointer rounded-full shadow-sm shrink-0"
                    >
                        Subscribe
                    </button>
                </form>
            </div>
        </section>
    )
}

export default NewsLetter
