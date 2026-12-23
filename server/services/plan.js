import {describeProduct, matchProduct, parseList} from './groceryList.js'
import {makeQuote, minorUnits, taxFor, validateItems} from './pricing.js'

const withTax = subtotal => subtotal + taxFor(subtotal)
const available = p => Math.min(999, p.stock ?? (p.inStock ? 999 : 0))
const toItems = quantities => Array.from(quantities, ([product,quantity])=>({product,quantity}))

function optionsFor(request, catalog, history) {
    const options = []
    for (const product of catalog) {
        const match = matchProduct(request,product)
        if (!match) continue
        const {id,p,pack} = product
        const cost = minorUnits(p.offerPrice)*match.quantity
        options.push({...match,id,name:p.name,brand:p.brand,pack,image:p.image[0],cost,
            usual:history.get(id) || 0})
    }
    return options.sort((a,b)=>b.exact-a.exact || b.usual-a.usual || a.surplus-b.surplus ||
        a.quantity-b.quantity || a.cost-b.cost || a.id.localeCompare(b.id))
}

function select(row, pinned, quantities) {
    if (!row.words) {
        row.problem = 'Check the quantity and unit. Try “500 g palak” or “2 packs bread”.'
        return
    }
    const usable = row.options.filter(o=>o.available)
    const choice = pinned ? usable.find(o=>o.id===pinned) : usable.find(o=>o.exact)
    if (!choice) {
        row.problem = pinned ? 'Your selection is unavailable. Unlock it or choose another.' :
            !row.options.length ? 'No matching product or pack size. Edit the request.' :
            !usable.length ? 'Not enough stock for this quantity.' :
            'No exact match in stock. Choose a substitute or edit the request.'
        return
    }
    row.selected = choice
    row.reason = pinned ? 'Your selection' : choice.usual ? 'Previously purchased' :
        row.options.some(o=>o.exact && !o.available) ? 'Available alternative' : 'Matches your list'
    quantities.set(choice.id,(quantities.get(choice.id)||0)+choice.quantity)
}

// Try the largest whole-line savings first to minimize the number of changed
// requests. Never drop a request, change a locked line or reduce a pack-only order.
function optimize(rows, quantities, stock, subtotal, budget) {
    const savings = []
    for (const row of rows) {
        if (row.locked || !row.selected) continue
        const from = row.selected
        for (const to of row.options) {
            if (!to.exact || !to.available || to.cost>=from.cost) continue
            if (row.unit==='pack' && to.pack!==from.pack) continue
            savings.push({row,from,to,save:from.cost-to.cost})
        }
    }
    savings.sort((a,b)=>b.save-a.save)
    for (const {row,from,to,save} of savings) {
        if (withTax(subtotal)<=budget) break
        if (row.selected!==from || (quantities.get(to.id)||0)+to.quantity>stock.get(to.id)) continue
        const left = quantities.get(from.id)-from.quantity
        if (left) quantities.set(from.id,left)
        else quantities.delete(from.id)
        quantities.set(to.id,(quantities.get(to.id)||0)+to.quantity)
        row.selected = to
        row.replaced = from
        row.reason = 'Budget swap'
        subtotal -= save
    }
}

export function planList({text, cart=[], budgetMinor=null, locks={}}, products, history=new Map()) {
    const rows = parseList(text)
    if (!Array.isArray(cart)) throw new Error('Invalid cart')
    if (cart.length) validateItems(cart)
    if (budgetMinor!==null && (!Number.isSafeInteger(budgetMinor) || budgetMinor<1 || budgetMinor>99999999))
        throw new Error('Enter a positive budget with at most two decimal places')
    if (!locks || Array.isArray(locks) || typeof locks!=='object' ||
        Object.values(locks).some(id=>typeof id!=='string' || !/^[a-f0-9]{24}$/.test(id)))
        throw new Error('Invalid product selection')

    const existing = cart.length ? makeQuote(cart,products).subtotalMinor : 0
    const catalog = products.map(describeProduct)
    const stock = new Map(catalog.map(({id,p})=>[id,available(p)]))
    const quantities = new Map(cart.map(i=>[i.product,i.quantity]))
    for (const row of rows) {
        row.locked = Boolean(locks[row.key])
        row.options = row.words ? optionsFor(row,catalog,history) : []
    }

    // Assign scarce inventory to explicit choices and the narrowest requests first.
    const priority = [...rows].sort((a,b)=>b.locked-a.locked || (b.words?.length || 0)-(a.words?.length || 0) ||
        a.options.length-b.options.length)
    for (const row of priority) {
        for (const o of row.options) o.available = (quantities.get(o.id)||0)+o.quantity<=stock.get(o.id)
        select(row,locks[row.key],quantities)
    }

    const subtotal = existing + rows.reduce((n,row)=>n+(row.selected?.cost || 0),0)
    if (budgetMinor!==null) optimize(rows,quantities,stock,subtotal,budgetMinor)

    for (const row of rows) {
        // Refresh availability relative to the other final choices, including swaps.
        for (const o of row.options) {
            const own = row.selected?.id===o.id ? row.selected.quantity : 0
            o.available = (quantities.get(o.id)||0)-own+o.quantity<=stock.get(o.id)
        }
    }
    const quote = quantities.size ? makeQuote(toItems(quantities),products) : null
    const complete = rows.every(row=>row.selected)
    const overBudget = budgetMinor!==null && (quote?.totalMinor || 0)>budgetMinor
    return {rows,quote,existing,budgetMinor,complete,overBudget,
        savings:withTax(subtotal)-(quote?.totalMinor || 0)}
}
