import assert from 'node:assert/strict'
import test from 'node:test'
import {
  generateSecretSantaAssignments,
  SecretSantaAssignmentError,
} from '../src/utils/secretSantaAssignment.js'

function makeParticipants(count) {
  return Array.from({ length: count }, (_, index) => ({
    id: `participant-${index + 1}`,
    name: `Guest ${index + 1}`,
    email: `guest${index + 1}@example.test`,
  }))
}

function assertValidDraw(participants, restrictions, assignments) {
  const participantIds = new Set(participants.map((participant) => participant.id))
  const giverIds = assignments.map((assignment) => assignment.giverId)
  const recipientIds = assignments.map((assignment) => assignment.recipientId)
  const blockedPairs = new Set(
    restrictions.map(({ firstId, secondId }) => [firstId, secondId].sort().join('|')),
  )

  assert.equal(assignments.length, participants.length)
  assert.equal(new Set(giverIds).size, participants.length)
  assert.equal(new Set(recipientIds).size, participants.length)
  assert.deepEqual(new Set(giverIds), participantIds)
  assert.deepEqual(new Set(recipientIds), participantIds)

  for (const { giverId, recipientId } of assignments) {
    assert.notEqual(giverId, recipientId)
    assert.equal(participantIds.has(giverId), true)
    assert.equal(participantIds.has(recipientId), true)
    assert.equal(
      blockedPairs.has([giverId, recipientId].sort().join('|')),
      false,
    )
  }
}

test('creates a valid draw for three participants', () => {
  const participants = makeParticipants(3)
  const assignments = generateSecretSantaAssignments(participants)
  assertValidDraw(participants, [], assignments)
})

test('creates valid draws for five and ten participants', () => {
  for (const count of [5, 10]) {
    const participants = makeParticipants(count)
    const assignments = generateSecretSantaAssignments(participants)
    assertValidDraw(participants, [], assignments)
  }
})

test('respects restricted pairs in both directions', () => {
  const participants = makeParticipants(5)
  const restrictions = [
    { firstId: 'participant-1', secondId: 'participant-2' },
    { firstId: 'participant-3', secondId: 'participant-5' },
  ]
  const assignments = generateSecretSantaAssignments(participants, restrictions)

  assertValidDraw(participants, restrictions, assignments)
})

test('reports an impossible draw when Hall constraints prevent a complete matching', () => {
  const participants = makeParticipants(4)
  const restrictions = [
    { firstId: 'participant-1', secondId: 'participant-2' },
    { firstId: 'participant-1', secondId: 'participant-3' },
    { firstId: 'participant-2', secondId: 'participant-3' },
  ]

  assert.throws(
    () => generateSecretSantaAssignments(participants, restrictions),
    (error) =>
      error instanceof SecretSantaAssignmentError &&
      error.code === 'IMPOSSIBLE_ASSIGNMENT',
  )
})

test('rejects groups with fewer than three participants', () => {
  assert.throws(
    () => generateSecretSantaAssignments(makeParticipants(2)),
    (error) => error.code === 'TOO_FEW_PARTICIPANTS',
  )
})

test('rejects duplicate IDs, duplicate emails, and missing information', () => {
  const duplicateIds = makeParticipants(3)
  duplicateIds[2].id = duplicateIds[0].id
  assert.throws(
    () => generateSecretSantaAssignments(duplicateIds),
    (error) => error.code === 'DUPLICATE_PARTICIPANT',
  )

  const duplicateEmails = makeParticipants(3)
  duplicateEmails[2].email = duplicateEmails[0].email.toUpperCase()
  assert.throws(
    () => generateSecretSantaAssignments(duplicateEmails),
    (error) => error.code === 'DUPLICATE_PARTICIPANT',
  )

  const missingInformation = makeParticipants(3)
  missingInformation[1].name = ' '
  assert.throws(
    () => generateSecretSantaAssignments(missingInformation),
    (error) => error.code === 'MISSING_PARTICIPANT_INFORMATION',
  )
})

test('rejects a restriction that refers to an invalid pair', () => {
  assert.throws(
    () =>
      generateSecretSantaAssignments(makeParticipants(3), [
        { firstId: 'participant-1', secondId: 'participant-1' },
      ]),
    (error) => error.code === 'INVALID_RESTRICTION_PAIR',
  )
})

test('supports an injected random source without relying on repeated random retries', () => {
  const participants = makeParticipants(10)
  const assignments = generateSecretSantaAssignments(participants, [], () => 0)
  assertValidDraw(participants, [], assignments)
})
