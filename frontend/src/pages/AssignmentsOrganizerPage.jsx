import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AssignmentRestrictions from '../components/assignments/AssignmentRestrictions.jsx'
import DashboardSidebar from '../components/dashboard/DashboardSidebar.jsx'
import Icon from '../components/Icon.jsx'
import { useAssignmentDemo } from '../contexts/useAssignmentDemo.js'
import './Dashboard.css'
import './AssignmentsPage.css'

const DEMO_PARTICIPANTS = [
  {
    id: 'demo-holiday-guest',
    name: 'Holiday Guest',
    email: 'holiday.guest@example.test',
    wishlist: ['A hand-thrown cocoa mug', 'A cozy mystery novel'],
  },
  { id: 'demo-guest-2', name: 'Avery Green', email: 'avery.green@example.test', wishlist: ['A knitted beanie', 'Herbal tea sampler'] },
  { id: 'demo-guest-3', name: 'Blair North', email: 'blair.north@example.test', wishlist: ['A sketchbook', 'Colored pencils'] },
  { id: 'demo-guest-4', name: 'Casey Winter', email: 'casey.winter@example.test', wishlist: ['A puzzle', 'Dark chocolate'] },
  { id: 'demo-guest-5', name: 'Devon Pines', email: 'devon.pines@example.test', wishlist: ['A wool blanket', 'A board game'] },
  { id: 'demo-guest-6', name: 'Emery Frost', email: 'emery.frost@example.test', wishlist: ['A small houseplant', 'A reading light'] },
  { id: 'demo-guest-7', name: 'Finley Snow', email: 'finley.snow@example.test', wishlist: ['A recipe journal', 'A spice set'] },
  { id: 'demo-guest-8', name: 'Harper Bell', email: 'harper.bell@example.test', wishlist: ['A watercolor set', 'A warm scarf'] },
  { id: 'demo-guest-9', name: 'Jules Cedar', email: 'jules.cedar@example.test', wishlist: ['A travel tumbler', 'A pocket notebook'] },
  { id: 'demo-guest-10', name: 'Morgan Vale', email: 'morgan.vale@example.test', wishlist: ['A houseplant pot', 'A craft kit'] },
]

const PARTICIPANT_COUNT_OPTIONS = [3, 5, 8, 9, 10]
const DEFAULT_GROUP = {
  name: 'Evergreen Exchange',
  participantCount: 8,
  giftBudget: '$15 – $25',
  exchangeDate: 'December 20, 2026',
}

function AssignmentOrganizerPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { assignmentPreview, generateDemoDraw, clearDemoDraw } = useAssignmentDemo()
  const routeGroup = location.state?.group
  const groupName = routeGroup?.name || DEFAULT_GROUP.name
  const [participantCount, setParticipantCount] = useState(() => (
    PARTICIPANT_COUNT_OPTIONS.includes(routeGroup?.participants)
      ? routeGroup.participants
      : DEFAULT_GROUP.participantCount
  ))
  const [restrictions, setRestrictions] = useState([])
  const [error, setError] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const nextRestrictionId = useRef(1)

  const participants = DEMO_PARTICIPANTS.slice(0, participantCount)
  const generatedForThisGroup = assignmentPreview?.groupName === groupName
  const giftBudget = routeGroup?.minimumBudget && routeGroup?.maximumBudget
    ? `${routeGroup.minimumBudget} – ${routeGroup.maximumBudget}`
    : DEFAULT_GROUP.giftBudget
  const exchangeDate = routeGroup?.date || DEFAULT_GROUP.exchangeDate

  useEffect(() => {
    if (!sidebarOpen) return undefined

    function closeOnEscape(event) {
      if (event.key === 'Escape') setSidebarOpen(false)
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [sidebarOpen])

  function changeParticipantCount(event) {
    const count = Number(event.target.value)
    const includedIds = new Set(DEMO_PARTICIPANTS.slice(0, count).map((participant) => participant.id))
    setParticipantCount(count)
    setRestrictions((current) => current.filter(
      (restriction) =>
        (!restriction.firstId || includedIds.has(restriction.firstId)) &&
        (!restriction.secondId || includedIds.has(restriction.secondId)),
    ))
    setError('')
  }

  function addRestriction() {
    const id = nextRestrictionId.current
    nextRestrictionId.current += 1
    setRestrictions((current) => [...current, { id, firstId: '', secondId: '' }])
    setError('')
  }

  function changeRestriction(id, field, value) {
    setRestrictions((current) => current.map((restriction) => (
      restriction.id === id ? { ...restriction, [field]: value } : restriction
    )))
    setError('')
  }

  function removeRestriction(id) {
    setRestrictions((current) => current.filter((restriction) => restriction.id !== id))
    setError('')
  }

  function generateAssignments() {
    if (generatedForThisGroup) {
      setError('A demo draw has already been generated for this group. Reset it before generating another.')
      return
    }

    const group = { name: groupName, giftBudget, exchangeDate }

    try {
      const result = generateDemoDraw(participants, restrictions, group)
      setConfirmation(
        `A demo draw is ready for ${result.participantCount} participants. The complete assignment list is not displayed.`,
      )
      setError('')
    } catch (generationError) {
      setConfirmation('')
      setError(generationError.message || 'The demo assignments could not be generated. Review the participants and restrictions.')
    }
  }

  function resetAssignments() {
    clearDemoDraw()
    setConfirmation('')
    setError('')
  }

  function handleSidebarSelect(item) {
    setSidebarOpen(false)
    if (item.target) navigate(`/dashboard#${item.target}`)
  }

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
          <Link className="assignment-back-link" to="/my-groups">
            <Icon name="arrow" /> Back to My Groups
          </Link>
        </div>

        <div className="assignment-content">
          <header className="assignment-page-heading assignment-organizer-hero">
            <div>
              <p className="assignment-eyebrow"><Icon name="sparkle" /> ORGANIZER PREVIEW</p>
              <h1>Make the magic fair.</h1>
              <p>Prepare a balanced Secret Santa draw for your group.</p>
            </div>
            <div className="assignment-hero-art" aria-hidden="true">
              <span className="assignment-hero-halo" />
              <span className="assignment-hero-star">✦</span>
              <span className="assignment-hero-tree"><i /><i /><i /><b /></span>
              <span className="assignment-hero-gift"><i /><b /></span>
            </div>
          </header>

          <div className="assignment-demo-warning" role="note">
            <Icon name="lock" />
            <p><strong>Frontend demo only.</strong> Assignments are generated in this browser session; they are not securely stored or privately delivered. Do not use real participant data.</p>
          </div>

          <section className="assignment-group-summary" aria-label="Group details">
            <div>
              <span><Icon name="gift" /> GROUP</span>
              <strong>{groupName}</strong>
            </div>
            <div>
              <span><Icon name="people" /> PARTICIPANTS</span>
              <strong>{participantCount} sample guests</strong>
            </div>
            <div>
              <span><Icon name="budget" /> GIFT BUDGET</span>
              <strong>{giftBudget}</strong>
            </div>
            <div>
              <span><Icon name="calendar" /> EXCHANGE DATE</span>
              <strong>{exchangeDate}</strong>
            </div>
          </section>

          {error && (
            <div className="assignment-error" role="alert">
              <Icon name="sparkle" />
              <p>{error}</p>
            </div>
          )}

          {confirmation && (
            <div className="assignment-confirmation" role="status" aria-live="polite">
              <Icon name="sparkle" />
              <p>{confirmation}</p>
            </div>
          )}

          <div className="assignment-manager-grid">
            <section className="assignment-panel assignment-participants-panel" aria-labelledby="assignment-participants-title">
              <div className="assignment-panel-heading">
                <span className="assignment-panel-icon"><Icon name="people" /></span>
                <div>
                  <p>THE GUEST LIST</p>
                  <h2 id="assignment-participants-title">Sample participants</h2>
                </div>
              </div>
              <p className="assignment-panel-description">
                Choose a group size to test the random assignment algorithm.
              </p>
              <label className="assignment-count-select">
                <span>Test participants</span>
                <select
                  value={participantCount}
                  onChange={changeParticipantCount}
                  disabled={Boolean(generatedForThisGroup)}
                >
                  {PARTICIPANT_COUNT_OPTIONS.map((count) => (
                    <option value={count} key={count}>{count} participants</option>
                  ))}
                </select>
              </label>
              <ul className="assignment-roster">
                {participants.map((participant, index) => (
                  <li key={participant.id}>
                    <span className="assignment-roster-avatar">{participant.name.charAt(0)}</span>
                    <span>{participant.name}</span>
                    {participant.id === 'demo-holiday-guest' && <small>YOUR DEMO PROFILE</small>}
                    {participant.id !== 'demo-holiday-guest' && (
                      <small>GUEST {String(index).padStart(2, '0')}</small>
                    )}
                  </li>
                ))}
              </ul>
            </section>

            <div className="assignment-control-column">
              <AssignmentRestrictions
                participants={participants}
                restrictions={restrictions}
                onAdd={addRestriction}
                onChange={changeRestriction}
                onRemove={removeRestriction}
              />

              <section className="assignment-panel assignment-generate-panel" aria-labelledby="assignment-generate-title">
                <div className="assignment-panel-heading">
                  <span className="assignment-panel-icon assignment-generate-icon"><Icon name="shuffle" /></span>
                  <div>
                    <p>ONE GIFT EACH</p>
                    <h2 id="assignment-generate-title">Ready for the draw?</h2>
                  </div>
                </div>
                <p className="assignment-panel-description">
                  Each guest gives to one person and receives from one person. Restricted pairs and self-assignments are excluded.
                </p>
                {generatedForThisGroup ? (
                  <div className="assignment-generated-actions">
                    <Link className="assignment-primary-button" to="/assignment">
                      Preview My Participant Assignment <Icon name="arrow" />
                    </Link>
                    <button className="assignment-reset-button" type="button" onClick={resetAssignments}>
                      Reset Demo Draw
                    </button>
                    <p>Repeated draws are disabled until you reset this temporary demo.</p>
                  </div>
                ) : (
                  <button className="assignment-primary-button assignment-generate-button" type="button" onClick={generateAssignments}>
                    <Icon name="shuffle" /> Generate Secret Santa Assignments
                  </button>
                )}
              </section>
            </div>
          </div>

          <footer className="assignment-page-footer">
            <span>© Secret Santa, Sorted</span>
            <span>Organizer controls and participant preview are separate demo views.</span>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default AssignmentOrganizerPage
