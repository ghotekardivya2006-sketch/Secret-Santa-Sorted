import { WISHLIST_STORAGE_KEY } from './wishlistStorage.js'

export const GIFT_CATEGORIES = [
  'Electronics',
  'Books',
  'Fashion',
  'Beauty and Skincare',
  'Home Decor',
  'Accessories',
  'Toys and Games',
  'Personalized Gifts',
  'Stationery',
  'Fitness and Sports',
  'Kitchen Accessories',
  'Handmade Gifts',
]

const giftSeeds = [
  ['Wireless Earbuds', 'Electronics', 2499, 'Tech Lover', 'Birthday'],
  ['Portable Bluetooth Speaker', 'Electronics', 1799, 'Friend', 'Birthday'],
  ['Smart Fitness Band', 'Electronics', 3299, 'Fitness Enthusiast', 'Christmas'],
  ['Digital Photo Frame', 'Electronics', 3999, 'Family', 'Anniversary'],
  ['Compact Phone Projector', 'Electronics', 2799, 'Teen', 'Birthday'],

  ['A Cozy Winter Novel', 'Books', 499, 'Reader', 'Christmas'],
  ['Classic Short Stories Collection', 'Books', 699, 'Reader', 'Birthday'],
  ['Motivational Journal Book', 'Books', 599, 'Student', 'Graduation'],
  ['Cookbook for Beginners', 'Books', 899, 'Home Cook', 'Housewarming'],
  ['Travel Adventure Book', 'Books', 749, 'Traveler', 'Birthday'],

  ['Soft Winter Scarf', 'Fashion', 899, 'Friend', 'Christmas'],
  ['Classic Woolen Beanie', 'Fashion', 699, 'Teen', 'Winter'],
  ['Elegant Cotton Kurta', 'Fashion', 1499, 'Family', 'Festival'],
  ['Casual Denim Jacket', 'Fashion', 2299, 'Teen', 'Birthday'],
  ['Festive Silk Stole', 'Fashion', 1199, 'Parent', 'Festival'],

  ['Self-Care Mini Set', 'Beauty and Skincare', 1299, 'Friend', 'Birthday'],
  ['Hydrating Face Serum', 'Beauty and Skincare', 899, 'Partner', 'Anniversary'],
  ['Natural Bath Salt Set', 'Beauty and Skincare', 749, 'Parent', 'Self-care'],
  ['Rose Lip Care Kit', 'Beauty and Skincare', 599, 'Teen', 'Birthday'],
  ['Luxury Scented Candle', 'Beauty and Skincare', 1099, 'Host', 'Housewarming'],

  ['Warm Table Lamp', 'Home Decor', 1799, 'Homeowner', 'Housewarming'],
  ['Decorative Cushion Covers', 'Home Decor', 799, 'Friend', 'Housewarming'],
  ['Mini Indoor Plant Pot', 'Home Decor', 649, 'Coworker', 'Office'],
  ['Festive Wall Hanging', 'Home Decor', 999, 'Family', 'Christmas'],
  ['Wooden Serving Tray', 'Home Decor', 1299, 'Host', 'Dinner'],

  ['Classic Leather Wallet', 'Accessories', 1499, 'Partner', 'Birthday'],
  ['Minimalist Watch', 'Accessories', 1999, 'Coworker', 'Promotion'],
  ['Sunglasses with Case', 'Accessories', 1199, 'Friend', 'Vacation'],
  ['Simple Silver Bracelet', 'Accessories', 899, 'Partner', 'Anniversary'],
  ['Everyday Tote Bag', 'Accessories', 799, 'Student', 'Birthday'],

  ['Family Board Game', 'Toys and Games', 999, 'Family', 'Game Night'],
  ['Creative Building Blocks', 'Toys and Games', 1299, 'Kid', 'Birthday'],
  ['Colorful Puzzle Set', 'Toys and Games', 699, 'Kid', 'Christmas'],
  ['Card Game for Friends', 'Toys and Games', 499, 'Friend', 'Party'],
  ['Remote-Control Car', 'Toys and Games', 1599, 'Kid', 'Birthday'],

  ['Personalized Photo Mug', 'Personalized Gifts', 699, 'Partner', 'Anniversary'],
  ['Custom Name Cushion', 'Personalized Gifts', 899, 'Friend', 'Birthday'],
  ['Engraved Wooden Keychain', 'Personalized Gifts', 399, 'Coworker', 'Farewell'],
  ['Personalized Photo Calendar', 'Personalized Gifts', 799, 'Family', 'Christmas'],
  ['Custom Message Bottle', 'Personalized Gifts', 599, 'Partner', 'Romantic'],

  ['Premium Ballpoint Pen Set', 'Stationery', 699, 'Coworker', 'Promotion'],
  ['Hardcover Planner', 'Stationery', 799, 'Student', 'New Year'],
  ['Desk Organizer Set', 'Stationery', 999, 'Coworker', 'Office'],
  ['Color Pencil Collection', 'Stationery', 499, 'Kid', 'Birthday'],
  ['Elegant Greeting Card Set', 'Stationery', 349, 'Friend', 'Christmas'],

  ['Yoga Mat with Strap', 'Fitness and Sports', 1299, 'Fitness Enthusiast', 'Birthday'],
  ['Insulated Sports Bottle', 'Fitness and Sports', 599, 'Student', 'Sports'],
  ['Resistance Band Kit', 'Fitness and Sports', 899, 'Fitness Enthusiast', 'New Year'],
  ['Compact Dumbbell Set', 'Fitness and Sports', 2499, 'Fitness Enthusiast', 'Birthday'],
  ['Running Armband', 'Fitness and Sports', 449, 'Runner', 'Fitness'],

  ['Compact Electric Kettle', 'Kitchen Accessories', 1499, 'Homeowner', 'Housewarming'],
  ['Ceramic Coffee Mug Set', 'Kitchen Accessories', 799, 'Friend', 'Birthday'],
  ['Wooden Spice Box', 'Kitchen Accessories', 1199, 'Parent', 'Festival'],
  ['Reusable Food Storage Jars', 'Kitchen Accessories', 899, 'Home Cook', 'Housewarming'],
  ['Handy Kitchen Tool Set', 'Kitchen Accessories', 1299, 'Host', 'Housewarming'],

  ['Handmade Macrame Plant Hanger', 'Handmade Gifts', 699, 'Homeowner', 'Housewarming'],
  ['Hand-Painted Ceramic Bowl', 'Handmade Gifts', 999, 'Friend', 'Birthday'],
  ['Crochet Coaster Set', 'Handmade Gifts', 549, 'Host', 'Dinner'],
  ['Handmade Scented Soap', 'Handmade Gifts', 449, 'Parent', 'Self-care'],
  ['Beaded Friendship Bracelet', 'Handmade Gifts', 399, 'Friend', 'Friendship'],
]

const descriptions = {
  Electronics: 'A useful everyday tech gift with a clean, practical design.',
  Books: 'A thoughtful read or journal for quiet moments and fresh ideas.',
  Fashion: 'A comfortable style gift suited to everyday celebrations.',
  'Beauty and Skincare': 'A relaxing gift for a thoughtful self-care routine.',
  'Home Decor': 'A cozy decorative item that adds warmth to a living space.',
  Accessories: 'A practical accessory for work, travel, or everyday style.',
  'Toys and Games': 'A playful gift made for fun, family time, and friendly competition.',
  'Personalized Gifts': 'A personal gift idea that can carry a name, photo, or message.',
  Stationery: 'A useful stationery gift for study, work, or creative planning.',
  'Fitness and Sports': 'A practical gift for movement, workouts, and active routines.',
  'Kitchen Accessories': 'A useful kitchen item for cooking, hosting, or daily routines.',
  'Handmade Gifts': 'A personal handmade-style gift with a thoughtful, human touch.',
}

export const SAMPLE_GIFTS = giftSeeds.map(([name, category, price, recipient, occasion], index) => ({
  id: `sample-gift-${index + 1}`,
  name,
  category,
  price,
  recipient,
  occasion,
  description: descriptions[category],
  details: `${name} is a clearly labelled sample gift idea for ${recipient.toLowerCase()}s, suitable for ${occasion.toLowerCase()} occasions.`,
  imageUrl: `https://picsum.photos/seed/secret-santa-${index + 1}/700/500`,
}))

export const SELECTED_GIFTS_STORAGE_KEY = 'secret-santa-sorted:selected-gifts:v1'

export function filterSampleGifts({
  search = '',
  category = 'All',
  minPrice = '',
  maxPrice = '',
  recipient = 'All',
  sortBy = 'featured',
} = {}) {
  const normalizedSearch = search.trim().toLowerCase()
  const minimum = minPrice === '' ? 0 : Number(minPrice)
  const maximum = maxPrice === '' ? Number.POSITIVE_INFINITY : Number(maxPrice)

  if (
    !Number.isFinite(minimum)
    || (maxPrice !== '' && !Number.isFinite(maximum))
    || minimum < 0
    || maximum < minimum
  ) {
    throw new Error('Enter a valid minimum and maximum price.')
  }

  const gifts = SAMPLE_GIFTS.filter((gift) => (
    (!normalizedSearch || gift.name.toLowerCase().includes(normalizedSearch))
    && (category === 'All' || gift.category === category)
    && (recipient === 'All' || gift.recipient === recipient)
    && gift.price >= minimum
    && gift.price <= maximum
  ))

  if (sortBy === 'price-low') {
    return [...gifts].sort((first, second) => first.price - second.price)
  }
  if (sortBy === 'price-high') {
    return [...gifts].sort((first, second) => second.price - first.price)
  }
  return gifts
}

export function readSelectedGifts(storage = window.localStorage) {
  try {
    const parsed = JSON.parse(storage.getItem(SELECTED_GIFTS_STORAGE_KEY) || '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function persistSelectedGifts(gifts, storage = window.localStorage) {
  storage.setItem(SELECTED_GIFTS_STORAGE_KEY, JSON.stringify(gifts))
}

export function addSelectedGift(gift, storage = window.localStorage) {
  const selections = readSelectedGifts(storage)
  if (selections.some((selection) => selection.gift?.id === gift.id)) {
    return { selections, added: false }
  }

  const selection = {
    gift,
    association: '',
    selectedAt: new Date().toISOString(),
  }
  const next = [...selections, selection]
  persistSelectedGifts(next, storage)
  return { selections: next, added: true, selection }
}

export function removeSelectedGift(giftId, storage = window.localStorage) {
  const next = readSelectedGifts(storage).filter(
    (selection) => selection.gift?.id !== giftId,
  )
  persistSelectedGifts(next, storage)
  return next
}

export function clearSelectedGifts(storage = window.localStorage) {
  persistSelectedGifts([], storage)
  return []
}

export function getSelectedGiftsTotal(selections) {
  return selections.reduce(
    (total, selection) => total + Number(selection.gift?.price || 0),
    0,
  )
}

export function addSampleGiftToWishlist(gift, storage = window.localStorage) {
  const raw = storage.getItem(WISHLIST_STORAGE_KEY)
  let gifts = []
  try {
    const parsed = raw ? JSON.parse(raw) : []
    if (Array.isArray(parsed)) gifts = parsed
  } catch {
    gifts = []
  }

  const id = `gift-finder-${gift.id}`
  if (gifts.some((item) => item.id === id)) {
    return { added: false, gifts }
  }

  const next = [{
    id,
    name: gift.name,
    description: gift.description,
    category: gift.category,
    price: gift.price,
    imageUrl: gift.imageUrl,
    productUrl: '',
    favorite: false,
    tone: 'gold',
  }, ...gifts]
  storage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next))
  return { added: true, gifts: next }
}
