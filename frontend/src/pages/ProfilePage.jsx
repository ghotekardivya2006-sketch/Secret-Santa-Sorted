import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import DashboardSidebar from '../components/dashboard/DashboardSidebar.jsx'
import Icon from '../components/Icon.jsx'
import { useAuth } from '../auth/useAuth.js'
import './Dashboard.css'
import './ProfilePage.css'

function ProfilePage() {
  const navigate = useNavigate()
  const { user, logout, updateProfile, configurationError } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [name, setName] = useState(user?.name || '')
  const [editing, setEditing] = useState(false)
  const [status, setStatus] = useState(null)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (!sidebarOpen) return undefined
    function closeOnEscape(event) {
      if (event.key === 'Escape') setSidebarOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [sidebarOpen])

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  async function handleSave(event) {
    event.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName) {
      setStatus({ type: 'error', message: 'Enter a display name.' })
      return
    }
    if (configurationError) {
      setStatus({ type: 'error', message: configurationError })
      return
    }

    setIsSaving(true)
    try {
      await updateProfile({ name: trimmedName })
      setEditing(false)
      setStatus({ type: 'success', message: 'Your profile has been updated.' })
    } catch (error) {
      setStatus({
        type: 'error',
        message: error.message || 'Your profile could not be updated.',
      })
    } finally {
      setIsSaving(false)
    }
  }

  function handleSidebarSelect(item) {
    setSidebarOpen(false)
    if (item.target) navigate(`/dashboard#${item.target}`)
  }

  return (
    <div className="dashboard-app profile-app">
      {sidebarOpen && (
        <button
          className="dashboard-backdrop"
          type="button"
          aria-label="Close dashboard navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <DashboardSidebar
        activeItem="profile"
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
          <Link className="profile-back-dashboard" to="/dashboard">
            <Icon name="arrow" /> Back to Dashboard
          </Link>
        </div>

        <div className="profile-content">
          <header className="profile-heading">
            <p className="profile-eyebrow"><Icon name="snowflake" /> YOUR FESTIVE PROFILE</p>
            <h1>Your Christmas account</h1>
            <p>Your authenticated Amplify session is active.</p>
          </header>

          <section className="profile-card" aria-labelledby="profile-card-title">
            <span className="profile-avatar">
              {user?.name ? user.name.charAt(0).toUpperCase() : <Icon name="user" />}
            </span>
            <div>
              <p className="profile-card-kicker">SIGNED IN AS</p>
              <h2 id="profile-card-title">{user?.name || 'Name not provided'}</h2>
              <p>{user?.email || 'Email unavailable'}</p>
            </div>
          </section>

          {configurationError && (
            <p className="profile-status profile-status-error" role="alert">{configurationError}</p>
          )}
          {status && (
            <p className={`profile-status profile-status-${status.type}`} role="status">{status.message}</p>
          )}

          <form className="profile-edit-form" onSubmit={handleSave}>
            <label htmlFor="profile-name">Display name</label>
            <input
              id="profile-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={!editing || isSaving}
              required
            />
            {editing ? (
              <div className="profile-edit-actions">
                <button type="button" onClick={() => {
                  setName(user?.name || '')
                  setEditing(false)
                  setStatus(null)
                }}>Cancel</button>
                <button type="submit" disabled={isSaving || Boolean(configurationError)}>
                  {isSaving ? 'Saving…' : 'Save Changes'}
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => setEditing(true)}>
                <Icon name="edit" /> Edit Profile
              </button>
            )}
          </form>

          <section className="profile-details" aria-label="Account details">
            <div>
              <span>Display name</span>
              <strong>{user?.name || 'Not provided'}</strong>
            </div>
            <div>
              <span>Email address</span>
              <strong>{user?.email || 'Not provided'}</strong>
            </div>
            <div>
              <span>Session</span>
              <strong>Authenticated with Amplify Better Auth</strong>
            </div>
          </section>

          <section className="profile-shortcuts" aria-label="Profile shortcuts">
            <Link to="/groups"><Icon name="gift" /> My Groups</Link>
            <Link to="/wishlist"><Icon name="heart" /> My Wishlist</Link>
            <Link to="/budget"><Icon name="budget" /> Budget Planner</Link>
          </section>

          <button className="profile-logout-button" type="button" onClick={handleLogout}>
            <Icon name="logout" /> Log out
          </button>
        </div>
      </main>
    </div>
  )
}

export default ProfilePage
