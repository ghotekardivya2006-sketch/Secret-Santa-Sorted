import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import DashboardSidebar from '../components/dashboard/DashboardSidebar.jsx'
import Icon from '../components/Icon.jsx'
import { useAssignmentDemo } from '../contexts/useAssignmentDemo.js'
import './Dashboard.css'
import './AssignmentsPage.css'

function MyAssignmentPage() {
  const { assignmentPreview } = useAssignmentDemo()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    if (!sidebarOpen) return undefined

    function closeOnEscape(event) {
      if (event.key === 'Escape') setSidebarOpen(false)
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [sidebarOpen])

  return (
    <div className="dashboard-app assignment-app">
      {sidebarOpen && (
        <button
          className="dashboard-backdrop"
          type="button"
          aria-label="Close dashboard navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <DashboardSidebar
        activeItem="assignment"
        isOpen={sidebarOpen}
        onSelect={() => setSidebarOpen(false)}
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
          <Link className="assignment-back-link" to="/dashboard">
            <Icon name="arrow" /> Back to Dashboard
          </Link>
        </div>

        <div className="assignment-content assignment-participant-content">
          <section className="participant-surprise-card" aria-labelledby="participant-assignment-title">
            <div className="participant-surprise-copy">
              <p className="assignment-eyebrow"><Icon name="snowflake" /> A LITTLE SECRET, JUST FOR YOU</p>
              <h1 id="participant-assignment-title">Your Secret Santa Surprise!</h1>
              {assignmentPreview ? (
                <>
                  <p className="participant-surprise-intro">
                    You are gifting to someone wonderful in <strong>{assignmentPreview.groupName}</strong>.
                  </p>
                  <div className="participant-recipient-card">
                    <span className="participant-recipient-avatar">
                      {assignmentPreview.recipientName.charAt(0)}
                    </span>
                    <div>
                      <span>YOU ARE GIFTING TO...</span>
                      <h2>{assignmentPreview.recipientName}</h2>
                    </div>
                    <span className="participant-recipient-sparkle" aria-hidden="true">✦</span>
                  </div>
                  <div className="participant-secret-note">
                    <Icon name="lock" />
                    <p>This participant preview shows only the recipient assigned to the demo profile. No other assignments are displayed.</p>
                  </div>
                </>
              ) : (
                <>
                  <p className="participant-surprise-intro">
                    Your next thoughtful surprise is waiting to be revealed.
                  </p>
                  <div className="participant-no-assignment" role="status">
                    <Icon name="gift" />
                    <div>
                      <strong>No demo assignment is ready yet.</strong>
                      <span>When an organizer creates the sample draw, the demo participant can preview their own recipient here.</span>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="participant-gift-art" aria-hidden="true">
              <span className="participant-art-halo" />
              <span className="participant-art-star participant-art-star-one">✦</span>
              <span className="participant-art-star participant-art-star-two">✧</span>
              <span className="participant-art-tree"><i /><i /><i /><b /></span>
              <span className="participant-art-present"><i /><b /></span>
              <span className="participant-art-ground" />
            </div>

            {assignmentPreview && (
              <>
                <div className="participant-assignment-meta">
                  <div>
                    <span><Icon name="budget" /> GIFT BUDGET</span>
                    <strong>{assignmentPreview.giftBudget}</strong>
                  </div>
                  <div>
                    <span><Icon name="calendar" /> EXCHANGE DATE</span>
                    <strong>{assignmentPreview.exchangeDate}</strong>
                  </div>
                </div>

                <section className="participant-wishlist" aria-labelledby="recipient-wishlist-title">
                  <div className="participant-wishlist-heading">
                    <span><Icon name="heart" /></span>
                    <div>
                      <p>THOUGHTFUL IDEAS</p>
                      <h2 id="recipient-wishlist-title">{assignmentPreview.recipientName}'s sample wishlist</h2>
                    </div>
                  </div>
                  <ul>
                    {assignmentPreview.recipientWishlist.map((wish) => (
                      <li key={wish}>
                        <Icon name="sparkle" /> {wish}
                      </li>
                    ))}
                  </ul>
                  <p className="participant-wishlist-disclaimer">Fictional wishlist ideas for this frontend demo.</p>
                </section>
              </>
            )}

            <div className="participant-demo-disclaimer" role="note">
              <Icon name="shield" />
              <p><strong>Preview only, not private delivery.</strong> The assignment is temporary client-side demo data. This page does not provide secure storage, authentication, or access control.</p>
            </div>
            <Link className="assignment-dashboard-button" to="/dashboard">
              Return to Dashboard <Icon name="arrow" />
            </Link>
          </section>

          <footer className="assignment-page-footer">
            <span>© Secret Santa, Sorted</span>
            <span>Demo assignments are not stored or privately delivered.</span>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default MyAssignmentPage
