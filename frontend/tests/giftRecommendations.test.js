import assert from 'node:assert/strict'
import test from 'node:test'
import {
  GIFT_IDEAS,
  GiftRecommendationInputError,
  recommendGifts,
} from '../src/utils/giftRecommendations.js'

test('returns only ideas within budget and orders affordable options first', () => {
  const result = recommendGifts({ budget: 300 })

  assert.ok(result.suggestions.length > 0)
  assert.ok(result.suggestions.every((idea) => idea.price <= 300))
  assert.deepEqual(
    result.suggestions.map((idea) => idea.price),
    [...result.suggestions.map((idea) => idea.price)].sort((first, second) => first - second),
  )
})

test('matches interests and selected gift categories', () => {
  const result = recommendGifts({
    interests: 'reading, journaling',
    budget: 300,
    category: 'Books & stationery',
  })

  assert.ok(result.suggestions.length > 0)
  assert.ok(result.suggestions.every((idea) => idea.category === 'Books & stationery'))
  assert.ok(result.suggestions.every((idea) => (
    idea.interests.includes('reading') || idea.interests.includes('journaling')
  )))
})

test('eco-friendly and handmade modes apply their filters', () => {
  const result = recommendGifts({
    budget: 500,
    ecoFriendly: true,
    handmadeOnly: true,
  })

  assert.ok(result.suggestions.length > 0)
  assert.ok(result.suggestions.every((idea) => idea.ecoFriendly && idea.handmade))
  assert.ok(GIFT_IDEAS.some((idea) => idea.ecoFriendly && !idea.handmade))
})

test('uses a visible fallback when no interest matches, without exceeding other filters', () => {
  const result = recommendGifts({
    interests: 'astronaut ice skating',
    budget: 200,
    category: 'All',
  })

  assert.equal(result.fallbackUsed, true)
  assert.ok(result.suggestions.length > 0)
  assert.ok(result.suggestions.every((idea) => idea.price <= 200))
})

test('rejects invalid budgets and unsupported categories with actionable errors', () => {
  assert.throws(
    () => recommendGifts({ budget: '' }),
    (error) => error instanceof GiftRecommendationInputError && error.code === 'INVALID_BUDGET',
  )
  assert.throws(
    () => recommendGifts({ budget: 300, category: 'Unknown' }),
    (error) => error instanceof GiftRecommendationInputError && error.code === 'INVALID_CATEGORY',
  )
})
