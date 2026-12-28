import { AppContext } from './AppContext'
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import axios from "axios";

axios.defaults.withCredentials = true;
axios.defaults.baseURL = import.meta.env.VITE_BACKEND_URL;

const FAV_KEY = 'greencart_favorites_v1'
const RECENT_KEY = 'greencart_recent_v1'

const readStoredArray = (key) => {
    try {
        const parsed = JSON.parse(localStorage.getItem(key) || '[]')
        return Array.isArray(parsed) ? parsed : []
    } catch {
        return []
    }
}

export const AppContextProvider = ({ children }) => {
    const navigate = useNavigate()
    const [user, setUser] = useState(null)
    const [isSeller, setIsSeller] = useState(false)
    const [showUserLogin, setShowUserLogin] = useState(false)
    const [cartDrawerOpen, setCartDrawerOpen] = useState(false)
    const [quickViewProduct, setQuickViewProduct] = useState(null)
    const [products, setProducts] = useState([])
    const [bestSellers, setBestSellers] = useState([])
    const [currency, setCurrency] = useState('')
    const [cartItems, setCartItems] = useState({})
    const [searchQuery, setSearchQuery] = useState('')
    const [favorites, setFavorites] = useState(() => readStoredArray(FAV_KEY))
    const [recentlyViewed, setRecentlyViewed] = useState(() => readStoredArray(RECENT_KEY))
    const pendingSave = useRef(Promise.resolve())
    const [authReady, setAuthReady] = useState(false)

    useEffect(() => {
        document.documentElement.classList.remove('dark')
    }, [])

    useEffect(() => {
        try { localStorage.setItem(FAV_KEY, JSON.stringify(favorites)) } catch { /* ignore */ }
    }, [favorites])

    useEffect(() => {
        try { localStorage.setItem(RECENT_KEY, JSON.stringify(recentlyViewed)) } catch { /* ignore */ }
    }, [recentlyViewed])

    const toggleFavorite = useCallback((id) => {
        setFavorites((prev) => {
            const exists = prev.includes(id)
            const next = exists ? prev.filter((item) => item !== id) : [id, ...prev]
            toast.success(exists ? 'Removed from Saved Items' : 'Saved to Favorites')
            return next
        })
    }, [])

    const isFavorite = useCallback((id) => favorites.includes(id), [favorites])

    const trackViewed = useCallback((id) => {
        if (!id) return
        setRecentlyViewed((prev) => [id, ...prev.filter((item) => item !== id)].slice(0, 8))
    }, [])

    const fetchUser = useCallback(async () => {
        try {
            const { data } = await axios.get('/api/user/is-auth')
            if (data.success && data.user) {
                setUser(data.user)
                setCartItems(data.user.cartItems || {})
            }
        } catch {
            setUser(null)
        } finally {
            setAuthReady(true)
        }
    }, [])

    const fetchProducts = useCallback(async () => {
        try {
            const { data } = await axios.get('/api/product/list')
            if (!data.success) throw new Error(data.message)
            setProducts(data.products)
            setBestSellers(data.bestSellers || [])
            setCurrency(data.currency === 'INR' ? '₹' : '$')
        } catch (error) {
            toast.error(error.message)
        }
    }, [])

    useEffect(() => {
        fetchUser()
        fetchProducts()
        axios.get('/api/seller/is-auth').then(({ data }) => setIsSeller(data.success)).catch(() => setIsSeller(false))
    }, [fetchUser, fetchProducts])

    // Serialize edits so a slower earlier request cannot overwrite the last quantity.
    // Loading a saved cart or returning from payment must never trigger a write.
    const saveCart = (next, signedIn = user) => {
        setCartItems(next)
        if (signedIn) {
            pendingSave.current = pendingSave.current.then(async () => {
                const { data } = await axios.post('/api/cart/update', { cartItems: next })
                if (!data.success) throw new Error(data.message)
            }).catch(error => toast.error(error.message))
        }
    }

    const updateCartItem = (id, quantity) => {
        const next = { ...cartItems }
        const product = products.find(p => p._id === id)
        if (!next[id] && quantity > 0 && Object.keys(next).length >= 99) {
            toast.error('A cart can contain up to 99 different products')
            return false
        }
        if (quantity <= 0) delete next[id]
        else if (!product?.inStock || quantity > (product.stock ?? 999) || quantity > 999) {
            toast.error('That quantity is unavailable')
            return false
        } else next[id] = quantity
        saveCart(next)
        return true
    }

    const addToCart = id => {
        const added = updateCartItem(id, (cartItems[id] || 0) + 1)
        if (added) toast.success('Added to cart')
        return added
    }
    const removeFromCart = id => updateCartItem(id, (cartItems[id] || 0) - 1)
    const getCartCount = () => Object.values(cartItems).reduce((sum, n) => sum + n, 0)

    const value = {
        navigate, user, setUser, authReady, fetchUser, setIsSeller, isSeller,
        showUserLogin, setShowUserLogin, cartDrawerOpen, setCartDrawerOpen,
        quickViewProduct, setQuickViewProduct,
        products, bestSellers, currency, addToCart, updateCartItem, removeFromCart,
        cartItems, searchQuery, setSearchQuery, getCartCount, axios, fetchProducts,
        setCartItems, saveCart, flushCart: () => pendingSave.current,
        favorites, toggleFavorite, isFavorite, recentlyViewed, trackViewed,
    }

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
