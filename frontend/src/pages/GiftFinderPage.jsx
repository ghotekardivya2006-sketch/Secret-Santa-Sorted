import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import DashboardSidebar from '../components/dashboard/DashboardSidebar.jsx'
import GiftSuggestionCard from '../components/gifts/GiftSuggestionCard.jsx'
import Icon from '../components/Icon.jsx'
import {
  GIFT_CATEGORIES,
  GiftRecommendationInputError,
  recommendGifts,
} from '../utils/giftRecommendations.js'
import './Dashboard.css'
import './GiftFinderPage.css'

const budgetPresets = [100, 300, 500]

function GiftFinderPage() {
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [interests, setInterests] = useState('')
  const [budget, setBudget] = useState('500')
  const [category, setCategory] = useState('All')
  const [ecoFriendly, setEcoFriendly] = useState(false)
  const [handmadeOnly, setHandmadeOnly] = useState(false)
  const [recommendation, setRecommendation] = useState(null)
  const [error, setError] = useState('')

  function handleSidebarSelect(item) {
    setSidebarOpen(false)
    if (item.target) navigate(`/dashboard#${item.target}`)
  }

  function handleSubmit(event) {
    event.preventDefault()
    setError('')

    try {
      setRecommendation(recommendGifts({
        interests,
        budget,
        category,
        ecoFriendly,
        handmadeOnly,
      }))
    } catch (caughtError) {
      if (caughtError instanceof GiftRecommendationInputError) {
        setRecommendation(null)
        setError(caughtError.message)
        return
      }

      setRecommendation(null)
      setError('Gift ideas could not be prepared. Please review your filters and try again.')
    }
  }

  return (
    <div className="dashboard-app gift-finder-app">
      {sidebarOpen && (
        <button
          className="dashboard-backdrop"
          type="button"
          aria-label="Close dashboard navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <DashboardSidebar
        activeItem="gift-finder"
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
            <span>THOUGHTFUL GIFT IDEAS</span>
          </div>
          <Link className="gift-finder-back-link" to="/dashboard">
            <Icon name="arrow" /> Back to Dashboard
          </Link>
        </div>

        <div className="gift-finder-content">
          <header className="gift-finder-heading">
            <div className="gift-finder-heading-copy">
              <p className="gift-finder-eyebrow"><Icon name="snowflake" /> A LITTLE INSPIRATION, JUST FOR THEM</p>
              <h1>Smart Gift Finder</h1>
              <p>Thoughtful ideas that fit their interests, your budget, and the way you want to celebrate.</p>
            </div>
            <div className="gift-finder-decoration" aria-hidden="true">
              <span className="gift-finder-halo" />
              <span className="gift-finder-tree"><i /><i /><i /><b /></span>
              <span className="gift-finder-present"><i /><b /></span>
              <span className="gift-finder-star">✦</span>
            </div>
          </header>

          <div className="gift-finder-demo-banner" role="note">
            <Icon name="sparkle" />
            <p><strong>Rule-based demo suggestions.</strong> Ideas come from a small curated list, not AI or live product listings. Prices are estimates in INR.</p>
          </div>

          <section className="gift-finder-panel" aria-labelledby="gift-finder-form-title">
            <div className="gift-finder-panel-heading">
              <span className="gift-finder-panel-icon"><Icon name="heart" /></span>
              <div>
                <p className="gift-finder-panel-eyebrow">MAKE IT PERSONAL</p>
                <h2 id="gift-finder-form-title">Who are you shopping for?</h2>
              </div>
            </div>

            <form className="gift-finder-form" onSubmit={handleSubmit} noValidate>
              <div className="gift-finder-form-grid">
                <div className="gift-finder-field gift-finder-interests">
                  <label htmlFor="gift-interests">Their interests <span>OPTIONAL</span></label>
                  <textarea
                    id="gift-interests"
                    value={interests}
                    onChange={(event) => setInterests(event.target.value)}
                    placeholder="e.g. books, gardening, coffee"
                    maxLength={120}
                    rows={3}
                    aria-describedby="gift-interests-hint"
                  />
                  <small id="gift-interests-hint">Separate a few interests with commas.</small>
                </div>

                <div className="gift-finder-field">
                  <label htmlFor="gift-budget">Gift budget (INR) <span aria-hidden="true">*</span></label>
                  <div className="gift-budget-input-wrap">
                    <span>₹</span>
                    <input
                      id="gift-budget"
                      type="number"
                      min="1"
                      step="1"
                      inputMode="decimal"
                      value={budget}
                      onChange={(event) => setBudget(event.target.value)}
                      aria-invalid={Boolean(error)}
                      aria-describedby={error ? 'gift-budget-error' : 'gift-budget-help'}
                    />
                  </div>
                  <small id="gift-budget-help">Choose a preset or enter a custom amount.</small>
                </div>

                <div className="gift-finder-field">
                  <label htmlFor="gift-category">Gift category</label>
                  <select
                    id="gift-category"
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                  >
                    <option value="All">All categories</option>
                    {GIFT_CATEGORIES.map((giftCategory) => (
                      <option key={giftCategory}>{giftCategory}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="gift-budget-presets" aria-label="Quick budget filters">
                <span>Quick budget</span>
                {budgetPresets.map((amount) => (
                  <button
                    type="button"
                    key={amount}
                    className={Number(budget) === amount ? 'gift-budget-preset-active' : ''}
                    aria-pressed={Number(budget) === amount}
                    onClick={() => {
                      setBudget(String(amount))
                      setError('')
                    }}
                  >
                    ₹{amount}
                  </button>
                ))}
              </div>

              <div className="gift-finder-toggle-row">
                <label className="gift-finder-toggle">
                  <input
                    type="checkbox"
                    checked={ecoFriendly}
                    onChange={(event) => setEcoFriendly(event.target.checked)}
                  />
                  <span className="gift-finder-toggle-icon"><Icon name="leaf" /></span>
                  <span><strong>Eco-friendly mode</strong><small>Prefer reusable, local, digital, or lower-waste ideas.</small></span>
                </label>
                <label className="gift-finder-toggle">
                  <input
                    type="checkbox"
                    checked={handmadeOnly}
                    onChange={(event) => setHandmadeOnly(event.target.checked)}
                  />
                  <span className="gift-finder-toggle-icon gift-finder-toggle-handmade"><Icon name="sparkle" /></span>
                  <span><strong>Handmade ideas only</strong><small>Show gifts with a personal, made-by-hand touch.</small></span>
                </label>
              </div>

              {error && <p className="gift-finder-error" id="gift-budget-error" role="alert">{error}</p>}

              <button className="gift-finder-submit" type="submit">
                <Icon name="sparkle" /> Find Thoughtful Gifts
              </button>
            </form>
          </section>

          <section className="gift-finder-results" aria-labelledby="gift-results-title" aria-live="polite">
            <div className="gift-results-heading">
              <div>
                <p className="gift-finder-panel-eyebrow">A FEW LOVELY POSSIBILITIES</p>
                <h2 id="gift-results-title">Gift ideas that fit</h2>
              </div>
              {recommendation && (
                <span className="gift-results-count">
                  {recommendation.suggestions.length} {recommendation.suggestions.length === 1 ? 'idea' : 'ideas'}
                </span>
              )}
            </div>

            {!recommendation ? (
              <div className="gift-results-empty">
                <span><Icon name="gift" /></span>
                <p>Choose a budget and filters, then find a thoughtful surprise.</p>
              </div>
            ) : recommendation.fallbackUsed ? (
              <p className="gift-finder-fallback" role="status">
                No exact interest matches this budget and category, so here are other ideas that still fit your filters.
              </p>
            ) : null}

            {recommendation && recommendation.suggestions.length > 0 && (
              <div className="gift-suggestion-grid">
                {recommendation.suggestions.map((idea) => (
                  <GiftSuggestionCard idea={idea} key={idea.id} />
                ))}
              </div>
            )}

            {recommendation && recommendation.suggestions.length === 0 && (
              <div className="gift-results-empty gift-results-no-match" role="status">
                <span><Icon name="sparkle" /></span>
                <p>No ideas match every selected filter yet. Try a higher budget or broader category.</p>
              </div>
            )}
          </section>

          <aside className="gift-finder-eco-note">
            <span><Icon name="leaf" /></span>
            <p><strong>A gentler kind of gifting.</strong> Try a plant from a local grower, reusable wrapping, a handmade treat, or a digital greeting card to keep the celebration thoughtful and low-waste.</p>
          </aside>

          <footer className="gift-finder-footer">
            <span>© Secret Santa, Sorted</span>
            <span>Suggestions are examples, not product listings or purchase links.</span>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default GiftFinderPage
