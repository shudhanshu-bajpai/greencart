import React, { useEffect, useState } from 'react'
import { assets } from '../assets/assets'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'

const InputField = ({ type, placeholder, name, handleChange, address }) => (
    <input
      className='w-full px-3.5 py-2.5 border border-gray-200 bg-gray-50/60 focus:bg-white rounded-xl outline-none text-gray-800 placeholder-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 transition text-sm'
      type={type}
      placeholder={placeholder}
      onChange={handleChange}
      name={name}
      value={address[name]}
      required
    />
)

const AddAddress = () => {
    const { axios, user, navigate, authReady } = useAppContext()
    const [busy, setBusy] = useState(false)

    const [address, setAddress] = useState({
        firstName: '',
        lastName: '',
        email: '',
        street: '',
        city: '',
        state: '',
        zipcode: '',
        country: '',
        phone: '',
    })

    const handleChange = (e) => {
        const { name, value } = e.target
        setAddress((prevAddress) => ({
            ...prevAddress,
            [name]: value,
        }))
    }

    const onSubmitHandler = async (e) => {
        e.preventDefault()
        if (busy) return
        setBusy(true)
        try {
            const { data } = await axios.post('/api/address/add', { address })
            if (data.success) {
                toast.success(data.message)
                navigate('/cart')
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        } finally {
            setBusy(false)
        }
    }

    useEffect(() => {
        if (authReady && !user) {
            navigate('/cart')
        }
    }, [authReady, user, navigate])

    return (
      <section className='mt-10 sm:mt-12 pb-16'>
        <div className="mb-8">
          <h1 className='text-2xl sm:text-3xl font-bold tracking-tight text-gray-900'>
            Add Shipping <span className='text-primary'>Address</span>
          </h1>
          <p className="text-sm text-gray-500 mt-1">Where should we deliver your fresh groceries?</p>
        </div>

        <div className='flex flex-col-reverse md:flex-row items-center justify-between gap-10'>
          <div className='w-full md:flex-1 max-w-lg bg-white border border-gray-200/80 rounded-2xl p-6 sm:p-8 shadow-2xs'>
            <form onSubmit={onSubmitHandler} className='space-y-3.5 text-sm'>
              <div className='grid grid-cols-1 sm:grid-cols-2 gap-3.5'>
                <InputField handleChange={handleChange} address={address} name='firstName' type="text" placeholder="First Name" />
                <InputField handleChange={handleChange} address={address} name='lastName' type="text" placeholder="Last Name" />
              </div>

              <InputField handleChange={handleChange} address={address} name='email' type="email" placeholder="Email address" />
              <InputField handleChange={handleChange} address={address} name='street' type="text" placeholder="Street address" />

              <div className='grid grid-cols-2 gap-3.5'>
                <InputField handleChange={handleChange} address={address} name='city' type="text" placeholder="City" />
                <InputField handleChange={handleChange} address={address} name='state' type="text" placeholder="State" />
              </div>

              <div className='grid grid-cols-2 gap-3.5'>
                <InputField handleChange={handleChange} address={address} name='zipcode' type="number" placeholder="Zip code" />
                <InputField handleChange={handleChange} address={address} name='country' type="text" placeholder="Country" />
              </div>

              <InputField handleChange={handleChange} address={address} name='phone' type="text" placeholder="Phone number" />

              <button
                disabled={busy}
                className='w-full mt-3 bg-primary hover:bg-primary-dull active:scale-[0.99] disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition cursor-pointer shadow-md shadow-emerald-600/20'
              >
                {busy ? 'Saving…' : 'Save Address'}
              </button>
            </form>
          </div>
          <img className='w-64 sm:w-80 md:w-96 md:mr-8' src={assets.add_address_iamge} alt="Add Address" />
        </div>
      </section>
    )
}

export default AddAddress
