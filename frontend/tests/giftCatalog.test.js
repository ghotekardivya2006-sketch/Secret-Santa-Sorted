import assert from 'node:assert/strict'
import test from 'node:test'
import {
  addSelectedGift,
  addSampleGiftToWishlist,
  clearSelectedGifts,
  filterSampleGifts,
  GIFT_CATEGORIES,
  getSelectedGiftsTotal,
  persistSelectedGifts,
  readSelectedGifts,
  removeSelectedGift,
  SAMPLE_GIFTS,
} from '../src/utils/giftCatalog.js'
import { readSavedWishlist } from '../src/utils/wishlistStorage.js'

test('Gift Finder filters sample gifts by name, category, and price range', () => {
  const byName = filterSampleGifts({ search: 'earbuds' })
  assert.equal(byName.length, 1)
  assert.equal(byName[0].name, 'Wireless Earbuds')

  const byCategory = filterSampleGifts({ category: 'Books' })
  assert.equal(byCategory.length, 5)
  assert.ok(byCategory.every((gift) => gift.category === 'Books'))

  const byPrice = filterSampleGifts({ minPrice: '500', maxPrice: '1000' })
  assert.ok(byPrice.every((gift) => gift.price >= 500 && gift.price <= 1000))
})

test('Gift Finder catalogue contains at least 60 gifts across every required category', () => {
  assert.ok(SAMPLE_GIFTS.length >= 60)
  assert.deepEqual(
    GIFT_CATEGORIES,
    [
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
    ],
  )
  GIFT_CATEGORIES.forEach((category) => {
    assert.ok(SAMPLE_GIFTS.some((gift) => gift.category === category))
  })
  SAMPLE_GIFTS.forEach((gift, index) => {
    assert.ok(gift.name)
    assert.ok(gift.imageUrl)
    assert.match(gift.imageUrl, /^https:\/\/loremflickr\.com\/700\/500\//)
    assert.doesNotMatch(gift.imageUrl, /picsum/i)
    const imageUrl = new URL(gift.imageUrl)
    const imageTags = imageUrl.pathname.split('/').pop().split(',')
    gift.name.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).forEach((tag) => {
      assert.ok(imageTags.includes(tag))
    })
    assert.equal(imageUrl.searchParams.get('lock'), String(index + 1))
    assert.ok(gift.price > 0)
    assert.ok(gift.description)
    assert.ok(gift.recipient)
    assert.ok(gift.occasion)
    assert.ok(gift.details)
  })
})

test('Gift Finder filters recipient type and sorts price in both directions', () => {
  const readerGifts = filterSampleGifts({ recipient: 'Reader' })
  assert.ok(readerGifts.every((gift) => gift.recipient === 'Reader'))

  const low = filterSampleGifts({ sortBy: 'price-low' })
  const high = filterSampleGifts({ sortBy: 'price-high' })
  assert.ok(low.every((gift, index) => index === 0 || low[index - 1].price <= gift.price))
  assert.ok(high.every((gift, index) => index === 0 || high[index - 1].price >= gift.price))
})

test('Gift Finder reports no matches and rejects invalid price ranges', () => {
  assert.deepEqual(filterSampleGifts({ search: 'not-a-real-gift' }), [])
  assert.throws(
    () => filterSampleGifts({ minPrice: '1000', maxPrice: '500' }),
    /valid minimum and maximum/,
  )
})

test('selected sample gift can be added to browser Wishlist once', () => {
  const values = new Map()
  const storage = {
    getItem(key) {
      return values.has(key) ? values.get(key) : null
    },
    setItem(key, value) {
      values.set(key, value)
    },
  }
  const gift = SAMPLE_GIFTS[0]

  const first = addSampleGiftToWishlist(gift, storage)
  const second = addSampleGiftToWishlist(gift, storage)

  assert.equal(first.added, true)
  assert.equal(second.added, false)
  assert.equal(second.gifts.length, first.gifts.length)
  assert.ok(second.gifts.some((item) => item.name === gift.name))
  assert.deepEqual(readSavedWishlist(storage).gifts, first.gifts)
})

test('selected gifts persist and restore after refresh', () => {
  const values = new Map()
  const storage = {
    getItem(key) {
      return values.has(key) ? values.get(key) : null
    },
    setItem(key, value) {
      values.set(key, value)
    },
  }
  const selection = {
    gift: SAMPLE_GIFTS[0],
    association: 'Jamie · Evergreen Exchange',
    selectedAt: '2026-12-19T00:00:00.000Z',
  }

  persistSelectedGifts([selection], storage)
  assert.deepEqual(readSelectedGifts(storage), [selection])
})

test('multiple gift selections are deduplicated, removable, clearable, and totaled', () => {
  const values = new Map()
  const storage = {
    getItem(key) {
      return values.has(key) ? values.get(key) : null
    },
    setItem(key, value) {
      values.set(key, value)
    },
  }

  const first = addSelectedGift(SAMPLE_GIFTS[0], storage)
  const second = addSelectedGift(SAMPLE_GIFTS[1], storage)
  const duplicate = addSelectedGift(SAMPLE_GIFTS[0], storage)

  assert.equal(first.added, true)
  assert.equal(second.added, true)
  assert.equal(duplicate.added, false)
  assert.equal(duplicate.selections.length, 2)
  assert.equal(
    getSelectedGiftsTotal(duplicate.selections),
    SAMPLE_GIFTS[0].price + SAMPLE_GIFTS[1].price,
  )

  const afterRemove = removeSelectedGift(SAMPLE_GIFTS[0].id, storage)
  assert.equal(afterRemove.length, 1)
  assert.equal(afterRemove[0].gift.id, SAMPLE_GIFTS[1].id)

  assert.deepEqual(clearSelectedGifts(storage), [])
  assert.deepEqual(readSelectedGifts(storage), [])
})
