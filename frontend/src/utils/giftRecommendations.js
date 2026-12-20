export const GIFT_CATEGORIES = [
  'Books & stationery',
  'Digital greetings',
  'Experiences',
  'Food & drink',
  'Handmade gifts',
  'Home & decor',
  'Plants & garden',
  'Wellness',
]

export const GIFT_IDEAS = [
  {
    id: 'pressed-flower-bookmark',
    name: 'Pressed-flower bookmark',
    category: 'Books & stationery',
    price: 90,
    description: 'A handmade bookmark for someone who always has a book nearby.',
    interests: ['books', 'reading', 'journaling', 'nature'],
    handmade: true,
    ecoFriendly: true,
    alternative: 'Use fallen leaves or locally pressed flowers in recycled card.',
  },
  {
    id: 'seed-packet-set',
    name: 'Window-sill herb seed set',
    category: 'Plants & garden',
    price: 100,
    description: 'A few easy-to-grow herbs for a sunny kitchen window.',
    interests: ['plants', 'gardening', 'cooking', 'nature'],
    handmade: false,
    ecoFriendly: true,
    alternative: 'Choose locally sourced seeds in recyclable paper packets.',
  },
  {
    id: 'digital-greeting',
    name: 'Personalized digital greeting card',
    category: 'Digital greetings',
    price: 100,
    description: 'A custom illustrated holiday card delivered digitally.',
    interests: ['art', 'design', 'writing', 'technology'],
    handmade: true,
    ecoFriendly: true,
    alternative: 'A digital card avoids paper and shipping altogether.',
  },
  {
    id: 'playlist-and-note',
    name: 'A playlist with a handwritten note',
    category: 'Digital greetings',
    price: 100,
    description: 'Gather songs that remind you of them and add a thoughtful note.',
    interests: ['music', 'writing', 'movies', 'experiences'],
    handmade: true,
    ecoFriendly: true,
    alternative: 'Share the playlist digitally instead of buying a physical item.',
  },
  {
    id: 'cocoa-mix-jar',
    name: 'Homemade cocoa mix jar',
    category: 'Food & drink',
    price: 180,
    description: 'A cozy cocoa mix with a recipe card and simple toppings.',
    interests: ['cooking', 'baking', 'coffee', 'food'],
    handmade: true,
    ecoFriendly: true,
    alternative: 'Reuse a clean glass jar and source ingredients locally.',
  },
  {
    id: 'reusable-fabric-wrap',
    name: 'Reusable fabric gift wrap',
    category: 'Home & decor',
    price: 200,
    description: 'A colorful wrap that can be used again for future celebrations.',
    interests: ['crafts', 'sewing', 'home', 'sustainability'],
    handmade: true,
    ecoFriendly: true,
    alternative: 'Use a scarf or fabric offcut as reusable wrapping.',
  },
  {
    id: 'upcycled-notebook',
    name: 'Upcycled-paper notebook',
    category: 'Books & stationery',
    price: 220,
    description: 'A small notebook for sketches, lists, and winter thoughts.',
    interests: ['books', 'writing', 'journaling', 'art'],
    handmade: true,
    ecoFriendly: true,
    alternative: 'Look for recycled paper and locally made covers.',
  },
  {
    id: 'memory-coupon-book',
    name: 'Handmade memory coupon book',
    category: 'Experiences',
    price: 250,
    description: 'A set of small promises: a walk, a home-cooked meal, or a movie night.',
    interests: ['experiences', 'movies', 'travel', 'family'],
    handmade: true,
    ecoFriendly: true,
    alternative: 'Make it from scrap paper or send the coupons digitally.',
  },
  {
    id: 'mini-houseplant',
    name: 'Small locally grown houseplant',
    category: 'Plants & garden',
    price: 300,
    description: 'A cheerful, easy-care plant for a desk or windowsill.',
    interests: ['plants', 'gardening', 'home', 'nature'],
    handmade: false,
    ecoFriendly: true,
    alternative: 'Choose a locally grown plant in a reusable pot.',
  },
  {
    id: 'spice-blend-set',
    name: 'Small-batch spice blend set',
    category: 'Food & drink',
    price: 350,
    description: 'A few flavorful blends for someone who enjoys experimenting in the kitchen.',
    interests: ['cooking', 'baking', 'food', 'travel'],
    handmade: true,
    ecoFriendly: true,
    alternative: 'Choose refillable jars and spices from a local shop.',
  },
  {
    id: 'handmade-ornament',
    name: 'Handmade keepsake ornament',
    category: 'Handmade gifts',
    price: 400,
    description: 'A simple, personal decoration made to return to the tree each year.',
    interests: ['crafts', 'art', 'home', 'family'],
    handmade: true,
    ecoFriendly: true,
    alternative: 'Make it from natural, recycled, or leftover craft materials.',
  },
  {
    id: 'reusable-travel-cup',
    name: 'Reusable travel cup',
    category: 'Home & decor',
    price: 500,
    description: 'A practical cup for someone who enjoys tea or coffee on the go.',
    interests: ['coffee', 'tea', 'travel', 'sustainability'],
    handmade: false,
    ecoFriendly: true,
    alternative: 'Pick a durable cup they will use often and avoid extra packaging.',
  },
  {
    id: 'self-care-kit',
    name: 'Thoughtful self-care mini kit',
    category: 'Wellness',
    price: 500,
    description: 'A few calming, everyday essentials chosen for a quiet evening.',
    interests: ['wellness', 'skincare', 'reading', 'relaxation'],
    handmade: false,
    ecoFriendly: true,
    alternative: 'Choose refillable or low-packaging products from local makers.',
  },
]

export class GiftRecommendationInputError extends Error {
  constructor(message, code) {
    super(message)
    this.name = 'GiftRecommendationInputError'
    this.code = code
  }
}

function normalizeInterests(interests) {
  const values = Array.isArray(interests) ? interests : String(interests ?? '').split(/[,\n;]/)
  return values
    .map((interest) => String(interest).trim().toLowerCase())
    .filter(Boolean)
}

function matchesInterest(interest, idea) {
  return idea.interests.some((tag) => interest.includes(tag) || tag.includes(interest))
}

export function recommendGifts({
  interests = '',
  budget,
  category = 'All',
  ecoFriendly = false,
  handmadeOnly = false,
} = {}) {
  const budgetValue = String(budget ?? '').trim()
  const parsedBudget = Number(budgetValue)

  if (!budgetValue || !Number.isFinite(parsedBudget) || parsedBudget <= 0) {
    throw new GiftRecommendationInputError(
      'Enter a gift budget greater than ₹0.',
      'INVALID_BUDGET',
    )
  }

  if (category !== 'All' && !GIFT_CATEGORIES.includes(category)) {
    throw new GiftRecommendationInputError(
      'Choose a gift category from the available options.',
      'INVALID_CATEGORY',
    )
  }

  const interestTerms = normalizeInterests(interests)
  const eligibleIdeas = GIFT_IDEAS.filter((idea) => (
    idea.price <= parsedBudget &&
    (category === 'All' || idea.category === category) &&
    (!ecoFriendly || idea.ecoFriendly) &&
    (!handmadeOnly || idea.handmade)
  ))
  const matchedIdeas = interestTerms.length > 0
    ? eligibleIdeas.filter((idea) => interestTerms.some((interest) => matchesInterest(interest, idea)))
    : eligibleIdeas
  const fallbackUsed = interestTerms.length > 0 && matchedIdeas.length === 0
  const suggestions = (fallbackUsed ? eligibleIdeas : matchedIdeas)
    .sort((first, second) => first.price - second.price || first.name.localeCompare(second.name))

  return {
    suggestions,
    fallbackUsed,
    budget: parsedBudget,
    category,
    ecoFriendly,
    handmadeOnly,
  }
}
