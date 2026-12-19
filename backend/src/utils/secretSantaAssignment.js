const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export class AssignmentError extends Error {
  constructor(message, code) {
    super(message)
    this.name = 'AssignmentError'
    this.code = code
  }
}

function shuffle(items, random) {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const value = random()
    if (!Number.isFinite(value) || value < 0 || value >= 1) {
      throw new AssignmentError('The random source is invalid.', 'INVALID_RANDOM_SOURCE')
    }
    const swapIndex = Math.floor(value * (index + 1))
    ;[result[index], result[swapIndex]] = [result[swapIndex], result[index]]
  }
  return result
}

function pairKey(first, second) {
  return [first, second].sort().join('\u0000')
}

export function generateAssignments(participants, restrictions = [], random = Math.random) {
  if (!Array.isArray(participants) || participants.length < 3) {
    throw new AssignmentError('A Secret Santa exchange needs at least three participants.', 'TOO_FEW_PARTICIPANTS')
  }
  const ids = new Set()
  const emails = new Set()
  participants.forEach((participant, index) => {
    if (!participant
      || typeof participant.id !== 'string' || !participant.id.trim()
      || typeof participant.name !== 'string' || !participant.name.trim()
      || typeof participant.email !== 'string' || !participant.email.trim()) {
      throw new AssignmentError(`Participant ${index + 1} is missing required information.`, 'MISSING_PARTICIPANT_INFORMATION')
    }
    const id = participant.id.trim()
    const email = participant.email.trim().toLowerCase()
    if (ids.has(id) || emails.has(email) || !EMAIL_PATTERN.test(email)) {
      throw new AssignmentError('Participant IDs and emails must be unique and valid.', 'DUPLICATE_PARTICIPANT')
    }
    ids.add(id)
    emails.add(email)
  })

  const blocked = new Set()
  if (!Array.isArray(restrictions)) {
    throw new AssignmentError('Restrictions must be a list.', 'INVALID_RESTRICTIONS')
  }
  restrictions.forEach((restriction) => {
    const first = restriction?.firstId
    const second = restriction?.secondId
    if (typeof first !== 'string' || typeof second !== 'string'
      || first === second || !ids.has(first) || !ids.has(second)) {
      throw new AssignmentError('A restriction must contain two different valid participants.', 'INVALID_RESTRICTION_PAIR')
    }
    blocked.add(pairKey(first, second))
  })

  const participantIds = participants.map((participant) => participant.id.trim())
  const eligible = new Map(participantIds.map((giver) => [
    giver,
    shuffle(participantIds.filter((recipient) =>
      recipient !== giver && !blocked.has(pairKey(giver, recipient))), random),
  ]))
  if ([...eligible.values()].some((recipients) => recipients.length === 0)) {
    throw new AssignmentError('The restrictions leave a participant without a recipient.', 'IMPOSSIBLE_ASSIGNMENT')
  }

  const giverByRecipient = new Map()
  function find(giver, visited) {
    for (const recipient of eligible.get(giver)) {
      if (visited.has(recipient)) continue
      visited.add(recipient)
      const currentGiver = giverByRecipient.get(recipient)
      if (!currentGiver || find(currentGiver, visited)) {
        giverByRecipient.set(recipient, giver)
        return true
      }
    }
    return false
  }
  for (const giver of shuffle(participantIds, random)) {
    if (!find(giver, new Set())) {
      throw new AssignmentError('No complete assignment exists with these restrictions.', 'IMPOSSIBLE_ASSIGNMENT')
    }
  }
  return [...giverByRecipient.entries()].map(([recipientId, giverId]) => ({
    giverId,
    recipientId,
  }))
}
