import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import DashboardSidebar from '../components/dashboard/DashboardSidebar.jsx'
import Icon from '../components/Icon.jsx'
import './Dashboard.css'

const demoGroups = [
  {
    name: 'Evergreen Exchange',
    participants: 8,
    budget: '$25',
    date: 'December 20, 2026',
    tone: 'pine',
  },
  {
    name: 'Winter Cabin Crew',
    participants: 6,
    budget: '$30',
    date: 'December 22, 2026',
    tone: 'berry',
  },
]

const demoWishlist = [
  { icon: 'gift', name: 'A cozy knit scarf', category: 'Something warm' },
  { icon: 'wishlist', name: 'A favorite new book', category: 'For a quiet evening' },
  { icon: 'sparkle', name: 'Hot cocoa set', category: 'A little treat' },
]

const sidebarNotices = {
  logout: 'Authentication is not connected, so there is no active session to log out of.',
}

function SectionHeading({ eyebrow, title, titleId, action }) {
  return (
    <div className="dashboard-section-heading">
      <div>
        <p className="dashboard-eyebrow">{eyebrow}</p>
        <h2 id={titleId}>{title}</h2>
      </div>
      {action}
    </div>
  )
}

function QuickActionCard({ icon, title, description, tone, onClick }) {
  return (
    <button className={`quick-action-card quick-action-${tone}`} type="button" onClick={onClick}>
      <span className="quick-action-icon"><Icon name={icon} /></span>
      <span className="quick-action-copy">
        <strong>{title}</strong>
        <span>{description}</span>
      </span>
      <span className="quick-action-arrow" aria-hidden="true"><Icon name="arrow" /></span>
    </button>
  )
}

function GroupCard({ group, onView }) {
  return (
    <article className={`dashboard-group-card group-card-${group.tone}`}>
      <div className="group-card-head">
        <span className="group-card-icon"><Icon name="gift" /></span>
        <span className="demo-tag">DEMO DATA</span>
      </div>
      <h3>{group.name}</h3>
      <div className="group-card-details">
        <div>
          <span><Icon name="people" /> Participants</span>
          <strong>{group.participants} people</strong>
        </div>
        <div>
          <span><Icon name="budget" /> Gift budget</span>
          <strong>{group.budget}</strong>
        </div>
        <div>
          <span><Icon name="calendar" /> Exchange date</span>
          <strong>{group.date}</strong>
        </div>
      </div>
      <button className="group-view-button" type="button" onClick={() => onView(group.name)}>
        View Group <Icon name="arrow" />
      </button>
    </article>
  )
}

function DashboardPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeItem, setActiveItem] = useState('dashboard')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!sidebarOpen) return undefined

    function closeOnEscape(event) {
      if (event.key === 'Escape') setSidebarOpen(false)
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [sidebarOpen])

  useEffect(() => {
    if (!location.hash) return undefined

    const sectionId = decodeURIComponent(location.hash.slice(1))
    const frameId = window.requestAnimationFrame(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })

    return () => window.cancelAnimationFrame(frameId)
  }, [location.hash])

  function scrollToSection(sectionId) {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function handleSidebarSelect(item) {
    setActiveItem(item.id)
    setSidebarOpen(false)

    if (item.target) {
      scrollToSection(item.target)
      return
    }

    if (item.to) return

    setNotice(sidebarNotices[item.action])
  }

  function showUnavailableMessage(action) {
    setNotice(`${action} is not connected yet. This is a sample dashboard preview.`)
  }

  function handleGroupView(groupName) {
    setNotice(`${groupName} is sample data. Group details are not connected to a database.`)
  }

  return (
    <div className="dashboard-app">
      {sidebarOpen && (
        <button
          className="dashboard-backdrop"
          type="button"
          aria-label="Close dashboard navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <DashboardSidebar
        activeItem={activeItem}
        isOpen={sidebarOpen}
        onSelect={handleSidebarSelect}
      />

      <main className="dashboard-main" id="dashboard">
        <div className="dashboard-topbar" id="profile">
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
          <div className="dashboard-top-actions">
            <button
              className="dashboard-icon-button notification-button"
              type="button"
              aria-label="Notifications, demo preview"
              onClick={() => showUnavailableMessage('Notifications')}
            >
              <Icon name="bell" />
            </button>
            <button
              className="dashboard-profile-chip"
              type="button"
              aria-label="Demo profile"
              onClick={() => setNotice('This profile is sample data. Profile settings are not connected yet.')}
            >
              <span className="dashboard-avatar"><Icon name="user" /></span>
              <span className="profile-label"><small>DEMO PROFILE</small>Holiday Guest</span>
              <Icon className="profile-chevron" name="arrow" />
            </button>
          </div>
        </div>

        <div className="dashboard-content">
          <section className="dashboard-welcome">
            <div className="welcome-copy">
              <p className="welcome-eyebrow"><Icon name="snowflake" /> A little more wonder this Christmas</p>
              <h1>Welcome to Secret Santa, Sorted!</h1>
              <p>
                A little festive cheer, a thoughtful surprise, and your favorite
                people all in one place. Let the holiday magic begin.
              </p>
            </div>
            <div className="welcome-decoration" aria-hidden="true">
              <span className="welcome-glow" />
              <span className="welcome-star star-one">✦</span>
              <span className="welcome-star star-two">✧</span>
              <span className="welcome-tree"><i /><i /><i /><b /></span>
              <span className="welcome-present"><i /><b /></span>
            </div>
          </section>

          <div className="dashboard-demo-banner" role="note">
            <span className="demo-banner-icon"><Icon name="sparkle" /></span>
            <p>
              <strong>Dashboard demo</strong>
              <span>All group, wishlist, and exchange details below are sample data. Actions are not connected to authentication or a database.</span>
            </p>
          </div>

          {notice && (
            <div className="dashboard-notice" role="status" aria-live="polite">
              <Icon name="sparkle" />
              <p>{notice}</p>
              <button type="button" aria-label="Dismiss message" onClick={() => setNotice('')}>×</button>
            </div>
          )}

          <section className="dashboard-section quick-actions-section" aria-labelledby="quick-actions-title">
            <SectionHeading
              eyebrow="MAKE IT MERRY"
              title="Quick Actions"
              titleId="quick-actions-title"
            />
            <div className="quick-actions-grid">
              <QuickActionCard
                icon="gift"
                title="Create a New Group"
                description="Start a little holiday tradition"
                tone="green"
                onClick={() => navigate('/create-group')}
              />
              <QuickActionCard
                icon="people"
                title="Join an Existing Group"
                description="Join your friends in the fun"
                tone="berry"
                onClick={() => navigate('/join-group')}
              />
              <QuickActionCard
                icon="heart"
                title="Manage My Wishlist"
                description="Gather your festive favorites"
                tone="gold"
                onClick={() => navigate('/wishlist')}
              />
              <QuickActionCard
                icon="sparkle"
                title="View My Assignment"
                description="See your private demo reveal"
                tone="pine"
                onClick={() => navigate('/assignment')}
              />
              <QuickActionCard
                icon="leaf"
                title="Find a Thoughtful Gift"
                description="Explore ideas for their interests"
                tone="green"
                onClick={() => navigate('/gift-finder')}
              />
            </div>
          </section>

          <section className="dashboard-section groups-section" id="my-groups" aria-labelledby="groups-title">
            <SectionHeading
              eyebrow="GATHER YOUR PEOPLE"
              title="My Groups"
              titleId="groups-title"
              action={<span className="section-demo-label">SAMPLE GROUPS</span>}
            />
            <div className="groups-grid">
              {demoGroups.map((group) => (
                <GroupCard group={group} key={group.name} onView={handleGroupView} />
              ))}
            </div>
          </section>

          <section className="dashboard-section exchange-section" id="assignment" aria-labelledby="exchange-title">
            <SectionHeading
              eyebrow="MARK THE CALENDAR"
              title="Upcoming Exchange"
              titleId="exchange-title"
              action={<span className="section-demo-label">DEMO EVENT</span>}
            />
            <div className="upcoming-card">
              <div className="upcoming-date-block">
                <span>DEC</span>
                <strong>20</strong>
                <span>2026</span>
              </div>
              <div className="upcoming-copy">
                <p className="upcoming-kicker">EVERGREEN EXCHANGE · SAMPLE</p>
                <h3>A little surprise is on its way</h3>
                <p>Gather with your group for a festive evening of thoughtful gifting.</p>
                <div className="upcoming-meta">
                  <span><Icon name="calendar" /> December 20, 2026</span>
                  <span><Icon name="people" /> 8 sample participants</span>
                </div>
              </div>
              <div className="upcoming-note">
                <span><Icon name="sparkle" /></span>
                <p>No live countdown<br />Sample date only</p>
              </div>
            </div>
          </section>

          <section className="dashboard-section wishlist-section" id="wishlist" aria-labelledby="wishlist-title">
            <SectionHeading
              eyebrow="LITTLE THINGS YOU LOVE"
              title="Wishlist Preview"
              titleId="wishlist-title"
              action={
                <button
                  className="wishlist-manage-button"
                  type="button"
                  onClick={() => navigate('/wishlist')}
                >
                  Manage Wishlist <Icon name="arrow" />
                </button>
              }
            />
            <div className="wishlist-preview-card">
              <div className="wishlist-preview-heading">
                <div className="wishlist-heading-icon"><Icon name="heart" /></div>
                <div>
                  <h3>Favorite gifts</h3>
                  <p>These are sample wishlist ideas, just for the preview.</p>
                </div>
                <span className="demo-tag">DEMO DATA</span>
              </div>
              <div className="wishlist-items">
                {demoWishlist.map((item) => (
                  <div className="wishlist-item" key={item.name}>
                    <span className="wishlist-item-icon"><Icon name={item.icon} /></span>
                    <span><strong>{item.name}</strong><small>{item.category}</small></span>
                    <Icon className="wishlist-item-sparkle" name="sparkle" />
                  </div>
                ))}
              </div>
            </div>
          </section>

          <footer className="dashboard-footer">
            <span>© Secret Santa, Sorted</span>
            <span>Made for a little more Christmas magic <b aria-hidden="true">♥</b></span>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default DashboardPage
