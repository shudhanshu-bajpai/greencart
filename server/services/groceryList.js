// Common market names. Keep descriptions out of matching (e.g. "great with milk").
const aliases = new Map()
for (const [name, words] of Object.entries({
    potato: 'potatoes aloo alu aalu allu aalo आलू पोटैटो पोटेटो',
    tomato: 'tomatoes tamatar tamaatar टमाटर टोमैटो टोमेटो',
    spinach: 'palak paalak पालक स्पिनच',
    onion: 'onions pyaz pyaaz piyaz piaz pyaj piyaj प्याज प्याज़ ओनियन',
    milk: 'doodh dudh dood dooth दूध मिल्क',
    paneer: 'panir panner पनीर',
    egg: 'eggs anda ande anday अंडा अंडे एग एग्स',
    carrot: 'carrots gajar gaajar गाजर कैरट',
    banana: 'bananas kela kele केला केले बनाना',
    apple: 'apples seb saib सेब एप्पल',
    mango: 'mangoes aam आम मैंगो',
    rice: 'chawal chaawal chaval चावल राइस',
    'wheat flour': 'atta aata ata aatta आटा',
    curd: 'dahi dahee दही',
    sugar: 'cheeni chini चीनी शुगर',
    salt: 'namak nammak नमक सॉल्ट',
    oil: 'tel तेल ऑयल',
    bread: 'ब्रेड',
    tea: 'chai चाय टी',
    lentil: 'dal daal dhal lentils दाल',
    lemon: 'lemons nimbu neembu limbu नींबू निम्बू लेमन',
    grape: 'grapes angoor angur अंगूर ग्रेप्स',
    orange: 'oranges santra santara संतरा ऑरेंज',
    ginger: 'adrak adhrak adarak अदरक जिंजर',
    corn: 'bhutta makka मक्का भुट्टा कॉर्न',
    butter: 'makkhan मक्खन बटर',
    cheese: 'चीज चीज़',
    yogurt: 'yoghurt yogurt योगर्ट',
    maggi: 'magi maggie मैगी मैग्गी',
    coke: 'कोक कोका',
    pepsi: 'पेप्सी',
    sprite: 'स्प्राइट',
    fanta: 'फैंटा',
    garlic: 'lahsun lehsun lasun लहसुन गार्लिक',
    peas: 'matar mutter मटर पीज',
    mushroom: 'mushrooms मशरूम',
    broccoli: 'brocolli ब्रोकली',
    cabbage: 'gobhi gobi गोभी पत्तागोभी कैबेज',
    cucumber: 'kheera khira kakdi खीरा ककड़ी क्युकंबर',
    beetroot: 'beet chukandar चुकंदर बीटरूट',
    pumpkin: 'kaddu कद्दू पंपकिन',
    'bottle gourd': 'bottle guard lauki louki ghiya doodhi लौकी घिया',
    gourd: 'guard',
    pepper: 'capsicum शिमला',
    amla: 'aanwala gooseberry आंवला आँवला',
    pomegranate: 'pomegrenate anar anaar अनार',
    cherry: 'cherries चेरी',
    litchi: 'lychee lichi लीची',
    coconut: 'nariyal नारियल कोकोनट',
    watermelon: 'tarbooz tarbuj तरबूज',
    muskmelon: 'kharbooja kharbuja खरबूजा',
    papaya: 'papita papeeta पपीता',
    chikoo: 'chiku sapota चीकू',
    buttermilk: 'chaas chaach chach mattha छाछ मट्ठा',
    biscuit: 'biscuits बिस्कुट',
    cookie: 'cookies कुकीज',
    nutri: 'nurti न्यूट्री',
    kelloggs: 'kellogs केलॉग्स',
    vermicelli: 'vermicelle sevai sewai सेवई',
    chocolate: 'chocolates चॉकलेट',
    chips: 'चिप्स',
    kurkure: 'कुरकुरे',
    oats: 'ओट्स',
    muesli: 'मूसली',
    chocos: 'चोकोस',
    flakes: 'फ्लेक्स',
    bhindi: 'okra भिंडी भिन्डी',
    coriander: 'dhaniya dhania धनिया',
    chilli: 'chillies mirch mirchi मिर्च मिर्ची',
    cauliflower: 'फूलगोभी',
    ghee: 'घी',
    toor: 'arhar तूर अरहर',
    moong: 'mung मूंग मूँग',
    croissant: 'क्रॉइसैंट',
    muffins: 'muffin मफिन',
    quinoa: 'क्विनोआ',
    barley: 'जौ बार्ली'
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
        .replace(/\b(quarter|pao|paav)\b|पाव/g,'0.25')
        .replace(/\b(ek|one|a)\b|एक/g,'1')
        .replace(/\b(do|two)\b|दो/g,'2')
        .replace(/\b(teen|three)\b|तीन/g,'3')
        .replace(/\b(char|chaar|four)\b|चार/g,'4')
        .replace(/\b(paanch|panch|five)\b|पांच|पाँच/g,'5')
        .replace(/\b(chhe|six)\b|छह/g,'6')
        .replace(/\b(dozen|darjan)\b|दर्जन/g,'12')
        .replace(/(\d)(?=[a-z])/g,'$1 ')
        .replace(/\b(kilos?|kilograms?|kgs?)\b|किलोग्राम|किलो|केजी/g,'kg')
        .replace(/\b(grams?|gms?)\b|ग्राम/g,'g')
        .replace(/\b(litres?|liters?|ltrs?|lts?)\b|लीटर|लिटर/g,'l')
        .replace(/\b(millilitres?|milliliters?|mls)\b|मिलीलीटर|एमएल/g,'ml')
        .replace(/\b(pieces?|pc|nos)\b|पीस/g,'pcs')
        .replace(/\b(packs?|packets?)\b|पैकेट|पैक/g,'pack')
        .replace(/\s+/g,' ').trim()
}

function tokens(text) {
    return text.replace(/[^\p{L}\p{M}\d]+/gu,' ').trim().split(/\s+/)
        .map(word=>aliases.get(word) || word).join(' ').split(' ').filter(Boolean)
}

function parseRequest(label) {
    let text = normalize(label)
        .replace(/^(?:(?:please|add|buy|get|me|i need|i want|order|put|mujhe|bring|also|then|next)\s+)+/,'')
        .replace(/\s+(?:please|chahiye|chahie|chaiye|dena|lao|bhi|चाहिए|देना|लाओ|भी)$/,'')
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
    const labels = input.split(/[,;\n&]+|\s+(?:and|aur|और|plus)\s+/i).map(s=>s.trim()).filter(Boolean)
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
const families = new Set(['milk','rice','bread','egg','paneer','curd','flour','oil','tea','lentil','banana'])
export function matchProduct(request, product) {
    const {words,unit,count} = request
    const last = words.at(-1)
    const sameFamily = families.has(last) && product.words.at(-1)===last
    const exact = words.every(w=>product.words.includes(w)) && (!families.has(last) || sameFamily)
    if (!exact && !sameFamily) return null
    if (words.length===1 && families.has(last) && product.words.at(-1)!==last) return null
    if (unit!=='pack' && product.base && product.base!==unit) return null
    let quantity
    if (unit==='pack') quantity = count
    else if (product.base) quantity = Math.ceil(count/product.size - 1e-10)
    else quantity = unit==='pcs' ? count : Math.max(1, Math.ceil(count/1000 - 1e-10))
    if (!Number.isSafeInteger(quantity) || quantity<1 || quantity>999) return null
    return {quantity, exact, surplus:unit==='pack' || !product.base ? 0 : quantity*product.size-count}
}
