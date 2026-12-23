import { createHash } from 'node:crypto'

export function storeCurrency() {
    const code = (process.env.STORE_CURRENCY || 'USD').toUpperCase()
    if (!['USD', 'INR'].includes(code)) throw new Error('Unsupported store currency')
    return code
}

export function minorUnits(price) {
    const cents = Math.round(price * 100)
    if (typeof price !== 'number' || !Number.isSafeInteger(cents) || cents < 1 ||
        Math.abs(cents / 100 - price) > 1e-8) throw new Error('Use positive prices with at most two decimals')
    return cents
}

export function validateItems(items) {
    if (!Array.isArray(items) || !items.length || items.length > 99)
        throw new Error('Choose between 1 and 99 different products')
    const seen = new Set()
    for (const item of items) {
        if (typeof item?.product !== 'string' || !/^[a-f0-9]{24}$/.test(item.product) ||
            seen.has(item.product) || !Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > 999)
            throw new Error('Invalid product or quantity')
        seen.add(item.product)
    }
}

export function taxFor(subtotalMinor) {
    return Math.round(subtotalMinor * 2 / 100)
}

export function makeQuote(items, products) {
    validateItems(items)
    const currency = storeCurrency()
    const catalog = new Map(products.map(p => [String(p._id), p]))
    const lines = items.map(({product, quantity}) => {
        const p = catalog.get(product)
        if (!p) throw new Error('A product is no longer available. Please remove it.')
        if (p.stock == null ? !p.inStock : p.stock < quantity)
            throw new Error('Insufficient stock for ' + p.name)
        return { product, quantity, name: p.name, brand: p.brand, image: p.image[0],
            packSize: p.packSize, unit: p.unit, unitMinor: minorUnits(p.offerPrice), tracked: p.stock != null }
    })
    const subtotalMinor = lines.reduce((sum, line) => sum + line.unitMinor * line.quantity, 0)
    const taxMinor = taxFor(subtotalMinor)
    const totalMinor = subtotalMinor + taxMinor
    if (!Number.isSafeInteger(totalMinor) || totalMinor > 99999999) throw new Error('Order total exceeds checkout limit')
    const quote = { items: lines, currency, subtotalMinor, taxMinor, totalMinor }
    const revision = createHash('sha256').update(JSON.stringify(quote)).digest('hex')
    return { ...quote, revision }
}

export function stripeLines(quote) {
    const line = (name, unit_amount, quantity) => ({
        price_data: { currency: quote.currency.toLowerCase(), product_data: {name}, unit_amount },
        quantity
    })
    const lines = quote.items.map(i => line(i.name, i.unitMinor, i.quantity))
    if (quote.taxMinor) lines.push(line('Tax (2%)', quote.taxMinor, 1))
    return lines
}
