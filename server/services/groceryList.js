// Common market names. Keep descriptions out of matching (e.g. "great with milk").
const aliases = new Map()
for (const [name, words] of Object.entries({
    potato: 'potatoes aloo alu aalu आलू', tomato: 'tomatoes tamatar टमाटर',
    spinach: 'palak paalak पालक', onion: 'onions pyaz pyaaz प्याज',
    milk: 'doodh dudh दूध', paneer: 'panir पनीर', egg: 'eggs anda ande अंडे',
    carrot: 'carrots gajar गाजर', banana: 'bananas kela kele केला',
    apple: 'apples seb सेब', mango: 'mangoes aam आम', rice: 'chawal चावल',
    'wheat flour': 'atta aata आटा', curd: 'dahi दही', sugar: 'cheeni chini चीनी',
    salt: 'namak नमक', oil: 'tel तेल', bread: 'ब्रेड', tea: 'chai चाय',
    lentil: 'dal daal lentils दाल', lemon: 'lemons nimbu नींबू',
    grape: 'grapes angoor', orange: 'oranges santra'
})) {
    for (const word of words.split(' ')) aliases.set(word, name)
}

const units = {
    kg: ['g',1000], g: ['g',1], l: ['ml',1000], ml: ['ml',1],
    pcs: ['pcs',1], pack: ['pack',1]
}
const measure = /(?:^|\s)(\d+(?:\.\d+)?)\s*(kg|g|ml|l|pcs|pack)(?=\s|$)/i

function normalize(text) {
    return text.toLowerCase()
        .replace(/(\d+)\s*(?:½|\s1\/2)/g,'$1.5')
        .replace(/(\d+)\s*(?:¼|\s1\/4)/g,'$1.25')
        .replace(/½|\b1\/2\b/g,'0.5').replace(/¼|\b1\/4\b/g,'0.25')
        .replace(/\b7\s*up\b/g,'sevenup')
        .replace(/[०-९]/g, n=>String(n.charCodeAt(0)-2406))
        .replace(/\b(half|aadha|adha|aadhi|adhi)\b|आधा|आधी/g,'0.5')
        .replace(/\b(ek|one)\b/g,'1').replace(/\b(do|two)\b/g,'2').replace(/\b(teen|three)\b/g,'3')
        .replace(/(\d)(?=[a-z])/g,'$1 ')
        .replace(/\b(kilos?|kilograms?|kgs?)\b|किलो/g,'kg')
        .replace(/\b(grams?|gms?)\b|ग्राम/g,'g')
        .replace(/\b(litres?|liters?|ltrs?|lts?)\b|लीटर/g,'l')
        .replace(/\b(millilitres?|milliliters?|mls)\b/g,'ml')
        .replace(/\b(pieces?|pc|nos)\b/g,'pcs')
        .replace(/\b(packs?|packets?)\b/g,'pack')
        .replace(/\s+/g,' ').trim()
}

function tokens(text) {
    return text.replace(/[^\p{L}\p{M}\d]+/gu,' ').trim().split(/\s+/)
        .map(word=>aliases.get(word) || word).join(' ').split(' ').filter(Boolean)
}

function parseRequest(label) {
    let text = normalize(label)
        .replace(/^(?:(?:please|add|buy|get|me|i need|i want|mujhe|bring)\s+)+/,'')
        .replace(/\s+(?:please|chahiye|dena|lao)$/,'')
    if (/(^|\s)-\s*\d|\/|\d+\s*[x×]\s*\d|(?:^|\s)\.\d/.test(text)) return null
    const amount = text.match(measure)
    let count = 1
    let unit = 'pack'
    if (amount) {
        const [base, factor] = units[amount[2]]
        count = Number(amount[1])*factor
        unit = base
        text = text.replace(measure,' ')
    } else {
        const number = text.match(/^\d+(?:\.\d+)?(?=\s|$)|(?<=\s)\d+(?:\.\d+)?$/)
        if (number) {
            count = Number(number[0])
            text = text.replace(number[0],' ')
            if (tokens(text).includes('egg')) unit='pcs'
        }
    }
    if (/\d/.test(text)) return null
    const words = tokens(text.replace(/^\s*(?:of|ka|ki|ke)\s+/,''))
    if (!words.length || count<=0 || count>1e6 ||
        (['pcs','pack'].includes(unit) && !Number.isInteger(count))) return null
    return {words, count, unit}
}

export function parseList(input) {
    if (typeof input !== 'string' || input.length>2000) throw new Error('Use up to 2,000 characters')
    const labels = input.split(/[,;\n&]+|\s+(?:and|aur|और)\s+/i).map(s=>s.trim()).filter(Boolean)
    if (!labels.length || labels.length>30) throw new Error('Enter between 1 and 30 grocery requests')
    const grouped = new Map()
    for (const label of labels) {
        const request = parseRequest(label)
        const key = request ? request.words.join(' ')+'|'+request.unit : 'invalid|'+label
        const prior = grouped.get(key)
        if (prior && request) {
            prior.count += request.count
            prior.label += ' + '+label
        } else grouped.set(key,{key,label,...request})
    }
    return [...grouped.values()]
}

export function describeProduct(p) {
    const name = normalize(p.name)
    const legacy = name.match(measure)
    const size = p.packSize ?? Number(legacy?.[1])
    const unit = p.unit?.toLowerCase() ?? legacy?.[2]
    const [base,factor] = units[unit] || []
    const words = tokens(name.replace(measure,' '))
    const brand = tokens((p.brand || '').toLowerCase())
    return {p, id:String(p._id), words:[...new Set([...brand,...words])],
        base, size:size*factor, pack:base ? size+' '+(unit==='l'?'L':unit) : '1 pack'}
}

// Match whole grocery names. A query for milk must not pick milk chocolate.
const families = new Set(['milk','rice','bread','egg','paneer','curd','flour','oil','tea','lentil'])
export function matchProduct(request, product) {
    const {words,unit,count} = request
    const last = words.at(-1)
    const sameFamily = families.has(last) && product.words.at(-1)===last
    const exact = words.every(w=>product.words.includes(w)) && (!families.has(last) || sameFamily)
    if (!exact && !sameFamily) return null
    if (words.length===1 && product.words.at(-1)!==last) return null
    if (unit!=='pack' && product.base!==unit) return null
    const quantity = unit==='pack' ? count : Math.ceil(count/product.size - 1e-10)
    if (!Number.isSafeInteger(quantity) || quantity<1 || quantity>999) return null
    return {quantity, exact, surplus:unit==='pack'?0:quantity*product.size-count}
}
