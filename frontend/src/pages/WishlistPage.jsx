import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import DashboardSidebar from '../components/dashboard/DashboardSidebar.jsx'
import Icon from '../components/Icon.jsx'
import WishlistGiftCard from '../components/wishlist/WishlistGiftCard.jsx'
import WishlistGiftForm from '../components/wishlist/WishlistGiftForm.jsx'
import './Dashboard.css'
import './WishlistPage.css'

const initialGifts = [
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

const WISHLIST_STORAGE_KEY = 'secret-santa-sorted:wishlist:v1'
const wishlistTones = new Set(['pine', 'berry', 'gold'])

function normalizeStoredGift(gift) {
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

function readSavedWishlist() {
  try {
    const savedValue = window.localStorage.getItem(WISHLIST_STORAGE_KEY)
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

function createGiftId(existingGifts, counter) {
  let id
  do {
    const randomId = globalThis.crypto?.randomUUID?.()
    id = randomId
      ? `wishlist-${randomId}`
      : `wishlist-${Date.now()}-${counter.current}`
    counter.current += 1
  } while (existingGifts.some((gift) => gift.id === id))
  return id
}

function WishlistEmptyIllustration() {
  return (
    <div className="wishlist-empty-illustration" aria-hidden="true">
      <span className="wishlist-empty-halo" />
      <span className="wishlist-empty-star wishlist-empty-star-one">✦</span>
      <span className="wishlist-empty-star wishlist-empty-star-two">✧</span>
      <span className="wishlist-empty-tree"><i /><i /><i /><b /></span>
      <span className="wishlist-empty-gift wishlist-empty-gift-one"><i /><b /></span>
      <span className="wishlist-empty-gift wishlist-empty-gift-two"><i /><b /></span>
      <span className="wishlist-empty-ground" />
    </div>
  )
}

function WishlistPage() {
  const navigate = useNavigate()
  const [savedWishlist] = useState(readSavedWishlist)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [gifts, setGifts] = useState(() => savedWishlist.gifts)
  const [activeCategory, setActiveCategory] = useState('All')
  const [formGift, setFormGift] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [storageMessage, setStorageMessage] = useState(savedWishlist.message)
  const nextGiftId = useRef(1)

  function persistWishlist(nextGifts) {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(nextGifts))
      setStorageMessage('')
    } catch {
      setStorageMessage('Wishlist changes could not be saved in browser storage. They will be lost when this page closes.')
    }
  }

  useEffect(() => {
    if (!sidebarOpen) return undefined

    function closeOnEscape(event) {
      if (event.key === 'Escape') setSidebarOpen(false)
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [sidebarOpen])

  const categories = useMemo(
    () => [...new Set(gifts.map((gift) => gift.category))].sort((a, b) => a.localeCompare(b)),
    [gifts],
  )
  const visibleGifts = activeCategory === 'All'
    ? gifts
    : gifts.filter((gift) => gift.category === activeCategory)

  function openAddForm() {
    setFormGift(null)
    setFormOpen(true)
    setNotice('')
  }

  function openEditForm(gift) {
    setFormGift(gift)
    setFormOpen(true)
    setNotice('')
  }

  function saveGift(values) {
    if (formGift) {
      const updatedGifts = gifts.map((gift) => (
        gift.id === formGift.id ? { ...gift, ...values } : gift
      ))
      setGifts((current) => current.map((gift) => (
        gift.id === formGift.id ? { ...gift, ...values } : gift
      )))
      persistWishlist(updatedGifts)
      setActiveCategory('All')
      setNotice(`${values.name} updated in your browser wishlist.`)
    } else {
      const id = createGiftId(gifts, nextGiftId)
      const newGift = {
        id,
        ...values,
        tone: ['pine', 'berry', 'gold'][gifts.length % 3],
      }
      setGifts((current) => [newGift, ...current])
      persistWishlist([newGift, ...gifts])
      setNotice(`${values.name} added to your browser wishlist.`)
      setActiveCategory('All')
    }
    setFormOpen(false)
    setFormGift(null)
  }

  function deleteGift(giftId) {
    const deletedGift = gifts.find((gift) => gift.id === giftId)
    if (!deletedGift) return

    setGifts((current) => current.filter((gift) => gift.id !== giftId))
    persistWishlist(gifts.filter((gift) => gift.id !== giftId))
    if (activeCategory === deletedGift.category) setActiveCategory('All')
    setNotice(`${deletedGift.name} removed from your browser wishlist.`)
  }

  function toggleFavorite(id) {
    const updatedGifts = gifts.map((gift) => (
      gift.id === id ? { ...gift, favorite: !gift.favorite } : gift
    ))
    setGifts((current) =>
      current.map((gift) => (
        gift.id === id ? { ...gift, favorite: !gift.favorite } : gift
      )),
    )
    persistWishlist(updatedGifts)
  }

  function handleSidebarSelect(item) {
    setSidebarOpen(false)
    if (item.target) navigate(`/dashboard#${item.target}`)
  }

  return (
    <div className="dashboard-app wishlist-app">
      {sidebarOpen && (
        <button
          className="dashboard-backdrop"
          type="button"
          aria-label="Close dashboard navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <DashboardSidebar
        activeItem="wishlist"
        isOpen={sidebarOpen}
        onSelect={handleSidebarSelect}
      />

      <main className="dashboard-main">
        <div className="dashboard-topbar">
          <button
            className="dashboard-menu-toggle"
            type="button"
            aria-label={sidebarOpen ? 'Close dashboard menu' : 'Open dashboard menu'}
            aria-expanded={sidebarOpen}
            onClick={() => setSidebarOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>
          <div className="dashboard-breadcrumb">
            <span className="breadcrumb-sparkle">✦</span>
            <span>YOUR CHRISTMAS, SORTED</span>
          </div>
          <Link className="wishlist-back-dashboard" to="/dashboard">
            <Icon name="arrow" /> Back to Dashboard
          </Link>
        </div>

        <div className="wishlist-content">
          <header className="wishlist-page-heading">
            <div className="wishlist-heading-copy">
              <p className="wishlist-eyebrow"><Icon name="snowflake" /> LITTLE THINGS YOU LOVE</p>
              <h1>My Christmas Wishlist</h1>
              <p>A little wish can make someone's Christmas magical.</p>
            </div>
            <button className="wishlist-add-button" type="button" onClick={openAddForm}>
              <Icon name="plus" /> Add New Gift
            </button>
          </header>

          <div className="wishlist-demo-banner" role="note">
            <Icon name="sparkle" />
            <p><strong>Browser-level demo storage</strong> Items are saved in localStorage on this browser only. They are not synced to an account or database.</p>
          </div>

          {storageMessage && (
            <div className="wishlist-storage-warning" role="alert">
              <Icon name="sparkle" />
              <p>{storageMessage}</p>
            </div>
          )}

          {notice && (
            <div className="wishlist-notice" role="status" aria-live="polite">
              <Icon name="sparkle" />
              <p>{notice}</p>
              <button type="button" aria-label="Dismiss message" onClick={() => setNotice('')}>×</button>
            </div>
          )}

          <section className="wishlist-summary-row" aria-label="Wishlist summary">
            <div className="wishlist-total-card">
              <span className="wishlist-total-icon"><Icon name="gift" /></span>
              <div><strong>{gifts.length}</strong><span>{gifts.length === 1 ? 'wish on your list' : 'wishes on your list'}</span></div>
            </div>
            <div className="wishlist-total-card wishlist-favorites-total">
              <span className="wishlist-total-icon"><Icon name="heart" /></span>
              <div><strong>{gifts.filter((gift) => gift.favorite).length}</strong><span>favorite {gifts.filter((gift) => gift.favorite).length === 1 ? 'idea' : 'ideas'}</span></div>
            </div>
            <p className="wishlist-summary-note"><Icon name="lock" /> Saved in this browser only.</p>
          </section>

          {gifts.length > 0 ? (
            <>
              <div className="wishlist-toolbar">
                <div>
                  <p className="wishlist-toolbar-eyebrow">YOUR GIFT IDEAS</p>
                  <h2>Make their holiday a little brighter</h2>
                </div>
                <label className="wishlist-category-filter">
                  <span>Category</span>
                  <select value={activeCategory} onChange={(event) => setActiveCategory(event.target.value)}>
                    <option value="All">All categories</option>
                    {categories.map((category) => <option key={category}>{category}</option>)}
                  </select>
                </label>
              </div>

              {visibleGifts.length > 0 ? (
                <section className="wishlist-gift-grid" aria-label="Wishlist gifts">
                  {visibleGifts.map((gift) => (
                    <WishlistGiftCard
                      gift={gift}
                      key={gift.id}
                      onEdit={openEditForm}
                      onDelete={deleteGift}
                      onToggleFavorite={toggleFavorite}
                    />
                  ))}
                </section>
              ) : (
                <div className="wishlist-filter-empty">
                  <Icon name="gift" />
                  <p>No gifts in this category yet.</p>
                  <button type="button" onClick={openAddForm}>Add a gift idea</button>
                </div>
              )}
            </>
          ) : (
            <section className="wishlist-empty-state" aria-labelledby="wishlist-empty-title">
              <WishlistEmptyIllustration />
              <p className="wishlist-eyebrow">A LITTLE ROOM FOR WISHES</p>
              <h2 id="wishlist-empty-title">Your wishlist is waiting for a little magic.</h2>
              <p>Add a gift idea to help your Secret Santa find something you'll love.</p>
              <button className="wishlist-add-button" type="button" onClick={openAddForm}>
                <Icon name="plus" /> Add Your First Gift
              </button>
            </section>
          )}

          <footer className="wishlist-page-footer">
            <span>© Secret Santa, Sorted</span>
            <span>Wishlist data is stored in this browser only.</span>
          </footer>
        </div>
      </main>

      {formOpen && (
        <WishlistGiftForm
          gift={formGift}
          onClose={() => {
            setFormOpen(false)
            setFormGift(null)
          }}
          onSave={saveGift}
        />
      )}
    </div>
  )
}

export default WishlistPage
