import {useState} from 'react'
import {categories} from '../../assets/assets'
import {useAppContext} from '../../context/AppContext'
import toast from 'react-hot-toast'

const input = 'block w-full mt-1 bg-white rounded-lg px-3 py-2 border border-gray-300 outline-emerald-600'
const numericFields = [
    ['price','List price',0.01,0.01],['offerPrice','Selling price',0.01,0.01],
    ['stock','Available packs',0,1],['lowStockThreshold','Low stock alert',0,1]
]

export function ProductForm({product,onClose}) {
    const {axios,fetchProducts} = useAppContext()
    const [busy,setBusy] = useState(false)
    const [unit,setUnit] = useState(product?.unit || 'g')
    async function submit(event) {
        event.preventDefault()
        const form = event.currentTarget
        const fields = new FormData(form)
        const data = Object.fromEntries(fields)
        delete data.images
        data.description = data.description.split('\n').map(s=>s.trim()).filter(Boolean)
        for (const key of ['packSize','price','offerPrice','stock','lowStockThreshold']) data[key] = Number(data[key])
        if (data.offerPrice>data.price) return toast.error('Selling price cannot exceed list price')
        const files = fields.getAll('images')
        if (files.length>4) return toast.error('Select up to four images')
        setBusy(true)
        try {
            let response
            if (product) {
                response = await axios.post('/api/product/edit',{...data,id:product._id,updatedAt:product.updatedAt})
            } else {
                const body = new FormData()
                body.append('productData',JSON.stringify(data))
                for (const file of files) body.append('images',file)
                response = await axios.post('/api/product/add',body)
            }
            if (!response.data.success) throw new Error(response.data.message)
            toast.success(response.data.message)
            if (product) onClose()
            else {form.reset();setUnit('g')}
            await fetchProducts()
        } catch (error) {
            toast.error(error.message)
            if (product) await fetchProducts()
        } finally {setBusy(false)}
    }
    return <form onSubmit={submit} className="space-y-4 text-sm">
        {!product && <label className="block">Product images (1–4)
            <input required className={input} type="file" name="images" accept="image/*" multiple/>
        </label>}
        <label className="block">Product name
            <input className={input} name="name" defaultValue={product?.name} required maxLength={100}/>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
            <label>Brand (optional)<input className={input} name="brand" defaultValue={product?.brand} maxLength={80}/></label>
            <label>Category<select className={input} name="category" required defaultValue={product?.category || ''}>
                <option value="">Select category</option>
                {product && !categories.some(c=>c.path===product.category) && <option>{product.category}</option>}
                {categories.map(c=><option key={c.path}>{c.path}</option>)}
            </select></label>
            <label>Pack size<input className={input} type="number" name="packSize" min={unit==='pcs'?1:0.001}
                step={unit==='pcs'?1:0.001} required defaultValue={product?.packSize}/></label>
            <label>Unit<select name="unit" className={input} value={unit} onChange={e=>setUnit(e.target.value)}>
                {['g','kg','ml','L','pcs'].map(u=><option key={u}>{u}</option>)}
            </select></label>
            {numericFields.map(([key,label,min,step])=><label key={key}>{label}
                <input className={input} type="number" name={key} min={min} max={1000000} step={step}
                    required defaultValue={product?.[key] ?? (key==='lowStockThreshold'?5:'')}/>
            </label>)}
        </div>
        {product?.reserved>0 && <p>{product.reserved} packs held for payment. Exclude these from the available count.</p>}
        <label className="block">Description (one point per line)
            <textarea className={input} rows={3} name="description" defaultValue={product?.description?.join('\n')}/>
        </label>
        <div className="flex gap-4">
            <button disabled={busy} className="rounded-lg bg-emerald-700 text-white px-5 py-2.5 cursor-pointer">
                {busy?'Saving…':product?'Save changes':'Add product'}
            </button>
            {product && <button type="button" onClick={onClose}>Cancel</button>}
        </div>
    </form>
}

export default function AddProduct() {
    return <div className="p-4 md:p-10 max-w-xl w-full min-w-0">
        <h1 className="text-xl font-medium mb-5">Add product</h1>
        <ProductForm/>
    </div>
}
