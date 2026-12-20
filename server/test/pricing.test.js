import test from 'node:test'
import assert from 'node:assert/strict'
import {makeQuote, stripeLines, minorUnits} from '../services/pricing.js'

const products = [20,55,15,85,40].map((offerPrice, i) => ({
    _id: String(i).padStart(24, '0'), name:'Pack '+i, image:[], offerPrice, stock:2
}))
const items = products.map(({_id}, i) => ({product:_id, quantity:i===0 ? 2 : 1}))

test('the sample basket uses the same total on order and Stripe', () => {
    const quote = makeQuote(items, products)
    assert.equal(quote.subtotalMinor,23500)
    assert.equal(quote.taxMinor,470)
    assert.equal(quote.totalMinor,23970)
    const lines = stripeLines(quote)
    assert.equal(lines.reduce((sum,l) => sum + l.price_data.unit_amount*l.quantity,0),23970)
    assert.ok(lines.every(l=>l.price_data.currency === quote.currency.toLowerCase()))
})

test('fractional prices use integer minor units and tax rounds once', () => {
    assert.equal(minorUnits(19.99),1999)
    assert.throws(()=>minorUnits(1.234))
    const quote = makeQuote([items[0]],[{...products[0],offerPrice:0.13}])
    assert.equal(quote.totalMinor,27)
    assert.notEqual(quote.revision,makeQuote([items[0]],products).revision)
})

test('rejects invalid carts, duplicate lines, missing items and insufficient stock', () => {
    for (const quantity of [0, -1, 0.5, '1', 3, 1000]) {
        assert.throws(()=>makeQuote([{...items[0],quantity}],products))
    }
    assert.throws(()=>makeQuote([],products))
    assert.throws(()=>makeQuote([...items,items[0]],products))
    assert.throws(()=>makeQuote(items,products.slice(1)))
})
