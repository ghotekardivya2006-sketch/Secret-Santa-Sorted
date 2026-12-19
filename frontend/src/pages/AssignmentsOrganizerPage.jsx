import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AssignmentRestrictions from '../components/assignments/AssignmentRestrictions.jsx'
import DashboardSidebar from '../components/dashboard/DashboardSidebar.jsx'
import Icon from '../components/Icon.jsx'
import { useAuth } from '../auth/useAuth.js'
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
  id: 'demo-default-evergreen',
  name: 'Evergreen Exchange',
  participantCount: 8,
  giftBudget: '$15 – $25',
  exchangeDate: 'December 20, 2026',
}

function AssignmentOrganizerPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { apiRequest, user } = useAuth()
  const { assignmentPreview, generateDemoDraw, clearDemoDraw } = useAssignmentDemo()
  const routeGroup = location.state?.group
  const groupId = routeGroup?.id || DEFAULT_GROUP.id
  const groupName = routeGroup?.name || DEFAULT_GROUP.name
  const [participantCount, setParticipantCount] = useState(() => (
    PARTICIPANT_COUNT_OPTIONS.includes(routeGroup?.participants)
      ? routeGroup.participants
      : DEFAULT_GROUP.participantCount
  ))
  const [restrictions, setRestrictions] = useState([])
  const [error, setError] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [showGenerationPrompt, setShowGenerationPrompt] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [backendGenerated, setBackendGenerated] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const nextRestrictionId = useRef(1)

  const participants = DEMO_PARTICIPANTS.slice(0, participantCount).map((participant, index) => (
    index === 0
      ? {
          ...participant,
          id: user?.sub || participant.id,
          name: user?.name || participant.name,
          email: user?.email || participant.email,
        }
      : participant
  ))
  const generatedForThisGroup = backendGenerated || assignmentPreview?.groupId === groupId
  const giftBudget = routeGroup?.minimumBudget && routeGroup?.maximumBudget
    ? `${routeGroup.minimumBudget} – ${routeGroup.maximumBudget}`
    : DEFAULT_GROUP.giftBudget
  const exchangeDate = routeGroup?.date || DEFAULT_GROUP.exchangeDate

  useEffect(() => {
    if (!sidebarOpen && !showGenerationPrompt) return undefined

    function closeOnEscape(event) {
      if (event.key === 'Escape') {
        setSidebarOpen(false)
        setShowGenerationPrompt(false)
      }
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [sidebarOpen, showGenerationPrompt])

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

  async function generateAssignments() {
    if (isGenerating) return

    if (generatedForThisGroup) {
      setError('A demo draw has already been generated for this group. Reset it before generating another.')
      return
    }

    setShowGenerationPrompt(false)
    setIsGenerating(true)
    setError('')
    setConfirmation('')
    const group = { id: groupId, name: groupName, giftBudget, exchangeDate }

    try {
      if (routeGroup?.id) {
        const result = await apiRequest(`/groups/${routeGroup.id}/assignments`, {
          method: 'POST',
          body: {
            participants,
            restrictions: restrictions.map(({ firstId, secondId }) => ({
              firstId,
              secondId,
            })),
          },
        })
        setBackendGenerated(true)
        setConfirmation(
          `Assignments were generated for ${result.participantCount} participants. The complete mapping is never displayed.`,
        )
      } else {
        await new Promise((resolve) => window.setTimeout(resolve, 180))
        const result = generateDemoDraw(participants, restrictions, group)
        setConfirmation(
          `A demo draw is ready for ${result.participantCount} participants. The complete assignment list is not displayed.`,
        )
      }
    } catch (generationError) {
      setConfirmation('')
      setError(generationError.message || 'The demo assignments could not be generated. Review the participants and restrictions.')
    } finally {
      setIsGenerating(false)
    }
  }

  function resetAssignments() {
    if (backendGenerated) {
      setError('Backend assignments cannot be reset from this page.')
      return
    }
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
            <p><strong>{routeGroup?.id ? 'Backend-connected' : 'Frontend demo only'}.</strong> The complete assignment mapping is never shown. Only the authenticated participant can retrieve their own recipient.</p>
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
                  disabled={Boolean(generatedForThisGroup || isGenerating)}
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
                disabled={Boolean(generatedForThisGroup || isGenerating)}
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
                ) : isGenerating ? (
                  <button
                    className="assignment-primary-button assignment-generate-button assignment-generating-button"
                    type="button"
                    disabled
                    aria-busy="true"
                  >
                    <span className="assignment-loading-spinner" aria-hidden="true" />
                    Generating assignments…
                  </button>
                ) : (
                  <button
                    className="assignment-primary-button assignment-generate-button"
                    type="button"
                    onClick={() => {
                      setError('')
                      setShowGenerationPrompt(true)
                    }}
                  >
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

      {showGenerationPrompt && (
        <div className="assignment-confirm-dialog-layer">
          <button
            className="assignment-confirm-dialog-backdrop"
            type="button"
            aria-label="Cancel assignment generation"
            onClick={() => setShowGenerationPrompt(false)}
          />
          <section
            className="assignment-confirm-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="assignment-confirm-title"
            aria-describedby="assignment-confirm-description"
          >
            <span className="assignment-confirm-dialog-icon"><Icon name="shuffle" /></span>
            <p className="assignment-eyebrow">READY FOR A LITTLE MAGIC?</p>
            <h2 id="assignment-confirm-title">Generate this group's assignments?</h2>
            <p id="assignment-confirm-description">
              This will create a randomized one-to-one demo draw for {participantCount} fictional participants in {groupName}. Continue?
            </p>
            <div className="assignment-confirm-dialog-actions">
              <button
                className="assignment-confirm-cancel"
                type="button"
                onClick={() => setShowGenerationPrompt(false)}
              >
                Cancel
              </button>
              <button
                className="assignment-primary-button"
                type="button"
                onClick={generateAssignments}
                disabled={isGenerating}
              >
                Confirm &amp; Generate <Icon name="shuffle" />
              </button>
            </div>
            <p className="assignment-confirm-dialog-note">
              Frontend demo only. No assignment is securely stored or privately delivered.
            </p>
          </section>
        </div>
      )}
    </div>
  )
}

export default AssignmentOrganizerPage
