import React from 'react'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'

const Login = () => {
    const { setShowUserLogin, setUser, axios, saveCart, cartItems } = useAppContext()

    const [state, setState] = React.useState("login")
    const [name, setName] = React.useState("")
    const [email, setEmail] = React.useState("")
    const [password, setPassword] = React.useState("")
    const [busy, setBusy] = React.useState(false)

    const onSubmitHandler = async (event) => {
        event.preventDefault()
        if (busy) return
        setBusy(true)
        try {
            const { data } = await axios.post(`/api/user/${state}`, {
                name, email, password
            })
            if (data.success) {
                saveCart({ ...data.user.cartItems, ...cartItems }, data.user)
                setUser(data.user)
                setShowUserLogin(false)
                toast.success(state === 'login' ? 'Welcome back!' : 'Account created!')
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        } finally {
            setBusy(false)
        }
    }

  return (
    <div
      onClick={() => setShowUserLogin(false)}
      className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/50 backdrop-blur-xs'
    >
      <form
        onSubmit={onSubmitHandler}
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-in relative flex flex-col gap-4 w-full max-w-[400px] p-7 sm:p-8 rounded-2xl shadow-2xl border border-gray-100 bg-white text-sm text-gray-600"
      >
        <button
          type="button"
          aria-label="Close modal"
          onClick={() => setShowUserLogin(false)}
          className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition cursor-pointer text-lg"
        >
          ×
        </button>

        <div className="text-center space-y-1 mb-1">
          <p className="text-2xl font-semibold text-gray-900">
            {state === "login" ? "Welcome back" : "Create account"}
          </p>
          <p className="text-xs text-gray-500">
            {state === "login"
              ? "Sign in to access your cart, orders & Smart List"
              : "Join GreenCart for farm-fresh groceries delivered fast"}
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 p-1 rounded-xl bg-gray-100 text-xs font-medium">
          <button
            type="button"
            onClick={() => setState("login")}
            className={`py-2 rounded-lg transition cursor-pointer ${
              state === "login" ? "bg-white text-gray-900 shadow-xs" : "text-gray-500 hover:text-gray-800"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setState("register")}
            className={`py-2 rounded-lg transition cursor-pointer ${
              state === "register" ? "bg-white text-gray-900 shadow-xs" : "text-gray-500 hover:text-gray-800"
            }`}
          >
            Sign Up
          </button>
        </div>

        {state === "register" && (
          <div className="w-full">
            <label className="block text-xs font-medium text-gray-700 mb-1.5">Full Name</label>
            <input
              onChange={(e) => setName(e.target.value)}
              value={name}
              placeholder="e.g. Aarav Sharma"
              className="border border-gray-200 bg-gray-50/50 focus:bg-white rounded-xl w-full px-3.5 py-2.5 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 transition text-gray-900"
              type="text"
              required
            />
          </div>
        )}

        <div className="w-full">
          <label className="block text-xs font-medium text-gray-700 mb-1.5">Email Address</label>
          <input
            onChange={(e) => setEmail(e.target.value)}
            value={email}
            placeholder="you@example.com"
            className="border border-gray-200 bg-gray-50/50 focus:bg-white rounded-xl w-full px-3.5 py-2.5 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 transition text-gray-900"
            type="email"
            required
          />
        </div>

        <div className="w-full">
          <label className="block text-xs font-medium text-gray-700 mb-1.5">Password</label>
          <input
            onChange={(e) => setPassword(e.target.value)}
            value={password}
            placeholder="••••••••"
            className="border border-gray-200 bg-gray-50/50 focus:bg-white rounded-xl w-full px-3.5 py-2.5 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 transition text-gray-900"
            type="password"
            required
          />
        </div>

        <button
          disabled={busy}
          className="mt-1 bg-primary hover:bg-primary-dull active:scale-[0.99] disabled:opacity-60 transition-all text-white font-medium w-full py-2.5 rounded-xl cursor-pointer shadow-xs"
        >
          {busy ? "Please wait..." : state === "register" ? "Create Account" : "Sign In"}
        </button>

        <p className="text-center text-xs text-gray-500">
          {state === "register" ? (
            <>Already have an account? <span onClick={() => setState("login")} className="text-primary font-medium hover:underline cursor-pointer">Sign in</span></>
          ) : (
            <>New to GreenCart? <span onClick={() => setState("register")} className="text-primary font-medium hover:underline cursor-pointer">Create an account</span></>
          )}
        </p>
      </form>
    </div>
  )
}

export default Login
