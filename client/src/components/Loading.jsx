import {useEffect} from 'react'
import {useLocation} from 'react-router-dom'
import {useAppContext} from '../context/AppContext'
import toast from 'react-hot-toast'

export default function Loading() {
    const {navigate,axios,fetchUser,fetchProducts,authReady,user} = useAppContext()
    const {search} = useLocation()
    const signedIn = Boolean(user)
    useEffect(()=>{
        if (!authReady) return
        const query = new URLSearchParams(search)
        const sessionId = query.get('session_id')
        const key = query.get('key')
        if ((!sessionId && !key) || !signedIn) return navigate('/my-orders',{replace:true})
        const cancel = query.has('cancel')
        axios.post('/api/order/sync',{sessionId,key,cancel}).then(async ({data})=>{
            if (!data.success) throw new Error(data.message)
            await Promise.all([fetchUser(),fetchProducts()])
            if (!data.paid && !cancel) toast('Payment is still being confirmed')
            navigate(cancel && !data.paid ? '/cart' : '/my-orders',{replace:true})
        }).catch(()=>{
            toast.error('Could not confirm payment. Check your orders before retrying.')
            navigate('/my-orders',{replace:true})
        })
    },[axios,authReady,fetchProducts,fetchUser,navigate,search,signedIn])
    return <p className="my-24 text-center">Checking payment status…</p>
}
