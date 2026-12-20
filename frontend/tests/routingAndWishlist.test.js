import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import {
  getLocationTarget,
  getPostLoginDestination,
  isEmailVerificationSuccess,
} from '../src/auth/redirect.js'
import { resolveProtectedRouteAccess } from '../src/auth/routeAccess.js'
import {
  loggedInNavbarItems,
  loggedOutNavbarItems,
  homepageSectionLinks,
} from '../src/routes/navigationConfig.js'
import {
  isProtectedRoute,
  protectedRouteDefinitions,
  publicRouteDefinitions,
} from '../src/routes/routeConfig.js'
import {
  persistWishlist,
  readSavedWishlist,
  WISHLIST_STORAGE_KEY,
} from '../src/utils/wishlistStorage.js'

test('route configuration keeps Wishlist public and private routes protected', () => {
  const publicPaths = publicRouteDefinitions.map((route) => route.path)
  const protectedPaths = protectedRouteDefinitions.map((route) => route.path)

  assert.deepEqual(publicPaths, [
    '/',
    '/login',
    '/register',
    '/wishlist',
    '/gift-finder',
    '/about',
    '/how-it-works',
  ])
  assert.deepEqual(protectedPaths, [
    '/dashboard',
    '/create-group',
    '/join-group',
    '/groups',
    '/my-groups',
    '/budget',
    '/budget-planner',
    '/assignments',
    '/assignment',
    '/profile',
  ])
  assert.equal(isProtectedRoute('/wishlist'), false)
  assert.equal(isProtectedRoute('/gift-finder'), false)
  assert.equal(isProtectedRoute('/dashboard'), true)
  assert.equal(isProtectedRoute('/profile'), true)
  assert.equal(isProtectedRoute('/groups'), true)
  assert.equal(isProtectedRoute('/budget'), true)
  assert.equal(isProtectedRoute('/budget-planner'), true)
  assert.equal(isProtectedRoute('/about'), false)
  assert.equal(isProtectedRoute('/how-it-works'), false)
})

test('protected route access keeps authenticated users on Budget Planner', () => {
  assert.equal(
    resolveProtectedRouteAccess({ isAuthenticated: true, loading: false }),
    'allow',
  )
  assert.equal(
    resolveProtectedRouteAccess({ isAuthenticated: false, loading: false }),
    'redirect',
  )
  assert.equal(
    resolveProtectedRouteAccess({ isAuthenticated: false, loading: true }),
    'loading',
  )
})

test('navbar navigation changes correctly for logged-out and logged-in users', () => {
  assert.deepEqual(
    homepageSectionLinks.map((item) => [item.label, item.to]),
    [
      ['Home', '/'],
      ['About', '/about'],
      ['How It Works', '/how-it-works'],
    ],
  )
  assert.deepEqual(
    loggedOutNavbarItems.map((item) => item.label),
    ['Login', 'Register', 'Wishlist', 'Gift Finder'],
  )
  assert.deepEqual(
    loggedInNavbarItems.map((item) => item.label),
    ['Dashboard', 'Create Group', 'Join Group', 'Wishlist', 'My Groups', 'Budget Planner', 'Gift Finder', 'Profile', 'Logout'],
  )
  assert.equal(
    loggedInNavbarItems.find((item) => item.label === 'My Groups').to,
    '/groups',
  )
})

test('login redirect preserves query parameters and hash', () => {
  const location = {
    state: {
      from: {
        pathname: '/assignment',
        search: '?groupId=group-123',
        hash: '#recipient',
      },
    },
  }

  assert.equal(
    getPostLoginDestination(location),
    '/assignment?groupId=group-123#recipient',
  )
  assert.equal(
    getLocationTarget({ pathname: '/my-groups', search: '?filter=created', hash: '#top' }),
    '/my-groups?filter=created#top',
  )
  assert.equal(
    getPostLoginDestination({
      state: { from: { pathname: '/budget', search: '', hash: '' } },
    }),
    '/budget',
  )
})

test('email verification callback is recognized on the login page', () => {
  assert.equal(
    isEmailVerificationSuccess({ search: '?verified=true' }),
    true,
  )
  assert.equal(
    isEmailVerificationSuccess({ search: '?verified=false' }),
    false,
  )
})

test('Wishlist persists changes and restores them after refresh', () => {
  const values = new Map()
  const storage = {
    getItem(key) {
      return values.has(key) ? values.get(key) : null
    },
    setItem(key, value) {
      values.set(key, value)
    },
  }
  const gifts = [{
    id: 'gift-test',
    name: 'A test gift',
    description: 'Saved for refresh',
    category: 'Other',
    price: 25,
    imageUrl: '',
    productUrl: '',
    favorite: true,
    tone: 'gold',
  }]

  persistWishlist(gifts, storage)
  assert.equal(values.has(WISHLIST_STORAGE_KEY), true)

  const restored = readSavedWishlist(storage)
  assert.deepEqual(restored.gifts, gifts)
  assert.equal(restored.message, '')
})

test('About and How It Works source contains complete visible content', async () => {
  const about = await readFile(
    new URL('../src/pages/AboutPage.jsx', import.meta.url),
    'utf8',
  )
  const how = await readFile(
    new URL('../src/pages/HowItWorksPage.jsx', import.meta.url),
    'utf8',
  )
  const css = await readFile(
    new URL('../src/pages/InfoPages.css', import.meta.url),
    'utf8',
  )

  for (const heading of [
    'What is',
    'OUR STORY',
    'THE PROBLEM WE SOLVE',
    'OUR MISSION',
    'OUR VISION',
    'WHY CHOOSE SECRET SANTA, SORTED?',
    'OUR GOAL',
  ]) {
    assert.match(about, new RegExp(heading.replace(/[?]/g, '\\?')))
  }

  for (const step of [
    'Create Your Account',
    'Log In',
    'Create or Join a Group',
    'Invite Your Friends',
    'Create Your Wishlist',
    'Set Your Gift Budget',
    'Generate Secret Santa Assignments',
    'Discover Your Secret Recipient',
    'Find the Perfect Gift',
    'Exchange Gifts and Celebrate',
  ]) {
    assert.match(how, new RegExp(step))
  }
  assert.match(how, /COMMON QUESTIONS/)
  assert.match(how, /Start Your Secret Santa/)
  assert.doesNotMatch(about, /data-reveal/)
  assert.doesNotMatch(how, /data-reveal/)
  assert.doesNotMatch(css, /\.info-page\s*\{[^}]*overflow:\s*hidden/s)
})
