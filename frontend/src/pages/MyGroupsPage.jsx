import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import DashboardSidebar from '../components/dashboard/DashboardSidebar.jsx'
import Icon from '../components/Icon.jsx'
import { useAuth } from '../auth/useAuth.js'
import './Dashboard.css'
import './MyGroupsPage.css'

function formatAmount(amount, currency) {
  return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(Number(amount))
}

function formatDate(value) {
  return new Date(`${value}T12:00:00`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function mapGroupSummary(group) {
  const currency = group.giftBudget?.currency || 'USD'
  return {
    id: group.groupId,
    name: group.name,
    description: '',
    creator: group.role === 'owner' ? 'You' : 'Group organizer',
    relationship: group.role === 'owner' ? 'created' : 'joined',
    participants: group.memberCount,
    minimumBudget: formatAmount(group.giftBudget?.minimum || 0, currency),
    maximumBudget: formatAmount(group.giftBudget?.maximum || 0, currency),
    minimumAmount: group.giftBudget?.minimum,
    maximumAmount: group.giftBudget?.maximum,
    currency,
    exchangeDate: group.exchangeDate,
    date: formatDate(group.exchangeDate),
    status: group.status,
    tone: group.role === 'owner' ? 'pine' : 'berry',
    participantNames: [],
  }
}

function mapGroupDetails(details) {
  const group = mapGroupSummary(details)
  return {
    ...group,
    description: details.description || '',
    participantNames: (details.members || []).map((member) => member.displayName),
  }
}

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

function GroupCard({ group, onAction }) {
  return (
    <article className={`my-group-card my-group-card-${group.tone}`}>
      <div className="my-group-card-top">
        <span className="my-group-card-icon"><Icon name="gift" /></span>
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

function GroupDialog({ dialog, onClose, onConfirmLeave, onEdit, onSaveUpdate }) {
  const action = dialog?.action
  const group = dialog?.group
  const [editDraft, setEditDraft] = useState({
    name: group?.name || '',
    description: group?.description || '',
    minimum: group?.minimumAmount,
    maximum: group?.maximumAmount,
    exchangeDate: group?.exchangeDate,
  })

  if (!dialog) return null

  const title = action === 'view'
    ? group.name
    : action === 'participants'
      ? `${group.name} · Participants`
      : action === 'edit'
        ? `Edit ${group.name}`
      : `Leave ${group.name}?`

  function updateEditDraft(field, value) {
    setEditDraft((current) => ({ ...current, [field]: value }))
  }

  function saveUpdate(event) {
    event.preventDefault()
    onSaveUpdate(group.id, {
      name: editDraft.name,
      description: editDraft.description,
      giftBudget: {
        currency: group.currency,
        minimum: Number(editDraft.minimum),
        maximum: Number(editDraft.maximum),
      },
      exchangeDate: editDraft.exchangeDate,
    })
  }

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
        <p className="my-groups-dialog-kicker">GROUP DETAILS</p>
        <h2 id="my-groups-dialog-title">{title}</h2>

        {action === 'view' && (
          <>
            <p className="dialog-group-description">{group.description}</p>
            <div className="dialog-group-meta">
              <span><Icon name="user" /> Created by {group.creator}</span>
              <span><Icon name="people" /> {group.participants} participants</span>
              <span><Icon name="budget" /> {group.minimumBudget} – {group.maximumBudget}</span>
              <span><Icon name="calendar" /> {group.date}</span>
            </div>
            <p className="dialog-demo-note">Group details loaded for your authenticated account.</p>
            <div className="dialog-actions">
              <button className="dialog-secondary-button" type="button" onClick={onClose}>Done</button>
              {group.relationship === 'created' && group.status === 'upcoming' && (
                <button
                  className="dialog-secondary-button"
                  type="button"
                  onClick={() => onEdit(group)}
                >
                  Edit Group
                </button>
              )}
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
              {group.relationship === 'joined' && group.status === 'upcoming' && (
                <Link
                  className="dialog-manage-assignment"
                  to="/assignment"
                  state={{ groupId: group.id }}
                  onClick={onClose}
                >
                  View My Assignment <Icon name="arrow" />
                </Link>
              )}
            </div>
          </>
        )}

        {action === 'participants' && (
          <>
            <p className="dialog-group-description">Member names visible to this authenticated group member.</p>
            <ul className="dialog-participant-list">
              {group.participantNames.map((name, index) => (
                <li key={`${group.id}-${name}`}>
                  <span className="dialog-participant-avatar">{name.charAt(0)}</span>
                  <span>{name}</span>
                  <small>GUEST {String(index + 1).padStart(2, '0')}</small>
                </li>
              ))}
            </ul>
            <p className="dialog-demo-note">This member list is loaded from the backend.</p>
            <button className="dialog-primary-button" type="button" onClick={onClose}>Close List</button>
          </>
        )}

        {action === 'leave' && (
          <>
            <p className="dialog-group-description">
              Leave this group? Your membership will be removed from the backend.
            </p>
            <div className="dialog-demo-note">The group itself will not be deleted.</div>
            <div className="dialog-actions">
              <button className="dialog-secondary-button" type="button" onClick={onClose}>Keep Group</button>
              <button className="dialog-leave-confirm" type="button" onClick={onConfirmLeave}>Leave Group</button>
            </div>
          </>
        )}

        {action === 'edit' && (
          <form className="dialog-update-form" onSubmit={saveUpdate}>
            <label htmlFor="edit-group-name">Group name</label>
            <input
              id="edit-group-name"
              value={editDraft.name}
              onChange={(event) => updateEditDraft('name', event.target.value)}
              required
            />
            <label htmlFor="edit-group-description">Description</label>
            <textarea
              id="edit-group-description"
              value={editDraft.description}
              onChange={(event) => updateEditDraft('description', event.target.value)}
            />
            <div className="dialog-update-budget">
              <label htmlFor="edit-group-minimum">Minimum budget</label>
              <input
                id="edit-group-minimum"
                type="number"
                min="0.01"
                step="0.01"
                value={editDraft.minimum}
                onChange={(event) => updateEditDraft('minimum', event.target.value)}
                required
              />
              <label htmlFor="edit-group-maximum">Maximum budget</label>
              <input
                id="edit-group-maximum"
                type="number"
                min="0.01"
                step="0.01"
                value={editDraft.maximum}
                onChange={(event) => updateEditDraft('maximum', event.target.value)}
                required
              />
            </div>
            <label htmlFor="edit-group-date">Exchange date</label>
            <input
              id="edit-group-date"
              type="date"
              value={editDraft.exchangeDate}
              onChange={(event) => updateEditDraft('exchangeDate', event.target.value)}
              required
            />
            <div className="dialog-actions">
              <button className="dialog-secondary-button" type="button" onClick={onClose}>Cancel</button>
              <button className="dialog-primary-button" type="submit">Save Changes</button>
            </div>
          </form>
        )}
      </section>
    </div>
  )
}

function MyGroupsPage() {
  const navigate = useNavigate()
  const { apiRequest, user } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeFilter, setActiveFilter] = useState('all')
  const [dialog, setDialog] = useState(null)
  const [notice, setNotice] = useState('')
  const [groups, setGroups] = useState([])
  const [nextCursor, setNextCursor] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadGroups = useCallback(async (cursor = null) => {
    setLoading(true)
    setError('')
    try {
      const query = cursor
        ? `/groups?limit=20&cursor=${encodeURIComponent(cursor)}`
        : '/groups?limit=20'
      const response = await apiRequest(query)
      const mapped = (response.items || []).map(mapGroupSummary)
      setGroups((current) => cursor ? [...current, ...mapped] : mapped)
      setNextCursor(response.nextCursor || null)
    } catch (requestError) {
      setError(requestError.message || 'Your groups could not be loaded.')
    } finally {
      setLoading(false)
    }
  }, [apiRequest])

  useEffect(() => {
    const timer = window.setTimeout(() => loadGroups(), 0)
    return () => window.clearTimeout(timer)
  }, [loadGroups])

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

  const visibleGroups = groups.filter((group) => {
    if (activeFilter === 'all') return true
    if (activeFilter === 'created' || activeFilter === 'joined') {
      return group.relationship === activeFilter
    }
    return group.status === activeFilter
  })

  async function handleAction(action, group) {
    if (action === 'leave') {
      setDialog({ action, group })
      return
    }
    if (action === 'edit') {
      setDialog({ action, group })
      return
    }

    setLoading(true)
    setError('')
    try {
      const details = await apiRequest(`/groups/${group.id}`)
      setDialog({ action, group: mapGroupDetails(details) })
    } catch (requestError) {
      setError(requestError.message || 'Group details could not be loaded.')
    } finally {
      setLoading(false)
    }
  }

  async function confirmLeave() {
    const groupId = dialog?.group?.id
    if (!groupId) return
    setLoading(true)
    try {
      await apiRequest(`/groups/${groupId}/membership`, { method: 'DELETE' })
      setGroups((current) => current.filter((group) => group.id !== groupId))
      setDialog(null)
      setNotice('Your membership has been removed.')
    } catch (requestError) {
      setError(requestError.message || 'The group could not be left.')
    } finally {
      setLoading(false)
    }
  }

  async function saveGroupUpdate(groupId, body) {
    setLoading(true)
    try {
      const response = await apiRequest(`/groups/${groupId}`, {
        method: 'PUT',
        body,
      })
      const updated = mapGroupDetails(response.group)
      updated.description = response.description || ''
      setGroups((current) => current.map((group) => (
        group.id === groupId ? updated : group
      )))
      setDialog(null)
      setNotice(`${updated.name} has been updated.`)
    } catch (requestError) {
      setError(requestError.message || 'The group could not be updated.')
    } finally {
      setLoading(false)
    }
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
            <small>YOUR PROFILE</small>
            {user?.name || user?.email || 'Holiday Guest'}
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
            <p><strong>Live groups</strong> These circles and actions are loaded from your authenticated account.</p>
          </div>

          {loading && <p className="my-groups-notice" role="status">Loading your groups…</p>}
          {error && <p className="my-groups-notice" role="alert">{error}</p>}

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
                <span>{groups.filter((group) => {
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
                  onAction={handleAction}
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

          {nextCursor && (
            <button
              className="my-groups-create-button"
              type="button"
              onClick={() => loadGroups(nextCursor)}
              disabled={loading}
            >
              Load More Groups
            </button>
          )}

          <footer className="my-groups-footer">
            <span>© Secret Santa, Sorted</span>
            <span>Group information is loaded from the backend.</span>
          </footer>
        </div>
      </main>

      <GroupDialog
        key={`${dialog?.action}-${dialog?.group?.id}`}
        dialog={dialog}
        onClose={() => setDialog(null)}
        onConfirmLeave={confirmLeave}
        onEdit={(group) => setDialog({ action: 'edit', group })}
        onSaveUpdate={saveGroupUpdate}
      />
    </div>
  )
}

export default MyGroupsPage
