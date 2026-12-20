import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import GroupCreatedCard from '../components/groups/GroupCreatedCard.jsx'
import GroupField from '../components/groups/GroupField.jsx'
import ParticipantsEditor from '../components/groups/ParticipantsEditor.jsx'
import RestrictionsEditor from '../components/groups/RestrictionsEditor.jsx'
import Icon from '../components/Icon.jsx'
import { useAuth } from '../auth/useAuth.js'
import './CreateGroupPage.css'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function makeParticipant(id) {
  return { id, name: '', email: '' }
}

function getLocalDateValue() {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function isValidDateValue(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false

  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  )
}

function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(value))
}

function CreateGroupPage() {
  const { apiRequest } = useAuth()
  const [form, setForm] = useState({
    groupName: '',
    description: '',
    minimumBudget: '',
    maximumBudget: '',
    exchangeDate: '',
  })
  const [participants, setParticipants] = useState([
    makeParticipant(1),
    makeParticipant(2),
    makeParticipant(3),
  ])
  const [restrictions, setRestrictions] = useState([])
  const [errors, setErrors] = useState({})
  const [participantErrors, setParticipantErrors] = useState({})
  const [restrictionErrors, setRestrictionErrors] = useState({})
  const [formMessage, setFormMessage] = useState('')
  const [createdGroup, setCreatedGroup] = useState(null)
  const [copyMessage, setCopyMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const nextParticipantId = useRef(4)
  const nextRestrictionId = useRef(1)

  function updateFormField(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => {
      const next = { ...current, [field]: '' }
      if (field === 'minimumBudget' || field === 'maximumBudget') {
        next.minimumBudget = ''
        next.maximumBudget = ''
      }
      return next
    })
    setFormMessage('')
  }

  function addParticipant() {
    const id = nextParticipantId.current
    nextParticipantId.current += 1
    setParticipants((current) => [...current, makeParticipant(id)])
    setParticipantErrors({})
    setErrors((current) => ({ ...current, participants: '' }))
    setFormMessage('')
  }

  function updateParticipant(id, field, value) {
    setParticipants((current) =>
      current.map((participant) =>
        participant.id === id ? { ...participant, [field]: value } : participant,
      ),
    )
    setParticipantErrors({})
    setErrors((current) => ({ ...current, participants: '' }))
    setFormMessage('')
  }

  function removeParticipant(id) {
    setParticipants((current) => current.filter((participant) => participant.id !== id))
    setRestrictions((current) =>
      current.map((restriction) => ({
        ...restriction,
        first: restriction.first === String(id) ? '' : restriction.first,
        second: restriction.second === String(id) ? '' : restriction.second,
      })),
    )
    setParticipantErrors({})
    setRestrictionErrors({})
    setErrors((current) => ({ ...current, participants: '', restrictions: '' }))
    setFormMessage('')
  }

  function addRestriction() {
    const id = nextRestrictionId.current
    nextRestrictionId.current += 1
    setRestrictions((current) => [...current, { id, first: '', second: '' }])
    setRestrictionErrors({})
    setErrors((current) => ({ ...current, restrictions: '' }))
    setFormMessage('')
  }

  function updateRestriction(id, field, value) {
    setRestrictions((current) =>
      current.map((restriction) =>
        restriction.id === id ? { ...restriction, [field]: value } : restriction,
      ),
    )
    setRestrictionErrors({})
    setErrors((current) => ({ ...current, restrictions: '' }))
    setFormMessage('')
  }

  function removeRestriction(id) {
    setRestrictions((current) => current.filter((restriction) => restriction.id !== id))
    setRestrictionErrors({})
    setErrors((current) => ({ ...current, restrictions: '' }))
    setFormMessage('')
  }

  function validateForm() {
    const nextErrors = {}
    const nextParticipantErrors = {}
    const nextRestrictionErrors = {}
    const seenEmails = new Map()
    const duplicateParticipantIds = new Set()

    if (!form.groupName.trim()) {
      nextErrors.groupName = 'Enter a name for your group.'
    }

    const minimumBudget = Number(form.minimumBudget)
    const maximumBudget = Number(form.maximumBudget)
    const minimumBudgetValid =
      form.minimumBudget.trim() !== '' &&
      Number.isFinite(minimumBudget) &&
      minimumBudget >= 0
    const maximumBudgetValid =
      form.maximumBudget.trim() !== '' &&
      Number.isFinite(maximumBudget) &&
      maximumBudget >= 0

    if (!minimumBudgetValid) {
      nextErrors.minimumBudget = 'Enter a valid minimum budget in Indian rupees (₹0 or more).'
    }
    if (!maximumBudgetValid) {
      nextErrors.maximumBudget = 'Enter a valid maximum budget in Indian rupees (₹0 or more).'
    } else if (minimumBudgetValid && maximumBudget < minimumBudget) {
      nextErrors.maximumBudget = 'Maximum budget cannot be less than the minimum budget.'
    }

    if (!form.exchangeDate) {
      nextErrors.exchangeDate = 'Choose an exchange date.'
    } else if (!isValidDateValue(form.exchangeDate)) {
      nextErrors.exchangeDate = 'Enter a valid exchange date.'
    } else if (form.exchangeDate < getLocalDateValue()) {
      nextErrors.exchangeDate = 'Choose today or a future date.'
    }

    participants.forEach((participant) => {
      const participantError = {}
      const name = participant.name.trim()
      const email = participant.email.trim()

      if (!name) {
        participantError.name = 'Enter this participant’s name.'
      }
      if (!email) {
        participantError.email = 'Enter an email address.'
      } else if (!EMAIL_PATTERN.test(email)) {
        participantError.email = 'Enter a valid email address.'
      } else {
        const normalizedEmail = email.toLowerCase()
        if (seenEmails.has(normalizedEmail)) {
          const previousId = seenEmails.get(normalizedEmail)
          duplicateParticipantIds.add(previousId)
          duplicateParticipantIds.add(participant.id)
          nextParticipantErrors[previousId] = {
            ...nextParticipantErrors[previousId],
            email: 'Each participant must have a unique email address.',
          }
          participantError.email = 'Each participant must have a unique email address.'
        } else {
          seenEmails.set(normalizedEmail, participant.id)
        }
      }

      if (Object.keys(participantError).length > 0) {
        nextParticipantErrors[participant.id] = {
          ...nextParticipantErrors[participant.id],
          ...participantError,
        }
      }
    })

    const validParticipants = participants.filter(
      (participant) =>
        participant.name.trim() &&
        EMAIL_PATTERN.test(participant.email.trim()) &&
        !duplicateParticipantIds.has(participant.id),
    )
    const validParticipantIds = new Set(validParticipants.map((participant) => String(participant.id)))

    if (validParticipants.length < 3) {
      nextErrors.participants = 'Add at least three participants with valid, unique email addresses.'
    }

    const seenPairs = new Set()
    restrictions.forEach((restriction) => {
      if (!restriction.first || !restriction.second) {
        nextRestrictionErrors[restriction.id] = 'Choose both participants, or remove this restriction.'
      } else if (restriction.first === restriction.second) {
        nextRestrictionErrors[restriction.id] = 'Choose two different participants.'
      } else if (
        !validParticipantIds.has(restriction.first) ||
        !validParticipantIds.has(restriction.second)
      ) {
        nextRestrictionErrors[restriction.id] = 'Choose two participants with valid, unique details.'
      } else {
        const pairKey = [restriction.first, restriction.second].sort().join(':')
        if (seenPairs.has(pairKey)) {
          nextRestrictionErrors[restriction.id] = 'This pairing restriction is already listed.'
        } else {
          seenPairs.add(pairKey)
        }
      }
    })

    if (Object.keys(nextRestrictionErrors).length > 0) {
      nextErrors.restrictions = 'Complete or remove each pairing restriction.'
    }

    setErrors(nextErrors)
    setParticipantErrors(nextParticipantErrors)
    setRestrictionErrors(nextRestrictionErrors)
    return Object.keys(nextErrors).length === 0
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormMessage('')

    if (!validateForm()) {
      setFormMessage('Please review the highlighted fields before creating your preview.')
      return
    }

    const participantsById = new Map(
      participants.map((participant) => [String(participant.id), participant.name.trim()]),
    )
    const displayDate = new Date(`${form.exchangeDate}T12:00:00`).toLocaleDateString(
      'en-US',
      { year: 'numeric', month: 'long', day: 'numeric' },
    )

    setIsSubmitting(true)
    try {
      const idempotencyKey = globalThis.crypto?.randomUUID?.()
        || `create-group-${Date.now()}-${Math.random().toString(16).slice(2)}`
      const response = await apiRequest('/groups', {
        method: 'POST',
        body: {
          name: form.groupName.trim(),
          description: form.description.trim(),
          giftBudget: {
            currency: 'INR',
            minimum: Number(form.minimumBudget),
            maximum: Number(form.maximumBudget),
          },
          exchangeDate: form.exchangeDate,
        },
        idempotencyKey,
      })

      setCreatedGroup({
        id: response.group.groupId,
        name: response.group.name,
        description: form.description.trim(),
        minimumBudget: formatCurrency(response.group.giftBudget.minimum),
        maximumBudget: formatCurrency(response.group.giftBudget.maximum),
        displayDate,
        invitationCode: response.invitationCode,
        participants: participants.map((participant) => ({
          name: participant.name.trim(),
          email: participant.email.trim(),
        })),
        restrictions: restrictions.map((restriction) => ({
          first: participantsById.get(restriction.first),
          second: participantsById.get(restriction.second),
        })),
      })
      setFormMessage('')
    } catch (error) {
      setFormMessage(error.message || 'The group could not be created. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function copyInvitationCode() {
    if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
      setCopyMessage('Clipboard access is unavailable here. Select the code above to copy it manually.')
      return
    }

    try {
      await navigator.clipboard.writeText(createdGroup.invitationCode)
      setCopyMessage('Invitation code copied for this session.')
    } catch {
      setCopyMessage('Could not access the clipboard. Select the code above to copy it manually.')
    }
  }

  function startAnotherPreview() {
    setForm({
      groupName: '',
      description: '',
      minimumBudget: '',
      maximumBudget: '',
      exchangeDate: '',
    })
    setParticipants([makeParticipant(1), makeParticipant(2), makeParticipant(3)])
    setRestrictions([])
    setErrors({})
    setParticipantErrors({})
    setRestrictionErrors({})
    setFormMessage('')
    setCopyMessage('')
    setCreatedGroup(null)
    nextParticipantId.current = 4
    nextRestrictionId.current = 1
  }

  const eligibleParticipants = participants.filter(
    (participant) =>
      participant.name.trim() && EMAIL_PATTERN.test(participant.email.trim()),
  )

  return (
    <div className="create-group-page">
      <header className="create-group-header">
        <div className="create-group-header-inner">
          <Link className="create-group-brand" to="/" aria-label="Secret Santa, Sorted home">
            <span className="create-group-brand-mark"><Icon name="gift" /></span>
            <span>Secret Santa<span>, Sorted</span></span>
          </Link>
          <Link className="back-dashboard-link" to="/dashboard">
            <Icon name="arrow" /> Back to Dashboard
          </Link>
        </div>
      </header>

      <main className="create-group-layout">
        <aside className="create-group-intro">
          <p className="create-group-eyebrow"><Icon name="snowflake" /> GATHER YOUR PEOPLE</p>
          <h1>A little planning.<br /><em>A lot of magic.</em></h1>
          <p className="create-group-intro-copy">
            Set the scene for a thoughtful holiday exchange with your favorite
            people. Everything here is a local preview for now.
          </p>
          <div className="create-group-illustration" aria-hidden="true">
            <div className="illustration-halo" />
            <span className="illustration-star star-left">✦</span>
            <span className="illustration-star star-right">✧</span>
            <span className="illustration-tree tree-left"><i /><i /><i /><b /></span>
            <span className="illustration-tree tree-right"><i /><i /><i /><b /></span>
            <span className="illustration-box box-burgundy"><i /><b /></span>
            <span className="illustration-box box-gold"><i /><b /></span>
            <span className="illustration-floor" />
          </div>
          <div className="create-group-demo-note">
            <span><Icon name="sparkle" /></span>
            <p><strong>Demo mode</strong> Group details stay in temporary frontend state and are not saved.</p>
          </div>
        </aside>

        <section className="create-group-workspace" aria-labelledby="create-group-title">
          {createdGroup ? (
            <GroupCreatedCard
              group={createdGroup}
              copyMessage={copyMessage}
              onCopy={copyInvitationCode}
              onCreateAnother={startAnotherPreview}
            />
          ) : (
            <>
              <div className="create-form-heading">
                <div>
                  <p className="form-heading-kicker">MAKE IT A TRADITION</p>
                  <h2 id="create-group-title">Create Your Group</h2>
                  <p>Share a few details to prepare your exchange preview.</p>
                </div>
                <span className="form-demo-tag">FRONTEND PREVIEW</span>
              </div>

              <div className="create-form-demo-banner" role="note">
                <Icon name="lock" />
                <p>No group will be saved or invitations sent. This form only creates a temporary preview in this page.</p>
              </div>

              <form className="create-group-form" onSubmit={handleSubmit} noValidate>
                <section className="group-form-section" aria-labelledby="group-details-heading">
                  <div className="group-section-heading">
                    <div>
                      <p className="group-section-kicker">THE FESTIVE DETAILS</p>
                      <h3 id="group-details-heading">Tell us about your group</h3>
                    </div>
                    <span className="section-step-number">01</span>
                  </div>
                  <GroupField
                    id="groupName"
                    label="Group name"
                    value={form.groupName}
                    onChange={(event) => updateFormField('groupName', event.target.value)}
                    error={errors.groupName}
                    placeholder="e.g. College Friends Christmas 2026"
                    maxLength={70}
                  />
                  <GroupField
                    id="description"
                    label="Group description"
                    type="textarea"
                    value={form.description}
                    onChange={(event) => updateFormField('description', event.target.value)}
                    placeholder="Share a little about your exchange and the people taking part."
                    helperText="Optional · Keep it warm, clear, and festive."
                    maxLength={300}
                    required={false}
                  />
                </section>

                <section className="group-form-section" aria-labelledby="budget-heading">
                  <div className="group-section-heading">
                    <div>
                      <p className="group-section-kicker">A COMFORTABLE RANGE</p>
                      <h3 id="budget-heading">Gift budget in Indian rupees</h3>
                      <p>Set the minimum and maximum spend in Indian rupees (INR).</p>
                    </div>
                    <span className="section-step-number">02</span>
                  </div>
                  <div className="budget-fields">
                    <GroupField
                      id="minimumBudget"
                      label="Minimum budget"
                      type="number"
                      min="0"
                      step="0.01"
                      prefix="₹"
                      value={form.minimumBudget}
                      onChange={(event) => updateFormField('minimumBudget', event.target.value)}
                      error={errors.minimumBudget}
                      placeholder="10.00"
                    />
                    <GroupField
                      id="maximumBudget"
                      label="Maximum budget"
                      type="number"
                      min="0"
                      step="0.01"
                      prefix="₹"
                      value={form.maximumBudget}
                      onChange={(event) => updateFormField('maximumBudget', event.target.value)}
                      error={errors.maximumBudget}
                      placeholder="30.00"
                    />
                  </div>
                </section>

                <section className="group-form-section" aria-labelledby="date-heading">
                  <div className="group-section-heading">
                    <div>
                      <p className="group-section-kicker">MARK THE CALENDAR</p>
                      <h3 id="date-heading">Exchange date</h3>
                      <p>Choose today or a date in the future.</p>
                    </div>
                    <span className="section-step-number">03</span>
                  </div>
                  <GroupField
                    id="exchangeDate"
                    label="Gift exchange date"
                    type="date"
                    min={getLocalDateValue()}
                    value={form.exchangeDate}
                    onChange={(event) => updateFormField('exchangeDate', event.target.value)}
                    error={errors.exchangeDate}
                  />
                </section>

                <ParticipantsEditor
                  participants={participants}
                  errors={participantErrors}
                  countError={errors.participants}
                  onAdd={addParticipant}
                  onChange={updateParticipant}
                  onRemove={removeParticipant}
                />

                <RestrictionsEditor
                  participants={eligibleParticipants}
                  restrictions={restrictions}
                  errors={restrictionErrors}
                  onAdd={addRestriction}
                  onChange={updateRestriction}
                  onRemove={removeRestriction}
                />

                {errors.restrictions && (
                  <p className="group-field-error restrictions-summary-error" role="alert">
                    {errors.restrictions}
                  </p>
                )}
                {formMessage && (
                  <p className="create-form-message" role="alert" aria-live="assertive">
                    <Icon name="sparkle" /> {formMessage}
                  </p>
                )}
                <button className="create-group-submit" type="submit" disabled={isSubmitting}>
                  <Icon name="gift" /> {isSubmitting ? 'Creating group…' : 'Create Group'} <Icon className="submit-arrow" name="arrow" />
                </button>
                <p className="create-submit-note">
                  The group and invitation are saved. Participant names and restrictions remain frontend-only.
                </p>
              </form>
            </>
          )}
        </section>
      </main>

      <footer className="create-group-footer">
        <span>© Secret Santa, Sorted</span>
        <span>Made for a little more Christmas magic <b aria-hidden="true">♥</b></span>
      </footer>
    </div>
  )
}

export default CreateGroupPage
