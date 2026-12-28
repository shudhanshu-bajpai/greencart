import 'dotenv/config'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { v2 as cloudinary } from 'cloudinary'
import connectDB from '../configs/db.js'
import connectCloudinary from '../configs/cloudinary.js'
import Product from '../models/Product.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const assetsDir = path.resolve(__dirname, '../../client/src/assets')

const NEW_PRODUCTS = [
  // --- MORE VEGGIES ---
  {
    name: 'Organic Potatoes',
    category: 'Vegetables',
    brand: 'FarmFresh',
    packSize: 1,
    unit: 'kg',
    price: 42,
    offerPrice: 35,
    stock: 60,
    asset: 'potato_image_1.png',
    description: ['Farm-fresh organic potatoes', 'Ideal for curries, fries, and parathas', 'Washed and hand-sorted'],
  },
  {
    name: 'Desi Tomatoes',
    category: 'Vegetables',
    brand: 'FarmFresh',
    packSize: 500,
    unit: 'g',
    price: 36,
    offerPrice: 28,
    stock: 55,
    asset: 'tomato_image_2.png',
    description: ['Juicy vine-ripened desi tomatoes', 'Rich tangy flavor for Indian gravies', 'Harvested fresh daily'],
  },
  {
    name: 'Fresh Baby Spinach',
    category: 'Vegetables',
    brand: 'GreenLeaf',
    packSize: 500,
    unit: 'g',
    price: 35,
    offerPrice: 28,
    stock: 40,
    asset: 'spinach_image_1.png',
    description: ['Tender, triple-washed palak leaves', 'Rich in iron and vitamins', 'Ready for palak paneer or smoothies'],
  },
  {
    name: 'Red Onions',
    category: 'Vegetables',
    brand: 'FarmFresh',
    packSize: 1,
    unit: 'kg',
    price: 48,
    offerPrice: 40,
    stock: 70,
    asset: 'onion_image_1.png',
    description: ['Crisp, pungent Nashik red onions', 'Essential base for everyday cooking', 'Long shelf life'],
  },
  {
    name: 'Fresh Cauliflower',
    category: 'Vegetables',
    brand: 'FarmFresh',
    packSize: 1,
    unit: 'pcs',
    price: 45,
    offerPrice: 36,
    stock: 35,
    asset: 'cauliflower_image.jpg',
    description: ['Tight, snowy-white phool gobhi head', 'Great for aloo gobhi and parathas', 'Pesticide-checked farm produce'],
  },
  {
    name: 'Fresh Lady Finger (Bhindi)',
    category: 'Vegetables',
    brand: 'FarmFresh',
    packSize: 500,
    unit: 'g',
    price: 44,
    offerPrice: 35,
    stock: 40,
    asset: 'bhindi_image.jpg',
    description: ['Tender, crisp green bhindi pods', 'Handpicked young pods for quick stir-fry', 'Rich in dietary fiber'],
  },
  {
    name: 'Fresh Coriander (Dhaniya)',
    category: 'Vegetables',
    brand: 'GreenLeaf',
    packSize: 100,
    unit: 'g',
    price: 18,
    offerPrice: 14,
    stock: 50,
    asset: 'coriander_image.jpg',
    description: ['Aromatic fresh green coriander bunch', 'Perfect for chutneys and garnishing', 'Picked fresh every morning'],
  },
  {
    name: 'Fresh Lemons (Nimbu)',
    category: 'Vegetables',
    brand: 'FarmFresh',
    packSize: 250,
    unit: 'g',
    price: 35,
    offerPrice: 28,
    stock: 50,
    asset: 'lemon_image.jpg',
    description: ['Juicy thin-skinned yellow lemons', 'High in Vitamin C', 'Great for nimbu pani, salads, and dal'],
  },
  {
    name: 'Green Chilli (Hari Mirch)',
    category: 'Vegetables',
    brand: 'FarmFresh',
    packSize: 100,
    unit: 'g',
    price: 18,
    offerPrice: 14,
    stock: 60,
    asset: 'green_chilli_image.jpg',
    description: ['Crisp, spicy fresh green chillies', 'Adds authentic heat to tadka and chutneys', 'Locally sourced'],
  },

  // --- MORE DAIRY PRODUCTS ---
  {
    name: 'Amul Full Cream Milk',
    category: 'Dairy',
    brand: 'Amul',
    packSize: 1,
    unit: 'L',
    price: 68,
    offerPrice: 64,
    stock: 50,
    asset: 'amul_milk_image.png',
    description: ['Rich, creamy full-cream milk', 'Ideal for tea, coffee, kheer, and homemade dahi', 'Pasteurized and hygienically packed'],
  },
  {
    name: 'Amul Fresh Paneer',
    category: 'Dairy',
    brand: 'Amul',
    packSize: 200,
    unit: 'g',
    price: 95,
    offerPrice: 86,
    stock: 45,
    asset: 'paneer_image.png',
    description: ['Soft, fresh malai paneer cubes', 'High-protein vegetarian staple', 'Stays soft in curries and tikka'],
  },
  {
    name: 'Organic Malai Paneer',
    category: 'Dairy',
    brand: 'GreenDairy',
    packSize: 200,
    unit: 'g',
    price: 105,
    offerPrice: 92,
    stock: 30,
    asset: 'paneer_image_2.png',
    description: ['Rich artisanal malai paneer', 'Made from A2 cow milk', 'No preservatives added'],
  },
  {
    name: 'Cheddar Cheese Block',
    category: 'Dairy',
    brand: 'Amul',
    packSize: 200,
    unit: 'g',
    price: 135,
    offerPrice: 120,
    stock: 35,
    asset: 'cheese_image.png',
    description: ['Smooth, creamy processed cheddar block', 'Great for grating over pasta, pizza, and sandwiches', 'Rich in calcium'],
  },
  {
    name: 'Farm Fresh Eggs',
    category: 'Dairy',
    brand: 'FarmFresh',
    packSize: 12,
    unit: 'pcs',
    price: 105,
    offerPrice: 92,
    stock: 40,
    asset: 'eggs_image.png',
    description: ['Pack of 12 protein-rich white eggs', 'Hygienically cleaned and crack-checked', 'Great for omelettes and baking'],
  },
  {
    name: 'Natural Creamy Yogurt',
    category: 'Dairy',
    brand: 'GreenDairy',
    packSize: 400,
    unit: 'g',
    price: 60,
    offerPrice: 52,
    stock: 40,
    asset: 'yogurt_image_1.png',
    description: ['Thick, probiotic-rich natural dahi', 'Smooth texture with mild tang', 'Great for raita, lassi, and smoothies'],
  },
  {
    name: 'Desi Cow Ghee',
    category: 'Dairy',
    brand: 'Amul',
    packSize: 500,
    unit: 'ml',
    price: 345,
    offerPrice: 315,
    stock: 30,
    asset: 'desi_ghee_image.jpg',
    description: ['Pure aromatic desi cow ghee', 'Traditional granular texture', 'Ideal for dal tadka, rotis, and sweets'],
  },

  // --- BAKERY & BREADS ---
  {
    name: 'Brown Bread',
    category: 'Bakery',
    brand: 'Harvest',
    packSize: 400,
    unit: 'g',
    price: 50,
    offerPrice: 44,
    stock: 40,
    asset: 'brown_bread_image.png',
    description: ['Soft, high-fiber brown bread loaf', 'Baked fresh daily with zero trans fat', 'Great for toast and sandwiches'],
  },
  {
    name: 'Whole Wheat Bread',
    category: 'Bakery',
    brand: 'Harvest',
    packSize: 400,
    unit: 'g',
    price: 55,
    offerPrice: 48,
    stock: 35,
    asset: 'whole_wheat_bread_image.png',
    description: ['100% whole wheat atta bread', 'Nutritious and soft slices', 'No maida, no artificial colors'],
  },
  {
    name: 'Butter Croissant',
    category: 'Bakery',
    brand: 'ArtisanBake',
    packSize: 100,
    unit: 'g',
    price: 65,
    offerPrice: 55,
    stock: 25,
    asset: 'butter_croissant_image.png',
    description: ['Flaky, golden French-style butter croissant', 'Pairs wonderfully with morning coffee', 'Freshly baked'],
  },
  {
    name: 'Vanilla Muffins',
    category: 'Bakery',
    brand: 'ArtisanBake',
    packSize: 6,
    unit: 'pcs',
    price: 120,
    offerPrice: 99,
    stock: 25,
    asset: 'vanilla_muffins_image.png',
    description: ['Soft and fluffy vanilla cupcakes (6 pack)', 'Made with real vanilla extract', 'Perfect tea-time snack'],
  },

  // --- KITCHEN NEEDS & GRAINS ---
  {
    name: 'Basmati Rice',
    category: 'Grains',
    brand: 'IndiaGate',
    packSize: 1,
    unit: 'kg',
    price: 165,
    offerPrice: 145,
    stock: 50,
    asset: 'basmati_rice_image.png',
    description: ['Extra-long aged aromatic basmati rice', 'Non-sticky fluffy grains', 'Ideal for biryani and pulao'],
  },
  {
    name: 'Brown Rice',
    category: 'Grains',
    brand: 'OrganicHarvest',
    packSize: 1,
    unit: 'kg',
    price: 150,
    offerPrice: 128,
    stock: 40,
    asset: 'brown_rice_image.png',
    description: ['Whole grain fiber-rich brown rice', 'Low glycemic index staple', 'Nutty flavor and wholesome texture'],
  },
  {
    name: 'Chakki Fresh Wheat Flour (Atta)',
    category: 'Grains',
    brand: 'Aashirvaad',
    packSize: 5,
    unit: 'kg',
    price: 265,
    offerPrice: 239,
    stock: 45,
    asset: 'wheat_flour_image.png',
    description: ['100% MP Sharbati whole wheat atta', 'Makes soft rotis that stay fresh longer', 'Stone-ground for natural nutrition'],
  },
  {
    name: 'Toor Dal (Arhar Lentils)',
    category: 'Grains',
    brand: 'Tata Sampann',
    packSize: 1,
    unit: 'kg',
    price: 185,
    offerPrice: 162,
    stock: 50,
    asset: 'toor_dal_image.jpg',
    description: ['Unpolished protein-rich toor dal', 'Cooks fast into creamy tadka dal', 'No artificial polishing'],
  },
  {
    name: 'Yellow Moong Dal',
    category: 'Grains',
    brand: 'Tata Sampann',
    packSize: 1,
    unit: 'kg',
    price: 165,
    offerPrice: 144,
    stock: 45,
    asset: 'moong_dal_image.jpg',
    description: ['Light, easy-to-digest split yellow moong dal', 'Perfect for khichdi, chilla, and dal fry', 'Naturally rich in protein'],
  },
  {
    name: 'Refined White Sugar (Cheeni)',
    category: 'Grains',
    brand: 'Madhur',
    packSize: 1,
    unit: 'kg',
    price: 58,
    offerPrice: 50,
    stock: 60,
    asset: 'sugar_image.jpg',
    description: ['Pure, sulphur-free sparkling white sugar', 'Dissolves quickly in tea, coffee, and desserts', 'Hygienically packed'],
  },
  {
    name: 'Iodized Salt (Namak)',
    category: 'Grains',
    brand: 'Tata Salt',
    packSize: 1,
    unit: 'kg',
    price: 28,
    offerPrice: 25,
    stock: 80,
    asset: 'salt_image.jpg',
    description: ['Vacuum-evaporated pure iodized salt', 'Free-flowing fine crystals', 'Essential everyday kitchen staple'],
  },
  {
    name: 'Sunflower Cooking Oil',
    category: 'Grains',
    brand: 'Fortune',
    packSize: 1,
    unit: 'L',
    price: 165,
    offerPrice: 145,
    stock: 50,
    asset: 'sunflower_oil_image.jpg',
    description: ['Light, heart-friendly refined sunflower oil', 'Fortified with Vitamins A & D', 'Ideal for frying and everyday sabzi'],
  },
  {
    name: 'Assam Gold Tea (Chai)',
    category: 'Grains',
    brand: 'Tata Tea',
    packSize: 500,
    unit: 'g',
    price: 260,
    offerPrice: 235,
    stock: 40,
    asset: 'assam_tea_image.jpg',
    description: ['Strong CTC Assam tea with rich aroma', 'Perfect for kadak masala chai', 'Sealed for lasting freshness'],
  },
  {
    name: 'Organic Quinoa',
    category: 'Grains',
    brand: 'OrganicHarvest',
    packSize: 500,
    unit: 'g',
    price: 220,
    offerPrice: 189,
    stock: 30,
    asset: 'quinoa_image.png',
    description: ['Gluten-free high-protein white quinoa', 'Quick-cooking superfood for salads and bowls', 'Pre-washed'],
  },
  {
    name: 'Pearl Barley',
    category: 'Grains',
    brand: 'OrganicHarvest',
    packSize: 1,
    unit: 'kg',
    price: 130,
    offerPrice: 110,
    stock: 30,
    asset: 'barley_image.png',
    description: ['Wholesome fiber-rich barley grains', 'Great for soups, khichdi, and barley water', 'Naturally nutritious'],
  },

  // --- FRUITS & DRINKS ESSENTIALS ---
  {
    name: 'Fresh Bananas',
    category: 'Fruits',
    brand: 'FarmFresh',
    packSize: 1,
    unit: 'kg',
    price: 65,
    offerPrice: 54,
    stock: 50,
    asset: 'banana_image_1.png',
    description: ['Sweet, naturally ripened Robusta bananas', 'Great source of potassium and instant energy', 'Hand-selected bunch'],
  },
  {
    name: 'Coca-Cola',
    category: 'Drinks',
    brand: 'Coca-Cola',
    packSize: 750,
    unit: 'ml',
    price: 45,
    offerPrice: 40,
    stock: 60,
    asset: 'coca_cola_image.png',
    description: ['Classic refreshing sparkling cola', 'Best served chilled', '750 ml PET bottle'],
  },
  {
    name: 'Sprite',
    category: 'Drinks',
    brand: 'Sprite',
    packSize: 750,
    unit: 'ml',
    price: 45,
    offerPrice: 40,
    stock: 60,
    asset: 'sprite_image_1.png',
    description: ['Crisp lemon-lime sparkling drink', 'Zero caffeine, instant refreshment', '750 ml PET bottle'],
  },
]

async function run() {
  await connectDB()
  await connectCloudinary()

  const updateImages = process.argv.includes('--update-images')
  const uploadedCache = new Map()
  let inserted = 0
  let updated = 0
  let skipped = 0

  for (const item of NEW_PRODUCTS) {
    const exists = await Product.findOne({ name: item.name })
    if (exists && !updateImages) {
      skipped++
      continue
    }
    if (exists && updateImages && !item.asset.endsWith('.jpg')) {
      skipped++
      continue
    }

    let imageUrl = uploadedCache.get(item.asset)
    if (!imageUrl) {
      const filePath = path.join(assetsDir, item.asset)
      const res = await cloudinary.uploader.upload(filePath, {
        resource_type: 'image',
        folder: 'greencart',
      })
      imageUrl = res.secure_url
      uploadedCache.set(item.asset, imageUrl)
    }

    if (exists) {
      await Product.updateOne({ _id: exists._id }, { $set: { image: [imageUrl] } })
      updated++
    } else {
      const { asset: _unused, ...doc } = item
      await Product.create({ ...doc, image: [imageUrl], inStock: true })
      inserted++
    }
  }

  const total = await Product.countDocuments()
  console.log(`Seed complete: inserted=${inserted}, updated=${updated}, skipped=${skipped}, total_products=${total}`)
  process.exit(0)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
