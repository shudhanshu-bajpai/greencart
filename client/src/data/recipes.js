export const RECIPES = [
  {
    id: 'palak-paneer',
    title: 'Restaurant-Style Palak Paneer',
    tagline: 'Creamy iron-rich spinach gravy with soft malai paneer cubes',
    time: '25 min',
    difficulty: 'Easy',
    calories: '340 kcal',
    protein: '18g protein',
    tags: ['High Protein', 'Dinner', 'Vegetarian'],
    accent: 'from-emerald-600 to-teal-700',
    defaultServings: 2,
    ingredients: [
      { productName: 'Fresh Baby Spinach', fallback: 'Spinach', qtyPer2: 1, label: '500 g Palak' },
      { productName: 'Amul Fresh Paneer', fallback: 'Paneer', qtyPer2: 1, label: '200 g Paneer' },
      { productName: 'Desi Tomatoes', fallback: 'Tomato', qtyPer2: 1, label: '2 Tomatoes' },
      { productName: 'Red Onions', fallback: 'Onion', qtyPer2: 1, label: '2 Onions' },
      { productName: 'Ginger', qtyPer2: 1, label: '1 inch Ginger' },
      { productName: 'Garlic', qtyPer2: 1, label: '4 cloves Garlic' },
      { productName: 'Desi Cow Ghee', qtyPer2: 1, label: '2 tbsp Ghee', pantryStaple: true },
    ],
    steps: [
      'Blanch spinach for 2 mins, cool in ice water, and blend into a bright green puree.',
      'Sauté onions, ginger, garlic, and tomatoes in Desi Cow Ghee until soft.',
      'Fold in the spinach puree, simmer 5 mins, and gently stir in paneer cubes.',
    ],
  },
  {
    id: 'dal-tadka-rice',
    title: 'Homestyle Dal Tadka & Basmati Rice',
    tagline: 'Comforting unpolished toor dal tempered with ghee, garlic & chilli',
    time: '30 min',
    difficulty: 'Easy',
    calories: '420 kcal',
    protein: '16g protein',
    tags: ['Dinner', 'Vegetarian', 'High Protein'],
    accent: 'from-amber-600 to-orange-600',
    defaultServings: 2,
    ingredients: [
      { productName: 'Toor Dal (Arhar Lentils)', qtyPer2: 1, label: '1 cup Toor Dal' },
      { productName: 'Basmati Rice', qtyPer2: 1, label: '1 cup Basmati Rice' },
      { productName: 'Desi Tomatoes', fallback: 'Tomato', qtyPer2: 1, label: '2 Tomatoes' },
      { productName: 'Red Onions', fallback: 'Onion', qtyPer2: 1, label: '1 Onion' },
      { productName: 'Green Chilli (Hari Mirch)', qtyPer2: 1, label: '2 Green Chillies' },
      { productName: 'Fresh Coriander (Dhaniya)', qtyPer2: 1, label: 'Fresh Coriander' },
      { productName: 'Desi Cow Ghee', qtyPer2: 1, label: '2 tbsp Ghee', pantryStaple: true },
      { productName: 'Iodized Salt (Namak)', qtyPer2: 1, label: 'Salt to taste', pantryStaple: true },
    ],
    steps: [
      'Pressure cook rinsed toor dal with turmeric and salt for 3 whistles.',
      'Prepare a sizzling ghee tadka with garlic, green chillies, onion, and tomato.',
      'Pour tadka over dal, garnish with fresh dhaniya, and serve over fluffy basmati rice.',
    ],
  },
  {
    id: 'protein-omelette-toast',
    title: 'High-Protein Masala Omelette & Toast',
    tagline: 'Fluffy 3-egg veggie omelette with crisp toasted brown bread',
    time: '12 min',
    difficulty: 'Easy',
    calories: '380 kcal',
    protein: '24g protein',
    tags: ['Breakfast', 'Quick', 'High Protein'],
    accent: 'from-yellow-600 to-amber-600',
    defaultServings: 2,
    ingredients: [
      { productName: 'Farm Fresh Eggs', fallback: 'Egg', qtyPer2: 1, label: '6 Eggs' },
      { productName: 'Brown Bread', qtyPer2: 1, label: '4 slices Brown Bread' },
      { productName: 'Red Onions', fallback: 'Onion', qtyPer2: 1, label: '1 small Onion' },
      { productName: 'Desi Tomatoes', fallback: 'Tomato', qtyPer2: 1, label: '1 Tomato' },
      { productName: 'Green Chilli (Hari Mirch)', qtyPer2: 1, label: '1 Green Chilli' },
      { productName: 'Amul Butter', qtyPer2: 1, label: '1 tbsp Butter', pantryStaple: true },
    ],
    steps: [
      'Whisk eggs with finely chopped onion, tomato, green chilli, and a pinch of salt.',
      'Cook on a buttered pan until fluffy and golden on both sides.',
      'Serve hot alongside crisp buttered brown bread toast.',
    ],
  },
  {
    id: 'aloo-gobhi-roti',
    title: 'Dhaba-Style Aloo Gobhi & Soft Rotis',
    tagline: 'Golden roasted cauliflower and potatoes with fresh atta rotis',
    time: '25 min',
    difficulty: 'Easy',
    calories: '390 kcal',
    protein: '11g protein',
    tags: ['Dinner', 'Vegetarian'],
    accent: 'from-lime-700 to-emerald-700',
    defaultServings: 2,
    ingredients: [
      { productName: 'Fresh Cauliflower', qtyPer2: 1, label: '1 Cauliflower head' },
      { productName: 'Organic Potatoes', fallback: 'Potato', qtyPer2: 1, label: '500 g Potatoes' },
      { productName: 'Desi Tomatoes', fallback: 'Tomato', qtyPer2: 1, label: '2 Tomatoes' },
      { productName: 'Ginger', qtyPer2: 1, label: 'Ginger juliennes' },
      { productName: 'Fresh Coriander (Dhaniya)', qtyPer2: 1, label: 'Coriander garnish' },
      { productName: 'Chakki Fresh Wheat Flour (Atta)', qtyPer2: 1, label: 'Wheat Flour for rotis' },
      { productName: 'Sunflower Cooking Oil', qtyPer2: 1, label: '2 tbsp Oil', pantryStaple: true },
    ],
    steps: [
      'Sauté cauliflower florets and diced potatoes in oil until lightly golden.',
      'Add ginger, tomatoes, and spices; cover and steam until tender.',
      'Garnish with fresh dhaniya and serve with warm whole wheat rotis.',
    ],
  },
  {
    id: 'quinoa-power-bowl',
    title: 'Fresh Quinoa & Veggie Power Bowl',
    tagline: 'Protein-packed quinoa tossed with broccoli, corn, cucumber & lemon',
    time: '18 min',
    difficulty: 'Easy',
    calories: '320 kcal',
    protein: '15g protein',
    tags: ['Quick', 'High Protein', 'Vegetarian'],
    accent: 'from-teal-600 to-cyan-700',
    defaultServings: 2,
    ingredients: [
      { productName: 'Organic Quinoa', qtyPer2: 1, label: '1 cup Quinoa' },
      { productName: 'Brocolli', qtyPer2: 1, label: '1 cup Broccoli florets' },
      { productName: 'Corn', qtyPer2: 1, label: 'Sweet Corn' },
      { productName: 'English Cucumber', qtyPer2: 1, label: '1 Cucumber' },
      { productName: 'Fresh Lemons (Nimbu)', qtyPer2: 1, label: 'Fresh Lemon dressing' },
      { productName: 'Amul Fresh Paneer', fallback: 'Paneer', qtyPer2: 1, label: '100 g Grilled Paneer' },
    ],
    steps: [
      'Simmer rinsed quinoa in 2 cups water for 14 minutes until fluffy.',
      'Lightly steam broccoli and corn; cube cucumber and pan-sear paneer.',
      'Toss everything together with fresh lemon juice and a pinch of salt.',
    ],
  },
  {
    id: 'morning-chai-breakfast',
    title: 'Kadak Masala Chai & Fruit Yogurt Bowl',
    tagline: 'Aromatic Assam ginger tea paired with creamy banana yogurt & oats',
    time: '10 min',
    difficulty: 'Easy',
    calories: '290 kcal',
    protein: '12g protein',
    tags: ['Breakfast', 'Quick', 'Vegetarian'],
    accent: 'from-rose-600 to-amber-600',
    defaultServings: 2,
    ingredients: [
      { productName: 'Assam Gold Tea (Chai)', qtyPer2: 1, label: '2 tsp Assam Tea' },
      { productName: 'Amul Full Cream Milk', fallback: 'Milk', qtyPer2: 1, label: '1 cup Milk' },
      { productName: 'Ginger', qtyPer2: 1, label: 'Crushed Ginger' },
      { productName: 'Natural Creamy Yogurt', fallback: 'Curd', qtyPer2: 1, label: '1 bowl Yogurt' },
      { productName: 'Fresh Bananas', qtyPer2: 1, label: '2 Bananas' },
      { productName: 'Quaker Oats', qtyPer2: 1, label: '4 tbsp Oats' },
      { productName: 'Refined White Sugar (Cheeni)', qtyPer2: 1, label: 'Sugar to taste', pantryStaple: true },
    ],
    steps: [
      'Boil crushed ginger and Assam tea leaves in water, then simmer with milk and sugar.',
      'Layer creamy yogurt with sliced fresh bananas and toasted oats.',
      'Strain piping hot kadak chai and enjoy a balanced 10-minute breakfast.',
    ],
  },
]

export function resolveRecipeProduct(ingredient, products) {
  const exact = products.find(
    (p) => p.name.toLowerCase() === ingredient.productName.toLowerCase()
  )
  if (exact) return exact
  if (ingredient.fallback) {
    const fb = products.find(
      (p) => p.name.toLowerCase() === ingredient.fallback.toLowerCase()
    )
    if (fb) return fb
  }
  const keyword = ingredient.productName.toLowerCase().split(' ')[0]
  return products.find((p) => p.name.toLowerCase().includes(keyword)) || null
}

export function getProductFreshnessMeta(product) {
  const cat = (product?.category || '').toLowerCase()
  const name = (product?.name || '').toLowerCase()

  if (cat === 'vegetables') {
    const leafy = name.includes('spinach') || name.includes('coriander') || name.includes('palak')
    return {
      shelfLife: leafy ? 'Fresh for 2–3 days' : 'Fresh for 5–7 days',
      storage: leafy ? 'Store in crisper drawer wrapped in damp towel' : 'Store in a cool, dry place or fridge crisper',
      origin: 'Direct Farm-to-Hub · Harvested < 24h ago',
      badges: ['100% Farm Fresh', 'Pesticide Checked', 'Vegetarian'],
    }
  }
  if (cat === 'fruits') {
    return {
      shelfLife: 'Fresh for 4–6 days',
      storage: 'Keep at room temp until ripe, then refrigerate',
      origin: 'Orchard Picked · Hand-Sorted Quality',
      badges: ['Naturally Ripened', 'Rich in Vitamins', 'Vegetarian'],
    }
  }
  if (cat === 'dairy') {
    const isEgg = name.includes('egg')
    const isGhee = name.includes('ghee')
    return {
      shelfLife: isGhee ? 'Best within 6–9 months' : isEgg ? 'Fresh for 10–14 days' : 'Fresh for 3–5 days',
      storage: isGhee ? 'Store in a cool, dry cabinet away from light' : 'Keep refrigerated at 2–4°C',
      origin: 'Cold-Chain Verified · Hygienically Packed',
      badges: isEgg ? ['High Protein', 'Farm Fresh'] : ['High Protein', 'Cold-Chain Fresh', 'Vegetarian'],
    }
  }
  if (cat === 'bakery') {
    return {
      shelfLife: 'Fresh for 3–4 days',
      storage: 'Seal pack tightly after opening; store cool & dry',
      origin: 'Baked Fresh Daily · Local Bakery Hub',
      badges: ['Freshly Baked', 'Zero Trans Fat', 'Vegetarian'],
    }
  }
  if (cat === 'grains') {
    return {
      shelfLife: 'Pantry fresh: 6–12 months',
      storage: 'Store in an airtight container in a dry pantry',
      origin: 'Quality-Graded Harvest · Sealed Fresh',
      badges: ['Kitchen Essential', 'Unadulterated', 'Vegetarian'],
    }
  }
  return {
    shelfLife: 'Long shelf life · Sealed fresh',
    storage: 'Store in a cool, dry place',
    origin: 'Verified Brand Partner',
    badges: ['Quality Checked', 'Fast Delivery'],
  }
}

export function getSmartCartPairings(cartItems, products) {
  const inCartIds = new Set(Object.keys(cartItems).filter((id) => cartItems[id] > 0))
  if (!inCartIds.size || !products.length) return []

  const inCartNames = [...inCartIds]
    .map((id) => products.find((p) => p._id === id)?.name?.toLowerCase() || '')
    .join(' ')

  const rules = [
    { ifHas: ['spinach', 'palak'], suggest: 'Amul Fresh Paneer', reason: 'Making Palak Paneer?' },
    { ifHas: ['paneer'], suggest: 'Fresh Baby Spinach', reason: 'Pairs great for Palak Paneer' },
    { ifHas: ['potato', 'cauliflower'], suggest: 'Fresh Coriander (Dhaniya)', reason: 'Fresh garnish for sabzi' },
    { ifHas: ['tomato', 'onion'], suggest: 'Ginger', reason: 'Essential masala base' },
    { ifHas: ['milk'], suggest: 'Brown Bread', reason: 'Complete your breakfast' },
    { ifHas: ['bread'], suggest: 'Amul Butter', reason: 'Classic toast pairing' },
    { ifHas: ['egg'], suggest: 'Brown Bread', reason: 'Great for omelette & toast' },
    { ifHas: ['toor dal', 'moong dal'], suggest: 'Basmati Rice', reason: 'Classic Dal-Chawal combo' },
    { ifHas: ['rice'], suggest: 'Desi Cow Ghee', reason: 'Aromatic tadka finish' },
    { ifHas: ['tea', 'chai'], suggest: 'Amul Full Cream Milk', reason: 'For rich kadak chai' },
  ]

  const suggestions = []
  const seen = new Set()

  for (const rule of rules) {
    if (!rule.ifHas.some((kw) => inCartNames.includes(kw))) continue
    const match = products.find(
      (p) =>
        p.inStock &&
        !inCartIds.has(p._id) &&
        !seen.has(p._id) &&
        p.name.toLowerCase() === rule.suggest.toLowerCase()
    )
    if (match) {
      seen.add(match._id)
      suggestions.push({ product: match, reason: rule.reason })
    }
    if (suggestions.length >= 2) break
  }

  return suggestions
}
