import test from 'node:test'
import assert from 'node:assert/strict'
import {parseList} from '../services/groceryList.js'
import {planList} from '../services/plan.js'
import {makeQuote} from '../services/pricing.js'

const product = (n,name,offerPrice,extra={})=>({
    _id:String(n).padStart(24,'0'),name,image:['image.png'],offerPrice,inStock:true,stock:10,...extra
})
const potato = product(1,'Potato 500g',20)
const milk = product(2,'Amul Milk 1L',55)
const spinach = product(3,'Spinach',15,{packSize:500,unit:'g'})
const paneer = product(4,'Paneer 200g',85)
const whole = product(5,'Whole Bread 400g',40)
const brown = product(6,'Brown Bread 400g',35)
const products = [potato,milk,spinach,paneer,whole,brown]
const text = 'Please get me 1 kg aloo, 1 L doodh, aadha kilo palak aur 200g paneer\n400 g bread'
const history = new Map([[whole._id,3]])

test('mixed list matches legacy and structured packs and uses the checkout quote',()=>{
    const {quote,complete,rows} = planList({text},products,history)
    assert.equal(complete,true)
    assert.deepEqual(rows.map(r=>r.selected.quantity),[2,1,1,1,1])
    assert.equal(rows[4].selected.id,whole._id)
    assert.equal(quote.totalMinor,23970)
    assert.deepEqual(makeQuote(quote.items,products),quote)
})

test('budget uses tax, proposes a lower-cost equal pack and respects locks',()=>{
    const options={text,budgetMinor:23500}
    const plan = planList(options,products,history)
    assert.equal(plan.savings,510)
    assert.equal(plan.quote.totalMinor,23460)
    assert.equal(plan.rows[4].replaced.id,whole._id)
    assert.equal(plan.rows[4].selected.id,brown._id)
    const locked = planList({...options,locks:{'bread|g':whole._id}},products,history)
    assert.equal(locked.overBudget,true)
    assert.equal(locked.savings,0)
    assert.equal(locked.quote.totalMinor,23970)
    assert.equal(planList({...options,budgetMinor:23459},products,history).overBudget,true)
})

test('repeat requests combine before rounding, keeping existing cart quantities and cost',()=>{
    const cart = [{product:potato._id,quantity:1}]
    const plan = planList({text:'250g aloo and 1/4 kg potatoes',cart,budgetMinor:4000},products)
    assert.equal(plan.rows.length,1)
    assert.equal(plan.rows[0].selected.quantity,1)
    assert.equal(plan.existing,2000)
    assert.equal(plan.quote.items[0].quantity,2)
    assert.equal(plan.quote.totalMinor,4080)
    assert.equal(plan.overBudget,true)
    assert.equal(cart[0].quantity,1)
})

test('sold-out preferred brand requires explicit substitute selection',()=>{
    const other = product(7,'Milk',45,{brand:'Other',unit:'ml',packSize:500})
    const options = [{...milk,stock:0},other]
    const input = {text:'1L Amul milk'}
    const before = planList(input,options)
    assert.equal(before.complete,false)
    assert.equal(before.quote,null)
    const after = planList({...input,locks:{'amul milk|ml':other._id}},options)
    assert.equal(after.rows[0].selected.quantity,2)
    assert.equal(after.complete,true)
    assert.equal(planList({...input,locks:{'amul milk|ml':other._id}},[milk]).complete,false)
})

test('unavailable, unsupported and unknown requests cannot produce a complete basket',()=>{
    for (const entry of ['1 kg milk','noodles','0 kg aloo','-1 kg aloo','2 x 500g aloo','100 kg aloo']) {
        const plan = planList({text:entry+', paneer'},products)
        assert.equal(plan.complete,false,entry)
        assert.ok(plan.rows[0].problem)
        assert.equal(plan.quote.items.length,1)
    }
    assert.equal(planList({text:'milk'},[product(7,'Milk Chocolate',5)]).complete,false)
    assert.equal(planList({text:'milk'},[{...milk,inStock:false,stock:undefined}]).complete,false)
})

test('same SKU cannot exceed stock across overlapping requests and existing cart',()=>{
    const plan = planList({text:'1 L milk, 1 L Amul milk',cart:[{product:milk._id,quantity:9}]},products)
    assert.equal(plan.complete,false)
    assert.equal(plan.rows[1].selected.id,milk._id)
    assert.equal(plan.quote.items[0].quantity,10)
})

test('respects exact units, counts and different packs when reducing cost',()=>{
    const smaller = product(7,'Potato 250g',8)
    const plan = planList({text:'½ kg potatoes',budgetMinor:1700},[potato,smaller])
    assert.equal(plan.rows[0].selected.quantity,2)
    assert.equal(plan.quote.totalMinor,1632)
    assert.equal(planList({text:'1 pack aloo',budgetMinor:1000},[potato,smaller],new Map([[potato._id,1]])).overBudget,true)
    assert.equal(parseList('१ किलो आलू')[0].count,1000)
    assert.equal(parseList('1½ kg aloo')[0].count,1500)
    assert.equal(parseList('1 1/2 kg aloo')[0].count,1500)
    assert.equal(planList({text:'7 Up'},[product(10,'7 Up 1.5L',71)]).rows[0].selected.quantity,1)
    assert.equal(planList({text:'6 eggs'},[product(8,'Eggs 12 pcs',85)]).rows[0].selected.surplus,6)
})

test('rejects malformed and excessively large inputs',()=>{
    for (const text of ['',{},'a'.repeat(2001),Array(31).fill('milk').join(',')]) assert.throws(()=>planList({text},products))
    for (const budgetMinor of [-1,0,'100',1.25]) assert.throws(()=>planList({text,budgetMinor},products))
    assert.throws(()=>planList({text,locks:{milk:{}}},products))
    assert.throws(()=>planList({text,cart:[{product:milk._id,quantity:-1}]},products))
})
