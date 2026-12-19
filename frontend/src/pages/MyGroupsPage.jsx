import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import DashboardSidebar from '../components/dashboard/DashboardSidebar.jsx'
import Icon from '../components/Icon.jsx'
import './Dashboard.css'
import './MyGroupsPage.css'

const demoGroups = [
  {
    id: 'evergreen',
    name: 'Evergreen Exchange',
    description: 'A little holiday tradition with the people who make every season brighter.',
    creator: 'You · demo profile',
    relationship: 'created',
    participants: 8,
    minimumBudget: '$15',
    maximumBudget: '$25',
    date: 'December 20, 2026',
    status: 'upcoming',
    invitationCode: 'SANTA-EVER-26',
    tone: 'pine',
    participantNames: ['You (demo profile)', 'Avery Brooks', 'Jordan Lee', 'Casey Morgan', 'Riley Chen', 'Sam Patel', 'Taylor Woods', 'Quinn Davis'],
  },
  {
    id: 'winter-cabin',
    name: 'Winter Cabin Crew',
    description: 'Warm socks, cozy cocoa, and a thoughtful gift exchange after our cabin weekend.',
    creator: 'Maya Chen',
    relationship: 'joined',
    participants: 6,
    minimumBudget: '$20',
    maximumBudget: '$30',
    date: 'December 22, 2026',
    status: 'upcoming',
    invitationCode: '',
    tone: 'berry',
    participantNames: ['Maya Chen', 'Alex Rivera', 'Jamie Parker', 'Morgan Blake', 'Robin Ellis', 'You (demo profile)'],
  },
  {
    id: 'cocoa-carols',
    name: 'Cocoa & Carols',
    description: 'A cheerful neighborhood exchange with handmade ornaments and plenty of singing.',
    creator: 'Priya Shah',
    relationship: 'joined',
    participants: 5,
    minimumBudget: '$10',
    maximumBudget: '$20',
    date: 'December 12, 2026',
    status: 'completed',
    invitationCode: '',
    tone: 'pine',
    participantNames: ['Priya Shah', 'Noah Kim', 'Emery Jones', 'Sasha Cole', 'You (demo profile)'],
  },
  {
    id: 'family-circle',
    name: 'Family Gift Circle',
    description: 'A simple family tradition that keeps the focus on time together and small surprises.',
    creator: 'You · demo profile',
    relationship: 'created',
    participants: 9,
    minimumBudget: '$25',
    maximumBudget: '$40',
    date: 'December 14, 2026',
    status: 'completed',
    invitationCode: '',
    tone: 'berry',
    participantNames: ['You (demo profile)', 'Jamie Parker', 'Emery Jones', 'Robin Ellis', 'Taylor Woods', 'Avery Brooks', 'Noah Kim', 'Sam Patel', 'Quinn Davis'],
  },
]

const filters = [
  { id: 'all', label: 'All Groups' },
  { id: 'created', label: 'Created by Me' },
  { id: 'joined', label: 'Joined Groups' },
  { id: 'upcoming', label: 'Upcoming Exchanges' },
  { id: 'completed', label: 'Completed Exchanges' },
]

function GroupStatus({ status }) {
  const isUpcoming = status === 'upcoming'
  return (
    <span className={`my-group-status my-group-status-${status}`}>
      <i aria-hidden="true" />
      {isUpcoming ? 'Upcoming' : 'Completed'}
    </span>
  )
}

function GroupCard({ group, onAction, onCopyCode }) {
  return (
    <article className={`my-group-card my-group-card-${group.tone}`}>
      <div className="my-group-card-top">
        <span className="my-group-card-icon"><Icon name="gift" /></span>
        <span className="my-group-demo-tag">SAMPLE DATA</span>
      </div>
      <div className="my-group-card-title-row">
        <h2>{group.name}</h2>
        <GroupStatus status={group.status} />
      </div>
      <p className="my-group-description">{group.description}</p>

      <div className="my-group-creator">
        <span className="my-group-creator-icon"><Icon name="user" /></span>
        <span>Created by <strong>{group.creator}</strong></span>
        <span className={`relationship-label relationship-${group.relationship}`}>
          {group.relationship === 'created' ? 'CREATED BY YOU' : 'JOINED'}
        </span>
      </div>

      <dl className="my-group-details">
        <div>
          <dt><Icon name="people" /> Participants</dt>
          <dd>{group.participants} people</dd>
        </div>
        <div>
          <dt><Icon name="budget" /> Gift budget</dt>
          <dd>{group.minimumBudget} – {group.maximumBudget}</dd>
        </div>
        <div>
          <dt><Icon name="calendar" /> Exchange date</dt>
          <dd>{group.date}</dd>
        </div>
      </dl>

      {group.invitationCode && (
        <div className="my-group-invitation">
          <div>
            <span>INVITATION CODE</span>
            <code>{group.invitationCode}</code>
          </div>
          <button type="button" onClick={() => onCopyCode(group)} aria-label={`Copy invitation code for ${group.name}`}>
            <Icon name="copy" /> Copy
          </button>
        </div>
      )}

      <div className="my-group-actions">
        <button className="my-group-view-button" type="button" onClick={() => onAction('view', group)}>
          View Group <Icon name="arrow" />
        </button>
        <button type="button" onClick={() => onAction('participants', group)}>
          <Icon name="people" /> View Participants
        </button>
        <button className="my-group-leave-button" type="button" onClick={() => onAction('leave', group)}>
          Leave Group
        </button>
      </div>
    </article>
  )
}

function GroupDialog({ dialog, onClose, onConfirmLeave }) {
  if (!dialog) return null

  const { action, group } = dialog
  const title = action === 'view'
    ? group.name
    : action === 'participants'
      ? `${group.name} · Participants`
      : `Leave ${group.name}?`

  return (
    <div className="my-groups-dialog-layer">
      <button
        className="my-groups-dialog-backdrop"
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
      />
      <section className="my-groups-dialog" role="dialog" aria-modal="true" aria-labelledby="my-groups-dialog-title">
        <button className="my-groups-dialog-close" type="button" aria-label="Close dialog" onClick={onClose}>×</button>
        <p className="my-groups-dialog-kicker">SAMPLE GROUP DETAILS</p>
        <h2 id="my-groups-dialog-title">{title}</h2>

        {action === 'view' && (
          <>
            <p className="dialog-group-description">{group.description}</p>
            <div className="dialog-group-meta">
              <span><Icon name="user" /> Created by {group.creator}</span>
              <span><Icon name="people" /> {group.participants} sample participants</span>
              <span><Icon name="budget" /> {group.minimumBudget} – {group.maximumBudget}</span>
              <span><Icon name="calendar" /> {group.date}</span>
            </div>
            <p className="dialog-demo-note">This is fictional sample data. Group details are not loaded from a database.</p>
            <div className="dialog-actions">
              <button className="dialog-secondary-button" type="button" onClick={onClose}>Done</button>
              {group.relationship === 'created' && group.status === 'upcoming' && (
                <Link
                  className="dialog-manage-assignment"
                  to="/assignments"
                  state={{
                    group: {
                      id: group.id,
                      name: group.name,
                      participants: group.participants,
                      minimumBudget: group.minimumBudget,
                      maximumBudget: group.maximumBudget,
                      date: group.date,
                    },
                  }}
                  onClick={onClose}
                >
                  Manage Assignments <Icon name="arrow" />
                </Link>
              )}
            </div>
          </>
        )}

        {action === 'participants' && (
          <>
            <p className="dialog-group-description">Fictional names shown for this groups-list preview.</p>
            <ul className="dialog-participant-list">
              {group.participantNames.map((name, index) => (
                <li key={`${group.id}-${name}`}>
                  <span className="dialog-participant-avatar">{name.charAt(0)}</span>
                  <span>{name}</span>
                  <small>GUEST {String(index + 1).padStart(2, '0')}</small>
                </li>
              ))}
            </ul>
            <p className="dialog-demo-note">Participants are sample data; no real member list is available.</p>
            <button className="dialog-primary-button" type="button" onClick={onClose}>Close List</button>
          </>
        )}

        {action === 'leave' && (
          <>
            <p className="dialog-group-description">
              Leaving groups is not connected yet. Continue only to dismiss this demo prompt; the sample group will remain unchanged.
            </p>
            <div className="dialog-demo-note">No membership or group information will be changed.</div>
            <div className="dialog-actions">
              <button className="dialog-secondary-button" type="button" onClick={onClose}>Keep Group</button>
              <button className="dialog-leave-confirm" type="button" onClick={onConfirmLeave}>Continue (demo only)</button>
            </div>
          </>
        )}
      </section>
    </div>
  )
}

function MyGroupsPage() {
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeFilter, setActiveFilter] = useState('all')
  const [dialog, setDialog] = useState(null)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!sidebarOpen && !dialog) return undefined

    function closeOnEscape(event) {
      if (event.key === 'Escape') {
        setSidebarOpen(false)
        setDialog(null)
      }
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [sidebarOpen, dialog])

  const visibleGroups = demoGroups.filter((group) => {
    if (activeFilter === 'all') return true
    if (activeFilter === 'created' || activeFilter === 'joined') {
      return group.relationship === activeFilter
    }
    return group.status === activeFilter
  })

  async function copyInvitationCode(group) {
    if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
      setNotice(`Clipboard access is unavailable. Select the sample code ${group.invitationCode} to copy it manually.`)
      return
    }

    try {
      await navigator.clipboard.writeText(group.invitationCode)
      setNotice(`Sample invitation code ${group.invitationCode} copied.`)
    } catch {
      setNotice(`Could not access the clipboard. Select the sample code ${group.invitationCode} to copy it manually.`)
    }
  }

  function confirmLeaveDemo() {
    setDialog(null)
    setNotice('Demo only: no group or membership has been changed.')
  }

  function handleSidebarSelect(item) {
    setSidebarOpen(false)
    if (item.target) navigate(`/dashboard#${item.target}`)
  }

  return (
    <div className="dashboard-app my-groups-app">
      {sidebarOpen && (
        <button
          className="dashboard-backdrop"
          type="button"
          aria-label="Close dashboard navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <DashboardSidebar
        activeItem="groups"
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
          <Link className="my-groups-profile-link" to="/dashboard">
            <span><Icon name="user" /></span>
            <small>DEMO PROFILE</small>
            Holiday Guest
          </Link>
        </div>

        <div className="my-groups-content">
          <header className="my-groups-heading">
            <div>
              <p className="my-groups-eyebrow"><Icon name="snowflake" /> GATHER YOUR PEOPLE</p>
              <h1>Your Christmas Circles</h1>
              <p>All your festive celebrations, together in one place.</p>
            </div>
            <Link className="my-groups-create-button" to="/create-group">
              <Icon name="plus" /> Create New Group
            </Link>
          </header>

          <div className="my-groups-demo-banner" role="note">
            <Icon name="sparkle" />
            <p><strong>Sample groups preview</strong> The circles and actions below use fictional demo data and are not saved to an account.</p>
          </div>

          {notice && (
            <div className="my-groups-notice" role="status" aria-live="polite">
              <Icon name="sparkle" />
              <p>{notice}</p>
              <button type="button" aria-label="Dismiss message" onClick={() => setNotice('')}>×</button>
            </div>
          )}

          <nav className="my-groups-filters" aria-label="Filter groups">
            {filters.map((filter) => (
              <button
                type="button"
                key={filter.id}
                className={activeFilter === filter.id ? 'my-groups-filter-active' : ''}
                aria-pressed={activeFilter === filter.id}
                onClick={() => setActiveFilter(filter.id)}
              >
                {filter.label}
                <span>{demoGroups.filter((group) => {
                  if (filter.id === 'all') return true
                  if (filter.id === 'created' || filter.id === 'joined') return group.relationship === filter.id
                  return group.status === filter.id
                }).length}</span>
              </button>
            ))}
          </nav>

          {visibleGroups.length > 0 ? (
            <section className="my-groups-grid" aria-label={`${filters.find((filter) => filter.id === activeFilter)?.label} list`}>
              {visibleGroups.map((group) => (
                <GroupCard
                  group={group}
                  key={group.id}
                  onAction={(action, selectedGroup) => setDialog({ action, group: selectedGroup })}
                  onCopyCode={copyInvitationCode}
                />
              ))}
            </section>
          ) : (
            <section className="my-groups-empty" aria-labelledby="my-groups-empty-title">
              <div className="empty-illustration" aria-hidden="true">
                <span className="empty-illustration-halo" />
                <span className="empty-illustration-tree"><i /><i /><i /><b /></span>
                <span className="empty-illustration-gift"><i /><b /></span>
                <span className="empty-illustration-star">✦</span>
              </div>
              <p className="my-groups-eyebrow">A FRESH PAGE FOR FESTIVE PLANS</p>
              <h2 id="my-groups-empty-title">You haven't joined any Christmas circles yet!</h2>
              <p>Your next favorite holiday tradition could start with a group of your own or an invitation from a friend.</p>
              <div className="my-groups-empty-actions">
                <Link className="my-groups-create-button" to="/create-group">
                  <Icon name="plus" /> Create Group
                </Link>
                <Link className="my-groups-join-button" to="/join-group">
                  <Icon name="people" /> Join a Group
                </Link>
              </div>
            </section>
          )}

          <footer className="my-groups-footer">
            <span>© Secret Santa, Sorted</span>
            <span>All group information shown here is sample data.</span>
          </footer>
        </div>
      </main>

      <GroupDialog
        dialog={dialog}
        onClose={() => setDialog(null)}
        onConfirmLeave={confirmLeaveDemo}
      />
    </div>
  )
}

export default MyGroupsPage
