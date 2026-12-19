import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { useAuth } from '../auth/useAuth.js'
import './JoinGroupPage.css'

function JoinGroupPage() {
  const { apiRequest } = useAuth()
  const [invitationCode, setInvitationCode] = useState('')
  const [joinedPreview, setJoinedPreview] = useState(false)
  const [joinedGroupName, setJoinedGroupName] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function updateCode(value) {
    setInvitationCode(value)
    setError('')
    setMessage('')
    setJoinedPreview(false)
  }

  async function lookUpGroup(event) {
    event.preventDefault()
    const normalizedCode = invitationCode.trim().toUpperCase().replace(/\s+/g, '')

    if (!normalizedCode) {
      setError('Enter an invitation code to see the group preview.')
      setJoinedPreview(false)
      return
    }

    setIsSubmitting(true)
    setError('')
    setMessage('')
    try {
      const result = await apiRequest('/groups/join', {
        method: 'POST',
        body: { invitationCode: normalizedCode },
      })
      const details = await apiRequest(`/groups/${result.groupId}`)
      setJoinedGroupName(details.name)
      setJoinedPreview(true)
      setMessage(`You joined ${details.name}.`)
    } catch (requestError) {
      setError(requestError.message || 'The invitation could not be used. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function pasteInvitationCode() {
    if (!navigator.clipboard || typeof navigator.clipboard.readText !== 'function') {
      setMessage('Clipboard access is unavailable in this browser. You can type or paste the code into the field.')
      return
    }

    try {
      const pastedCode = await navigator.clipboard.readText()
      if (!pastedCode.trim()) {
        setMessage('Your clipboard is empty. Copy an invitation code first.')
        return
      }
      updateCode(pastedCode)
      setMessage('Code pasted. Select Find Group Preview to continue.')
    } catch {
      setMessage('Could not access the clipboard. You can enter the code manually instead.')
    }
  }

  return (
    <div className="join-group-page">
      <header className="join-page-header">
        <div className="join-header-inner">
          <Link className="join-brand" to="/" aria-label="Secret Santa, Sorted home">
            <span className="join-brand-mark"><Icon name="gift" /></span>
            <span>Secret Santa<span>, Sorted</span></span>
          </Link>
          <Link className="join-dashboard-link" to="/dashboard">
            <Icon name="arrow" /> Back to Dashboard
          </Link>
        </div>
      </header>

      <main>
        <section className="join-hero">
          <div className="join-hero-inner">
            <div className="join-hero-copy">
              <p className="join-eyebrow"><Icon name="snowflake" /> THE BEST TRADITIONS ARE SHARED</p>
              <h1>The More,<br /><em>The Merrier!</em></h1>
              <p className="join-hero-subtitle">
                Join your friends and make this Christmas unforgettable.
              </p>
              <div className="join-hero-note">
                <span><Icon name="sparkle" /></span>
                <p><strong>A real invitation is waiting.</strong> Enter the code shared by your organizer.</p>
              </div>
            </div>

            <div className="join-hero-art" aria-hidden="true">
              <div className="join-art-glow" />
              <span className="join-art-star join-star-one">✦</span>
              <span className="join-art-star join-star-two">✧</span>
              <span className="join-art-snow join-snow-one">❄</span>
              <span className="join-art-snow join-snow-two">❄</span>
              <span className="join-art-tree"><i /><i /><i /><b /></span>
              <span className="join-art-tree join-tree-small"><i /><i /><i /><b /></span>
              <span className="join-art-gift join-gift-red"><i /><b /></span>
              <span className="join-art-gift join-gift-gold"><i /><b /></span>
              <span className="join-art-ground" />
            </div>
          </div>
        </section>

        <section className="join-content-wrap" aria-labelledby="invitation-heading">
          <div className="join-content-grid">
            <div className="join-form-column">
              {joinedPreview ? (
                <section className="join-success-card" aria-labelledby="join-success-title">
                  <span className="join-success-icon"><Icon name="sparkle" /></span>
                  <p className="join-card-kicker">GROUP JOINED</p>
                  <h2 id="join-success-title">The more, the merrier!</h2>
                  <p>
                    You joined <strong>{joinedGroupName}</strong>. Your membership
                    is saved in the backend.
                  </p>
                  <div className="join-success-notice" role="note">
                    <Icon name="lock" />
                    <span>Your membership was created for this authenticated account.</span>
                  </div>
                  <Link className="join-primary-button join-dashboard-button" to="/dashboard">
                    Return to Dashboard <Icon name="arrow" />
                  </Link>
                </section>
              ) : (
                <section className="join-code-card">
                  <div className="join-card-heading">
                    <span className="join-card-icon"><Icon name="gift" /></span>
                    <div>
                      <p className="join-card-kicker">YOUR INVITATION AWAITS</p>
                      <h2 id="invitation-heading">Enter your group code</h2>
                    </div>
                  </div>
                  <p className="join-card-description">
                    Ask your group organizer for their invitation code.
                  </p>

                  <form className="join-code-form" onSubmit={lookUpGroup} noValidate>
                    <label htmlFor="invitation-code">Invitation code</label>
                    <div className={`join-code-input-wrap${error ? ' join-code-invalid' : ''}`}>
                      <span className="join-code-input-icon"><Icon name="lock" /></span>
                      <input
                        id="invitation-code"
                        type="text"
                        value={invitationCode}
                        onChange={(event) => updateCode(event.target.value)}
                        placeholder="e.g. SANTA-DEMO26"
                        autoComplete="off"
                        maxLength={128}
                        aria-invalid={Boolean(error)}
                        aria-describedby={error ? 'invitation-code-error' : 'invitation-code-help'}
                      />
                      <button
                        className="join-paste-button"
                        type="button"
                        onClick={pasteInvitationCode}
                      >
                        <Icon name="clipboard" /> Paste
                      </button>
                    </div>
                    {error && (
                      <p className="join-form-error" id="invitation-code-error" role="alert">
                        {error}
                      </p>
                    )}
                    {message && (
                      <p className="join-form-message" id="invitation-code-help" role="status" aria-live="polite">
                        {message}
                      </p>
                    )}
                    <button className="join-primary-button join-lookup-button" type="submit" disabled={isSubmitting}>
                      {isSubmitting ? 'Joining group…' : 'Join Group'} <Icon name="arrow" />
                    </button>
                  </form>

                  <p className="join-not-connected">
                    <Icon name="lock" /> Invitation codes are checked against the backend.
                  </p>
                </section>
              )}

            </div>

            <aside className="join-how-card" aria-labelledby="how-codes-work">
              <p className="join-card-kicker">A LITTLE GUIDE</p>
              <h2 id="how-codes-work">How invitation codes work</h2>
              <ol className="join-how-steps">
                <li>
                  <span>01</span>
                  <div><strong>Your organizer creates a group</strong><p>A group organizer can share an invitation code with the guests they choose.</p></div>
                </li>
                <li>
                  <span>02</span>
                  <div><strong>Enter the code they shared</strong><p>Use the code from your invitation to find the group details before joining.</p></div>
                </li>
                <li>
                  <span>03</span>
                  <div><strong>Join the celebration</strong><p>In the finished service, the code would connect you to the right exchange.</p></div>
                </li>
              </ol>
              <div className="join-how-demo-note">
                <Icon name="lock" />
                <p><strong>Backend-connected.</strong> Invitation codes are validated for your authenticated account.</p>
              </div>
              <div className="join-create-link">
                <span className="join-create-link-icon"><Icon name="gift" /></span>
                <div>
                  <strong>Hosting your own exchange?</strong>
                  <Link to="/create-group">Create your own group <Icon name="arrow" /></Link>
                </div>
              </div>
            </aside>
          </div>
        </section>
      </main>

      <footer className="join-page-footer">
        <span>© Secret Santa, Sorted</span>
        <Link to="/">Back to Home <Icon name="arrow" /></Link>
      </footer>
    </div>
  )
}

export default JoinGroupPage
