import React, { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { assets } from '../assets/assets'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'

const Navbar = () => {
    const [open, setOpen] = useState(false)
    const [searchInput, setSearchInput] = useState("")
    const location = useLocation()
    const {
      user,
      setUser,
      setCartItems,
      setShowUserLogin,
      setCartDrawerOpen,
      navigate,
      setSearchQuery,
      getCartCount,
      favorites,
      axios,
    } = useAppContext()

    const cartCount = getCartCount()
    const favCount = favorites.length
    const openCart = () => {
      if (location.pathname === '/cart') return
      setCartDrawerOpen(true)
    }

    const logout = async () => {
      try {
        const { data } = await axios.get('/api/user/logout')
        if (data.success) {
          toast.success(data.message)
          setOpen(false)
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

    useEffect(() => {
      const handler = setTimeout(() => {
        setSearchQuery(searchInput)
        if (searchInput.trim().length > 0 && location.pathname !== '/products') {
          navigate('/products')
        }
      }, 350)

      return () => clearTimeout(handler)
    }, [searchInput, setSearchQuery, location.pathname, navigate])

    const navLinkClass = ({ isActive }) =>
      `px-3 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
        isActive
          ? 'bg-emerald-50 text-emerald-700'
          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/80'
      }`

    const userInitial = (user?.name || user?.email || 'U').charAt(0).toUpperCase()

  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-gray-200/80 transition-all">
      <nav className="max-w-[1440px] mx-auto flex items-center justify-between gap-4 px-4 sm:px-6 md:px-14 lg:px-20 xl:px-28 py-3.5">
        <NavLink to='/' onClick={() => setOpen(false)} className="shrink-0 flex items-center">
          <img className="h-8 sm:h-9" src={assets.logo} alt="GreenCart" />
        </NavLink>

        {/* Desktop Nav Links */}
        <div className="hidden md:flex items-center gap-1 lg:gap-1.5">
          <NavLink to='/' end className={navLinkClass}>Home</NavLink>
          <NavLink to='/products' className={navLinkClass}>Products</NavLink>
          <NavLink to='/recipes' className={navLinkClass}>Recipes</NavLink>
          <NavLink to='/meal-planner' className={navLinkClass}>Meal Plan</NavLink>
          <NavLink
            to="/smart-list"
            className={({ isActive }) =>
              `px-3.5 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap flex items-center gap-1.5 ${
                isActive
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
              }`
            }
          >
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-current opacity-80" />
            Smart List
          </NavLink>
        </div>

        {/* Desktop Right: Search, Cart, Auth */}
        <div className="hidden md:flex items-center gap-2.5 lg:gap-3.5">
          <div className="hidden lg:flex items-center text-sm gap-2 border border-gray-200 bg-gray-50/80 focus-within:bg-white focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/15 px-3.5 rounded-full w-56 xl:w-68 transition-all">
            <img src={assets.search_icon} alt='search' className='w-4 h-4 opacity-50 shrink-0' />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="py-2 w-full bg-transparent outline-none text-gray-800 placeholder-gray-400 text-sm"
              type="text"
              placeholder="Search groceries..."
            />
            {searchInput ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchInput('')}
                className="text-gray-400 hover:text-gray-600 cursor-pointer text-base leading-none px-0.5"
              >
                ×
              </button>
            ) : (
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event('greencart:open-search'))}
                title="Open Spotlight Search (⌘K)"
                className="px-1.5 py-0.5 rounded-md bg-white border border-gray-200 text-[10px] font-semibold text-gray-400 hover:text-emerald-700 hover:border-emerald-300 cursor-pointer shrink-0"
              >
                ⌘K
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigate("/wishlist")}
            aria-label={`Saved items (${favCount})`}
            className="relative flex items-center justify-center w-10 h-10 rounded-full hover:bg-gray-100 text-gray-600 hover:text-rose-500 transition cursor-pointer"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill={favCount > 0 ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
            {favCount > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[11px] font-semibold text-white bg-rose-500 rounded-full shadow-xs">
                {favCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={openCart}
            aria-label={`Shopping cart with ${cartCount} items`}
            className="relative flex items-center justify-center w-10 h-10 rounded-full hover:bg-gray-100 transition cursor-pointer"
          >
            <img src={assets.nav_cart_icon} alt='cart' className='w-5 opacity-80' />
            {cartCount > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[11px] font-semibold text-white bg-primary rounded-full shadow-xs">
                {cartCount}
              </span>
            )}
          </button>

          {!user ? (
            <button
              onClick={() => setShowUserLogin(true)}
              className="cursor-pointer px-6 py-2 bg-primary hover:bg-primary-dull active:scale-[0.98] transition text-white text-sm font-medium rounded-full shadow-xs"
            >
              Sign in
            </button>
          ) : (
            <NavLink
              to="/profile"
              className={({ isActive }) =>
                `flex items-center gap-2 pl-1.5 pr-3.5 py-1 rounded-full border transition cursor-pointer ${
                  isActive
                    ? 'border-emerald-500 bg-emerald-50/70 text-emerald-800 shadow-2xs'
                    : 'border-gray-200 hover:border-emerald-300 hover:bg-gray-50 text-gray-700'
                }`
              }
            >
              <span className="w-7 h-7 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white text-xs font-semibold flex items-center justify-center shadow-2xs">
                {userInitial}
              </span>
              <span className="text-sm font-medium max-w-24 truncate">
                {user.name?.split(' ')[0] || 'Account'}
              </span>
            </NavLink>
          )}
        </div>

        {/* Mobile Right */}
        <div className='flex items-center gap-2 md:hidden'>
          <button
            type="button"
            onClick={() => navigate("/wishlist")}
            aria-label="Saved items"
            className="relative flex items-center justify-center w-9 h-9 rounded-full hover:bg-gray-100 text-gray-600 transition cursor-pointer"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill={favCount > 0 ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
            {favCount > 0 && (
              <span className="absolute top-0 right-0 min-w-[16px] h-[16px] px-1 flex items-center justify-center text-[10px] font-semibold text-white bg-rose-500 rounded-full">
                {favCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={openCart}
            aria-label="Cart"
            className="relative flex items-center justify-center w-9 h-9 rounded-full hover:bg-gray-100 transition cursor-pointer"
          >
            <img src={assets.nav_cart_icon} alt='cart' className='w-5 opacity-80' />
            {cartCount > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[11px] font-semibold text-white bg-primary rounded-full">
                {cartCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setOpen((prev) => !prev)}
            aria-label="Menu"
            aria-expanded={open}
            className="p-2 rounded-lg hover:bg-gray-100 transition cursor-pointer"
          >
            <img src={assets.menu_icon} alt='menu' className="w-5 h-5" />
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {open && (
        <div className="md:hidden border-t border-gray-100 bg-white shadow-lg px-5 py-4 space-y-3">
          <div className="flex items-center text-sm gap-2 border border-gray-200 bg-gray-50 focus-within:bg-white focus-within:border-emerald-500 px-3.5 rounded-full">
            <img src={assets.search_icon} alt='search' className='w-4 h-4 opacity-50' />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="py-2 w-full bg-transparent outline-none placeholder-gray-400"
              type="text"
              placeholder="Search products..."
            />
          </div>

          <div className="flex flex-col gap-1 text-sm font-medium">
            <NavLink to="/" end onClick={() => setOpen(false)} className="px-3 py-2 rounded-lg hover:bg-gray-50">Home</NavLink>
            <NavLink to="/products" onClick={() => setOpen(false)} className="px-3 py-2 rounded-lg hover:bg-gray-50">All Products</NavLink>
            <NavLink to="/recipes" onClick={() => setOpen(false)} className="px-3 py-2 rounded-lg hover:bg-gray-50">Cook & Shop Recipes</NavLink>
            <NavLink to="/meal-planner" onClick={() => setOpen(false)} className="px-3 py-2 rounded-lg hover:bg-gray-50">Weekly Meal Planner</NavLink>
            <NavLink to="/smart-list" onClick={() => setOpen(false)} className="px-3 py-2 rounded-lg text-emerald-700 bg-emerald-50/70">Smart List</NavLink>
            {user && (
              <>
                <NavLink to="/profile" onClick={() => setOpen(false)} className="px-3 py-2 rounded-lg hover:bg-gray-50">My Profile & Account</NavLink>
                <NavLink to="/my-orders" onClick={() => setOpen(false)} className="px-3 py-2 rounded-lg hover:bg-gray-50">My Orders</NavLink>
                <NavLink to="/profile?tab=support" onClick={() => setOpen(false)} className="px-3 py-2 rounded-lg text-emerald-700 hover:bg-emerald-50">24/7 Customer Support</NavLink>
              </>
            )}
          </div>

          <div className="pt-2 border-t border-gray-100">
            {!user ? (
              <button
                onClick={() => {
                  setOpen(false)
                  setShowUserLogin(true)
                }}
                className="w-full cursor-pointer py-2.5 bg-primary hover:bg-primary-dull transition text-white rounded-full text-sm font-medium"
              >
                Sign in
              </button>
            ) : (
              <button
                onClick={logout}
                className="w-full cursor-pointer py-2.5 bg-gray-100 hover:bg-red-50 hover:text-red-600 transition text-gray-700 rounded-full text-sm font-medium"
              >
                Logout ({user.name?.split(' ')[0] || user.email})
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
