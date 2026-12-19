import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import DashboardSidebar from '../components/dashboard/DashboardSidebar.jsx'
import Icon from '../components/Icon.jsx'
import { useAssignmentDemo } from '../contexts/useAssignmentDemo.js'
import { useAuth } from '../auth/useAuth.js'
import './Dashboard.css'
import './AssignmentsPage.css'

function MyAssignmentPage() {
  const location = useLocation()
  const { apiRequest } = useAuth()
  const { assignmentPreview } = useAssignmentDemo()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [backendAssignment, setBackendAssignment] = useState(null)
  const [loadedGroupId, setLoadedGroupId] = useState(null)
  const [errorInfo, setErrorInfo] = useState(null)

  const groupId = location.state?.groupId
    || new URLSearchParams(location.search).get('groupId')
  const error = errorInfo?.groupId === groupId ? errorInfo.message : ''
  const loading = Boolean(groupId && loadedGroupId !== groupId && !error)

  useEffect(() => {
    if (!groupId) {
      return undefined
    }

    let active = true
    Promise.all([
      apiRequest(`/groups/${groupId}/assignment`),
      apiRequest(`/groups/${groupId}`),
    ])
      .then(([assignment, group]) => {
        if (!active) return
        setBackendAssignment({
          groupId,
          groupName: group.name,
          recipientName: assignment.recipientName,
          giftBudget: `${group.giftBudget.currency} ${group.giftBudget.minimum} – ${group.giftBudget.maximum}`,
          exchangeDate: group.exchangeDate,
          recipientWishlist: [],
        })
      })
      .catch((requestError) => {
        if (active) {
          setErrorInfo({
            groupId,
            message: requestError.message || 'Your assignment could not be loaded.',
          })
        }
      })
      .finally(() => {
        if (active) setLoadedGroupId(groupId)
      })
    return () => { active = false }
  }, [apiRequest, groupId])

  useEffect(() => {
    if (!sidebarOpen) return undefined

    function closeOnEscape(event) {
      if (event.key === 'Escape') setSidebarOpen(false)
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [sidebarOpen])

  const displayAssignment = (
    backendAssignment?.groupId === groupId ? backendAssignment : null
  ) || assignmentPreview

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
              {loading ? (
                <p className="participant-surprise-intro" role="status">Loading your private assignment…</p>
              ) : error ? (
                <div className="participant-no-assignment" role="alert">
                  <Icon name="lock" />
                  <div><strong>Your assignment is unavailable.</strong><span>{error}</span></div>
                </div>
              ) : displayAssignment ? (
                <>
                  <p className="participant-surprise-intro">
                    You are gifting to someone wonderful in <strong>{displayAssignment.groupName}</strong>.
                  </p>
                  <div className="participant-recipient-card">
                    <span className="participant-recipient-avatar">
                      {displayAssignment.recipientName.charAt(0)}
                    </span>
                    <div>
                      <span>YOU ARE GIFTING TO...</span>
                      <h2>{displayAssignment.recipientName}</h2>
                    </div>
                    <span className="participant-recipient-sparkle" aria-hidden="true">✦</span>
                  </div>
                  <div className="participant-secret-note">
                    <Icon name="lock" />
                    <p>This view shows only the recipient assigned to your authenticated account. No other assignments are displayed.</p>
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

            {displayAssignment && (
              <>
                <div className="participant-assignment-meta">
                  <div>
                    <span><Icon name="budget" /> GIFT BUDGET</span>
                    <strong>{displayAssignment.giftBudget}</strong>
                  </div>
                  <div>
                    <span><Icon name="calendar" /> EXCHANGE DATE</span>
                    <strong>{displayAssignment.exchangeDate}</strong>
                  </div>
                </div>

                <section className="participant-wishlist" aria-labelledby="recipient-wishlist-title">
                  <div className="participant-wishlist-heading">
                    <span><Icon name="heart" /></span>
                    <div>
                      <p>THOUGHTFUL IDEAS</p>
                      <h2 id="recipient-wishlist-title">{displayAssignment.recipientName}'s wishlist</h2>
                    </div>
                  </div>
                  <ul>
                    {displayAssignment.recipientWishlist.map((wish) => (
                      <li key={wish}>
                        <Icon name="sparkle" /> {wish}
                      </li>
                    ))}
                  </ul>
                  <p className="participant-wishlist-disclaimer">
                    {displayAssignment.recipientWishlist.length > 0
                      ? 'Recipient wishlist items.'
                      : 'Wishlist integration is not available in the current backend contract.'}
                  </p>
                </section>
              </>
            )}

            <div className="participant-demo-disclaimer" role="note">
              <Icon name="shield" />
              <p><strong>Private participant view.</strong> The backend returns only your assignment, and this page never requests the complete mapping.</p>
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
