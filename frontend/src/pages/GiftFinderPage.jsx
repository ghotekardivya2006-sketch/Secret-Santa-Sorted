import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import DashboardSidebar from '../components/dashboard/DashboardSidebar.jsx'
import Icon from '../components/Icon.jsx'
import {
  GIFT_CATEGORIES,
  SAMPLE_GIFTS,
  addSelectedGift,
  addSampleGiftToWishlist,
  clearSelectedGifts,
  filterSampleGifts,
  getSelectedGiftsTotal,
  persistSelectedGifts,
  readSelectedGifts,
  removeSelectedGift,
} from '../utils/giftCatalog.js'
import './Dashboard.css'
import './GiftCatalogPage.css'

const RECIPIENT_TYPES = [
  'All',
  ...[...new Set(SAMPLE_GIFTS.map((gift) => gift.recipient))].sort(),
]

function imageFallback(event) {
  event.currentTarget.onerror = null
  event.currentTarget.src =
    'data:image/svg+xml;charset=UTF-8,%3Csvg xmlns="http://www.w3.org/2000/svg" width="700" height="500" viewBox="0 0 700 500"%3E%3Crect width="700" height="500" fill="%23f4f0e5"/%3E%3Cpath d="M350 145l85 160H265z" fill="%23174b38"/%3E%3Crect x="315" y="285" width="70" height="70" rx="8" fill="%238e2f3b"/%3E%3Ctext x="350" y="420" text-anchor="middle" fill="%2365736c" font-family="Arial" font-size="28"%3ESample Gift%3C/text%3E%3C/svg%3E'
}

function GiftCard({ gift, selected, onDetails, onWishlist, onSelect }) {
  return (
    <article className={`catalog-gift-card${selected ? ' catalog-gift-selected' : ''}`}>
      <div className="catalog-gift-image-wrap">
        <img src={gift.imageUrl} alt={gift.name} loading="lazy" onError={imageFallback} />
        {selected && <span className="catalog-selected-badge"><Icon name="sparkle" /> Selected</span>}
      </div>
      <div className="catalog-gift-content">
        <div className="catalog-gift-meta">
          <span>{gift.category}</span>
          <strong>₹{gift.price.toLocaleString('en-IN')}</strong>
        </div>
        <h2>{gift.name}</h2>
        <p>{gift.description}</p>
        <small className="catalog-recipient">For {gift.recipient} · {gift.occasion}</small>
        <div className="catalog-gift-actions">
          <button type="button" onClick={() => onDetails(gift)}>
            <Icon name="eye" /> View Details
          </button>
          <button type="button" onClick={() => onWishlist(gift)}>
            <Icon name="heart" /> Add to Wishlist
          </button>
          <button className="catalog-select-button" type="button" onClick={() => onSelect(gift)}>
            <Icon name="gift" /> {selected ? 'Selected' : 'Select Gift'}
          </button>
        </div>
      </div>
    </article>
  )
}

function GiftDetailsDialog({ gift, selected, onClose, onSelect }) {
  if (!gift) return null
  return (
    <div className="catalog-dialog-layer">
      <button className="catalog-dialog-backdrop" type="button" aria-label="Close details" onClick={onClose} />
      <section className="catalog-dialog" role="dialog" aria-modal="true" aria-labelledby="gift-details-title">
        <button className="catalog-dialog-close" type="button" aria-label="Close details" onClick={onClose}>×</button>
        <img src={gift.imageUrl} alt={gift.name} onError={imageFallback} />
        <p className="catalog-dialog-kicker">SAMPLE GIFT DATA</p>
        <h2 id="gift-details-title">{gift.name}</h2>
        <p>{gift.details}</p>
        <div className="catalog-dialog-meta">
          <span>{gift.category}</span>
          <strong>₹{gift.price.toLocaleString('en-IN')}</strong>
        </div>
        <p><strong>Suitable for:</strong> {gift.recipient} · {gift.occasion}</p>
        <p className="catalog-dialog-note">
          This is clearly labelled sample catalogue data, not live shopping inventory or a purchase offer.
        </p>
        <button
          className="catalog-dialog-select"
          type="button"
          onClick={() => onSelect(gift)}
        >
          <Icon name="gift" /> {selected ? 'Selected' : 'Select Gift'}
        </button>
      </section>
    </div>
  )
}

function SelectedGiftPanel({ selection, onRemove, onChange, onReturn }) {
  if (!selection) return null
  return (
    <section className="catalog-selection-confirmation" aria-labelledby="selected-gift-title">
      <div className="catalog-selection-image">
        <img src={selection.gift.imageUrl} alt={selection.gift.name} onError={imageFallback} />
      </div>
      <div>
        <p className="catalog-selection-kicker"><Icon name="sparkle" /> GIFT SELECTED</p>
        <h2 id="selected-gift-title">{selection.gift.name}</h2>
        <p>{selection.gift.description}</p>
        <strong className="catalog-selection-price">₹{selection.gift.price.toLocaleString('en-IN')}</strong>
        {selection.association && (
          <p className="catalog-selection-association">Associated with: {selection.association}</p>
        )}
        <div className="catalog-selection-actions">
          <button type="button" onClick={onChange}><Icon name="shuffle" /> Change Selection</button>
          <button type="button" onClick={onRemove}><Icon name="trash" /> Remove</button>
          <button type="button" onClick={onReturn}><Icon name="gift" /> Return to Gift Finder</button>
        </div>
      </div>
    </section>
  )
}

function GiftFinderPage() {
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [recipient, setRecipient] = useState('All')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [sortBy, setSortBy] = useState('featured')
  const [detailsGift, setDetailsGift] = useState(null)
  const [selectedGifts, setSelectedGifts] = useState(readSelectedGifts)
  const [activeSelection, setActiveSelection] = useState(null)
  const [association, setAssociation] = useState('')
  const [message, setMessage] = useState('')

  const filterResult = useMemo(() => {
    try {
      return {
        gifts: filterSampleGifts({ search, category, recipient, minPrice, maxPrice, sortBy }),
        error: '',
      }
    } catch (caughtError) {
      return { gifts: [], error: caughtError.message }
    }
  }, [search, category, recipient, minPrice, maxPrice, sortBy])

  function handleSidebarSelect(item) {
    setSidebarOpen(false)
    if (item.target) navigate(`/dashboard#${item.target}`)
  }

  function clearFilters() {
    setSearch('')
    setCategory('All')
    setRecipient('All')
    setMinPrice('')
    setMaxPrice('')
    setSortBy('featured')
  }

  function addToWishlist(gift) {
    try {
      const result = addSampleGiftToWishlist(gift)
      setMessage(result.added
        ? `${gift.name} was added to your browser Wishlist.`
        : `${gift.name} is already in your browser Wishlist.`)
    } catch {
      setMessage('The gift could not be saved to Wishlist in this browser.')
    }
  }

  function selectGift(gift) {
    try {
      const result = addSelectedGift(gift)
      if (!result.added) {
        const existing = result.selections.find(
          (selection) => selection.gift?.id === gift.id,
        )
        setActiveSelection(existing || null)
        setAssociation(existing?.association || '')
        setMessage('This gift is already selected.')
        return
      }

      setSelectedGifts(result.selections)
      setActiveSelection(result.selection)
      setAssociation('')
      setMessage('Gift selected successfully!')
    } catch {
      setMessage('The gift could not be selected in this browser.')
    }
  }

  function confirmSelection() {
    if (!activeSelection) return
    const selection = {
      ...activeSelection,
      association: association.trim(),
    }
    const next = [
      selection,
      ...selectedGifts.filter((item) => item.gift.id !== selection.gift.id),
    ]
    try {
      persistSelectedGifts(next)
      setSelectedGifts(next)
      setActiveSelection(selection)
      setMessage('Your gift selection was saved in this browser.')
    } catch {
      setMessage('Your selection could not be saved in this browser.')
    }
  }

  function removeSelection(giftId) {
    try {
      const next = removeSelectedGift(giftId)
      setSelectedGifts(next)
      if (activeSelection?.gift.id === giftId) setActiveSelection(null)
      setMessage('The selected gift was removed.')
    } catch {
      setMessage('The selected gift could not be removed.')
    }
  }

  function clearSelections() {
    try {
      clearSelectedGifts()
      setSelectedGifts([])
      setActiveSelection(null)
      setAssociation('')
      setMessage('All selected gifts were removed.')
    } catch {
      setMessage('Selections could not be cleared in this browser.')
    }
  }

  return (
    <div className="dashboard-app catalog-app">
      {sidebarOpen && (
        <button className="dashboard-backdrop" type="button" aria-label="Close dashboard navigation" onClick={() => setSidebarOpen(false)} />
      )}
      <DashboardSidebar activeItem="gift-finder" isOpen={sidebarOpen} onSelect={handleSidebarSelect} />

      <main className="dashboard-main">
        <div className="dashboard-topbar">
          <button className="dashboard-menu-toggle" type="button" aria-label={sidebarOpen ? 'Close dashboard menu' : 'Open dashboard menu'} onClick={() => setSidebarOpen((open) => !open)}>
            <span /><span /><span />
          </button>
          <div className="dashboard-breadcrumb"><span className="breadcrumb-sparkle">✦</span><span>THOUGHTFUL GIFT IDEAS</span></div>
          <Link className="catalog-back-link" to="/dashboard"><Icon name="arrow" /> Back to Dashboard</Link>
        </div>

        <div className="catalog-content">
          <header className="catalog-heading">
            <div>
              <p className="catalog-eyebrow"><Icon name="snowflake" /> FIND A THOUGHTFUL SURPRISE</p>
              <h1>Smart Gift Finder</h1>
              <p>Search a clearly labelled sample catalogue by name, category, recipient, and price.</p>
            </div>
            <div className="catalog-heading-art" aria-hidden="true"><span><Icon name="gift" /></span></div>
          </header>

          <div className="catalog-demo-note" role="note">
            <Icon name="sparkle" />
            <p><strong>Sample catalogue only.</strong> These products are illustrative examples, not live shopping inventory or purchase links.</p>
          </div>

          {activeSelection && (
            <section className="catalog-association-panel">
              <h2>Associate this gift with a recipient or group</h2>
              <p>This is optional local demo association data. It is not a secure AWS assignment record.</p>
              <label htmlFor="gift-association">Recipient or group name</label>
              <input
                id="gift-association"
                value={association}
                onChange={(event) => setAssociation(event.target.value)}
                placeholder="e.g. Jamie · Evergreen Exchange"
              />
              <button type="button" onClick={confirmSelection}>Confirm Selection</button>
            </section>
          )}

          {activeSelection && selectedGifts.some((item) => item.gift.id === activeSelection.gift.id) && (
            <SelectedGiftPanel
              selection={activeSelection}
              onRemove={() => removeSelection(activeSelection.gift.id)}
              onChange={() => setActiveSelection(null)}
              onReturn={() => setActiveSelection(null)}
            />
          )}

          {message && <p className="catalog-message" role="status" aria-live="polite">{message}</p>}

          <section className="catalog-filter-panel" aria-label="Gift filters">
            <div className="catalog-search-field">
              <label htmlFor="gift-search">Search by gift name</label>
              <div><Icon name="eye" /><input id="gift-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="e.g. earbuds, mug, scarf" /></div>
            </div>
            <div className="catalog-filter-field">
              <label htmlFor="gift-category">Category</label>
              <select id="gift-category" value={category} onChange={(event) => setCategory(event.target.value)}>
                <option value="All">All categories</option>
                {GIFT_CATEGORIES.map((item) => <option key={item}>{item}</option>)}
              </select>
            </div>
            <div className="catalog-filter-field">
              <label htmlFor="gift-recipient">Recipient type</label>
              <select id="gift-recipient" value={recipient} onChange={(event) => setRecipient(event.target.value)}>
                {RECIPIENT_TYPES.map((item) => <option key={item}>{item}</option>)}
              </select>
            </div>
            <div className="catalog-price-fields">
              <div><label htmlFor="minimum-price">Minimum ₹</label><input id="minimum-price" type="number" min="0" value={minPrice} onChange={(event) => setMinPrice(event.target.value)} /></div>
              <div><label htmlFor="maximum-price">Maximum ₹</label><input id="maximum-price" type="number" min="0" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} /></div>
            </div>
            <div className="catalog-filter-field">
              <label htmlFor="gift-sort">Sort by price</label>
              <select id="gift-sort" value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                <option value="featured">Featured</option>
                <option value="price-low">Low to High</option>
                <option value="price-high">High to Low</option>
              </select>
            </div>
            <button className="catalog-clear-button" type="button" onClick={clearFilters}>Clear All Filters</button>
          </section>

          {filterResult.error && <p className="catalog-error" role="alert">{filterResult.error}</p>}

          <section className="catalog-results" aria-labelledby="catalog-results-title">
            <div className="catalog-results-heading">
              <div><p>CURATED SAMPLE IDEAS</p><h2 id="catalog-results-title">Gifts that match</h2></div>
              <span>{filterResult.gifts.length} {filterResult.gifts.length === 1 ? 'gift' : 'gifts'}</span>
            </div>
            {filterResult.gifts.length > 0 ? (
              <div className="catalog-gift-grid">
                {filterResult.gifts.map((gift) => (
                  <GiftCard
                    key={gift.id}
                    gift={gift}
                    selected={selectedGifts.some((item) => item.gift.id === gift.id)}
                    onDetails={setDetailsGift}
                    onWishlist={addToWishlist}
                    onSelect={selectGift}
                  />
                ))}
              </div>
            ) : (
              <div className="catalog-empty-state" role="status">
                <Icon name="gift" />
                <h2>No matching gifts found</h2>
                <p>Try a broader name, another category, recipient, or price range.</p>
                <button type="button" onClick={clearFilters}>Clear Filters</button>
              </div>
            )}
          </section>

          <section className="catalog-selected-section" aria-labelledby="selected-gifts-title">
            <div className="catalog-results-heading">
              <div><p>LOCAL DEMO SELECTIONS</p><h2 id="selected-gifts-title">My Selected Gifts</h2></div>
              <div className="catalog-selected-summary">
                <strong>{selectedGifts.length} selected</strong>
                <span>Total: ₹{getSelectedGiftsTotal(selectedGifts).toLocaleString('en-IN')}</span>
                {selectedGifts.length > 0 && (
                  <button type="button" onClick={clearSelections}>Clear All</button>
                )}
              </div>
            </div>
            {selectedGifts.length > 0 ? (
                <div className="catalog-selected-list">
                  {selectedGifts.map((selection) => (
                    <article key={selection.gift.id}>
                      <img src={selection.gift.imageUrl} alt={selection.gift.name} onError={imageFallback} />
                      <div>
                        <h3>{selection.gift.name}</h3>
                        <p>₹{selection.gift.price.toLocaleString('en-IN')}</p>
                        <small>{selection.gift.category}</small>
                        {selection.association && <small>{selection.association}</small>}
                      </div>
                      <div className="catalog-selected-card-actions">
                        <button type="button" onClick={() => {
                          setActiveSelection(selection)
                          setAssociation(selection.association || '')
                          setMessage('Update the association or choose another gift.')
                        }}>Change</button>
                        <button type="button" onClick={() => removeSelection(selection.gift.id)}>Remove</button>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="catalog-selected-empty">No gifts have been selected yet.</p>
              )}
          </section>
        </div>
      </main>
      <GiftDetailsDialog
        gift={detailsGift}
        selected={detailsGift && selectedGifts.some(
          (selection) => selection.gift.id === detailsGift.id,
        )}
        onClose={() => setDetailsGift(null)}
        onSelect={(gift) => {
          selectGift(gift)
          setDetailsGift(null)
        }}
      />
    </div>
  )
}

export default GiftFinderPage
