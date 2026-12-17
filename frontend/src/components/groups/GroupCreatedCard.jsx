import { Link } from 'react-router-dom'
import Icon from '../Icon.jsx'

function GroupCreatedCard({ group, copyMessage, onCopy, onCreateAnother }) {
  return (
    <section className="group-created-card" aria-labelledby="group-created-title">
      <div className="created-success-mark"><Icon name="sparkle" /></div>
      <p className="created-kicker">YOUR PREVIEW IS READY</p>
      <h2 id="group-created-title">Your group has been prepared!</h2>
      <p className="created-intro">
        This is a temporary preview for <strong>{group.name}</strong>. It has not
        been saved or sent to anyone.
      </p>

      <div className="invitation-code-card">
        <div className="invitation-code-heading">
          <span><Icon name="gift" /></span>
          <div>
            <p>INVITATION CODE</p>
            <small>Temporary demo code · not a live invite</small>
          </div>
        </div>
        <code className="invitation-code">{group.invitationCode}</code>
        <button className="copy-code-button" type="button" onClick={onCopy}>
          <Icon name="copy" /> Copy Invitation Code
        </button>
        {copyMessage && (
          <p className="copy-code-message" role="status" aria-live="polite">
            {copyMessage}
          </p>
        )}
      </div>

      <div className="created-group-summary">
        <div className="created-summary-item">
          <span><Icon name="people" /> Participants</span>
          <strong>{group.participants.length}</strong>
        </div>
        <div className="created-summary-item">
          <span><Icon name="budget" /> Gift budget</span>
          <strong>{group.minimumBudget} – {group.maximumBudget}</strong>
        </div>
        <div className="created-summary-item">
          <span><Icon name="calendar" /> Exchange date</span>
          <strong>{group.displayDate}</strong>
        </div>
      </div>

      {group.restrictions.length > 0 && (
        <div className="created-restrictions">
          <strong>Pairing restrictions in this preview</strong>
          <ul>
            {group.restrictions.map((pair) => (
              <li key={`${pair.first}-${pair.second}`}>{pair.first} and {pair.second}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="created-data-note" role="note">
        <Icon name="lock" />
        <p>Frontend-only preview. Nothing has been stored in a database, and this code cannot be used to join a real group.</p>
      </div>

      <div className="created-actions">
        <Link className="created-dashboard-button" to="/dashboard">
          Return to Dashboard <Icon name="arrow" />
        </Link>
        <button className="create-another-button" type="button" onClick={onCreateAnother}>
          Create Another Preview
        </button>
      </div>
    </section>
  )
}

export default GroupCreatedCard
