const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export class SecretSantaAssignmentError extends Error {
  constructor(message, code) {
    super(message)
    this.name = 'SecretSantaAssignmentError'
    this.code = code
  }
}

function shuffle(items, random) {
  const shuffled = [...items]

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const value = random()
    if (!Number.isFinite(value) || value < 0 || value >= 1) {
      throw new SecretSantaAssignmentError(
        'The random source must return a number from 0 up to, but not including, 1.',
        'INVALID_RANDOM_SOURCE',
      )
    }

    const swapIndex = Math.floor(value * (index + 1))
    const currentItem = shuffled[index]
    shuffled[index] = shuffled[swapIndex]
    shuffled[swapIndex] = currentItem
  }

  return shuffled
}

function pairKey(firstId, secondId) {
  return [firstId, secondId].sort().join('\u0000')
}

function validateParticipants(participants) {
  if (!Array.isArray(participants) || participants.length < 3) {
    throw new SecretSantaAssignmentError(
      'A Secret Santa exchange needs at least three participants.',
      'TOO_FEW_PARTICIPANTS',
    )
  }

  const participantIds = new Set()
  const participantEmails = new Set()

  for (const [index, participant] of participants.entries()) {
    if (
      !participant ||
      typeof participant.id !== 'string' ||
      !participant.id.trim() ||
      typeof participant.name !== 'string' ||
      !participant.name.trim() ||
      typeof participant.email !== 'string' ||
      !participant.email.trim()
    ) {
      throw new SecretSantaAssignmentError(
        `Participant ${index + 1} is missing a name, email address, or unique ID.`,
        'MISSING_PARTICIPANT_INFORMATION',
      )
    }

    const id = participant.id.trim()
    const email = participant.email.trim().toLowerCase()

    if (!EMAIL_PATTERN.test(email)) {
      throw new SecretSantaAssignmentError(
        `Participant ${index + 1} has an invalid email address.`,
        'INVALID_PARTICIPANT_EMAIL',
      )
    }
    if (participantIds.has(id) || participantEmails.has(email)) {
      throw new SecretSantaAssignmentError(
        'Each participant must have a unique ID and email address.',
        'DUPLICATE_PARTICIPANT',
      )
    }

    participantIds.add(id)
    participantEmails.add(email)
  }

  return participantIds
}

function buildRestrictedPairs(restrictions, participantIds) {
  if (!Array.isArray(restrictions)) {
    throw new SecretSantaAssignmentError(
      'Pairing restrictions must be provided as a list.',
      'INVALID_RESTRICTIONS',
    )
  }

  const blockedPairs = new Set()

  for (const restriction of restrictions) {
    const firstId = restriction?.firstId
    const secondId = restriction?.secondId

    if (
      typeof firstId !== 'string' ||
      typeof secondId !== 'string' ||
      !participantIds.has(firstId) ||
      !participantIds.has(secondId) ||
      firstId === secondId
    ) {
      throw new SecretSantaAssignmentError(
        'Each restriction must contain two different participants in this group.',
        'INVALID_RESTRICTION_PAIR',
      )
    }

    blockedPairs.add(pairKey(firstId, secondId))
  }

  return blockedPairs
}

export function generateSecretSantaAssignments(
  participants,
  restrictions = [],
  random = Math.random,
) {
  if (typeof random !== 'function') {
    throw new SecretSantaAssignmentError(
      'A valid random source is required to shuffle assignments.',
      'INVALID_RANDOM_SOURCE',
    )
  }

  const participantIds = validateParticipants(participants)
  const blockedPairs = buildRestrictedPairs(restrictions, participantIds)
  const ids = participants.map((participant) => participant.id.trim())
  const shuffledGivers = shuffle(ids, random)
  const eligibleRecipients = new Map(
    ids.map((giverId) => [
      giverId,
      shuffle(
        ids.filter(
          (recipientId) =>
            recipientId !== giverId &&
            !blockedPairs.has(pairKey(giverId, recipientId)),
        ),
        random,
      ),
    ]),
  )

  if ([...eligibleRecipients.values()].some((recipients) => recipients.length === 0)) {
    throw new SecretSantaAssignmentError(
      'These pairing restrictions leave at least one participant without an eligible recipient. Adjust the restrictions and try again.',
      'IMPOSSIBLE_ASSIGNMENT',
    )
  }

  const giverByRecipient = new Map()

  function findRecipient(giverId, visitedRecipients) {
    for (const recipientId of eligibleRecipients.get(giverId)) {
      if (visitedRecipients.has(recipientId)) continue
      visitedRecipients.add(recipientId)

      const currentGiver = giverByRecipient.get(recipientId)
      if (!currentGiver || findRecipient(currentGiver, visitedRecipients)) {
        giverByRecipient.set(recipientId, giverId)
        return true
      }
    }

    return false
  }

  for (const giverId of shuffledGivers) {
    if (!findRecipient(giverId, new Set())) {
      throw new SecretSantaAssignmentError(
        'A complete assignment is not possible with these pairing restrictions. Remove one or more restrictions and try again.',
        'IMPOSSIBLE_ASSIGNMENT',
      )
    }
  }

  return [...giverByRecipient.entries()].map(([recipientId, giverId]) => ({
    giverId,
    recipientId,
  }))
}
