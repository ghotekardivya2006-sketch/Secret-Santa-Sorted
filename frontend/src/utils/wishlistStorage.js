export const WISHLIST_STORAGE_KEY = 'secret-santa-sorted:wishlist:v1'
export const WISHLIST_UPDATED_EVENT = 'secret-santa-sorted:wishlist-updated'

export const initialGifts = [
  {
    id: 'gift-scarf',
    name: 'A cozy knit scarf',
    description: 'Soft, warm, and in a forest green or a classic plaid.',
    category: 'Clothing & accessories',
    price: 32,
    imageUrl: '',
    productUrl: '',
    favorite: true,
    tone: 'pine',
  },
  {
    id: 'gift-book',
    name: 'A favorite new book',
    description: 'A beautifully written novel for slow winter evenings.',
    category: 'Books & stationery',
    price: 22,
    imageUrl: '',
    productUrl: '',
    favorite: false,
    tone: 'berry',
  },
  {
    id: 'gift-cocoa',
    name: 'Hot cocoa set',
    description: 'A little cocoa, marshmallows, and a festive mug for sharing.',
    category: 'Food & drink',
    price: 18.5,
    imageUrl: '',
    productUrl: '',
    favorite: true,
    tone: 'gold',
  },
]

const wishlistTones = new Set(['pine', 'berry', 'gold'])

export function normalizeStoredGift(gift) {
  if (
    !gift ||
    typeof gift.id !== 'string' ||
    !gift.id.trim() ||
    typeof gift.name !== 'string' ||
    !gift.name.trim()
  ) {
    return null
  }

  const price = Number(gift.price)
  if (!Number.isFinite(price) || price <= 0) return null

  return {
    id: gift.id.trim(),
    name: gift.name.trim(),
    description: typeof gift.description === 'string' ? gift.description : '',
    category: typeof gift.category === 'string' && gift.category.trim()
      ? gift.category
      : 'Other',
    price,
    imageUrl: typeof gift.imageUrl === 'string' ? gift.imageUrl : '',
    productUrl: typeof gift.productUrl === 'string' ? gift.productUrl : '',
    favorite: gift.favorite === true,
    tone: wishlistTones.has(gift.tone) ? gift.tone : 'pine',
  }
}

export function readSavedWishlist(storage = window.localStorage) {
  try {
    const savedValue = storage.getItem(WISHLIST_STORAGE_KEY)
    if (savedValue === null) return { gifts: initialGifts, message: '' }

    const parsedValue = JSON.parse(savedValue)
    if (!Array.isArray(parsedValue)) {
      return {
        gifts: initialGifts,
        message: 'Saved wishlist data could not be read. Sample gifts are shown; the saved value has not been replaced.',
      }
    }

    const ids = new Set()
    const gifts = parsedValue
      .map(normalizeStoredGift)
      .filter((gift) => {
        if (!gift || ids.has(gift.id)) return false
        ids.add(gift.id)
        return true
      })

    return {
      gifts,
      message: gifts.length === parsedValue.length
        ? ''
        : 'Some saved wishlist entries were invalid and were skipped. The saved value has not been replaced.',
    }
  } catch {
    return {
      gifts: initialGifts,
      message: 'Browser storage could not be read. Sample gifts are shown; changes may not persist.',
    }
  }
}

export function persistWishlist(gifts, storage = window.localStorage) {
  storage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(gifts))
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(WISHLIST_UPDATED_EVENT))
  }
}
