import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import {
  BatchGetCommand,
  GetCommand,
  QueryCommand,
  TransactWriteCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb'
import { handler as healthCheck } from '../src/handlers/health.js'
import { createCreateGroupHandler } from '../src/handlers/createGroup.js'
import { createAssignmentHandlerFactory } from '../src/handlers/assignmentHandlers.js'
import { createGroupHandlerFactory } from '../src/handlers/groupHandlers.js'
import {
  AssignmentError,
  generateAssignments,
} from '../src/utils/secretSantaAssignment.js'

const FIXED_NOW = new Date('2026-12-19T10:30:00.000Z')
const VALID_REQUEST = {
  name: 'Friends Exchange',
  description: 'A festive gift exchange',
  giftBudget: { currency: 'INR', minimum: 500, maximum: 1500 },
  exchangeDate: '2026-12-24',
}

function event(overrides = {}) {
  return {
    body: JSON.stringify(VALID_REQUEST),
    headers: {},
    requestContext: { authorizer: { claims: { sub: 'user-1', name: 'User One' } } },
    ...overrides,
  }
}

function mockClient(responses = []) {
  const calls = []
  return {
    calls,
    async send(command) {
      calls.push(command)
      const response = responses.shift()
      if (response instanceof Error) throw response
      if (typeof response === 'function') return response(command)
      return response || {}
    },
  }
}

test('health handler responds without claiming database connectivity', async () => {
  const response = await healthCheck()
  assert.equal(response.statusCode, 200)
  assert.deepEqual(JSON.parse(response.body), {
    status: 'ok',
    service: 'secret-santa-api',
  })
})

test('create group writes three records atomically with invitation defaults', async () => {
  const client = mockClient()
  const handler = createCreateGroupHandler({
    docClient: client,
    tableName: 'test-table',
    newGroupId: () => 'group-1',
    newInvitationCode: () => 'one-time-code',
    now: () => FIXED_NOW,
    logger: { error() {} },
  })

  const response = await handler(event())
  assert.equal(response.statusCode, 201)
  assert.equal(client.calls.length, 1)
  assert.ok(client.calls[0] instanceof TransactWriteCommand)
  const puts = client.calls[0].input.TransactItems.map(({ Put }) => Put)
  const [group, membership, invitation] = puts.map(({ Item }) => Item)
  assert.equal(group.PK, 'GROUP#group-1')
  assert.equal(membership.SK, 'MEMBER#user-1')
  assert.equal(invitation.maxUses, 100)
  assert.equal(invitation.useCount, 0)
  assert.equal(invitation.expiresAt, Math.ceil(Date.parse('2026-12-25T00:00:00.000Z') / 1000))
  assert.equal(invitation.PK, `INVITE#${createHash('sha256').update('one-time-code').digest('hex')}`)
  assert.equal(JSON.stringify(puts).includes('one-time-code'), false)
})

test('create group validates Unicode character limits', async () => {
  const client = mockClient()
  const handler = createCreateGroupHandler({
    docClient: client,
    tableName: 'test-table',
    now: () => FIXED_NOW,
    logger: { error() {} },
  })
  const unicodeName = '🎄'.repeat(70)
  const response = await handler(event({
    body: JSON.stringify({ ...VALID_REQUEST, name: unicodeName }),
  }))
  assert.equal(response.statusCode, 201)
  assert.equal(client.calls.length, 1)

  const tooLong = '🎄'.repeat(71)
  const rejected = await handler(event({
    body: JSON.stringify({ ...VALID_REQUEST, name: tooLong }),
  }))
  assert.equal(rejected.statusCode, 400)
})

test('create group validates invitation expiry and max uses', async () => {
  const client = mockClient()
  const handler = createCreateGroupHandler({
    docClient: client,
    tableName: 'test-table',
    now: () => FIXED_NOW,
    logger: { error() {} },
  })
  const invalidExpiry = await handler(event({
    body: JSON.stringify({
      ...VALID_REQUEST,
      invitationSettings: { expiresAt: '2026-12-19T10:30:00.000Z' },
    }),
  }))
  assert.equal(invalidExpiry.statusCode, 400)
  const invalidLimit = await handler(event({
    body: JSON.stringify({
      ...VALID_REQUEST,
      invitationSettings: { maxUses: 0 },
    }),
  }))
  assert.equal(invalidLimit.statusCode, 400)
  assert.equal(client.calls.length, 0)
})

test('create group stores custom invitation expiry and use limit', async () => {
  const client = mockClient()
  const handler = createCreateGroupHandler({
    docClient: client,
    tableName: 'test-table',
    newGroupId: () => 'group-custom',
    newInvitationCode: () => 'custom-code',
    now: () => FIXED_NOW,
    logger: { error() {} },
  })
  const response = await handler(event({
    body: JSON.stringify({
      ...VALID_REQUEST,
      invitationSettings: {
        expiresAt: '2026-12-30T12:00:00.000Z',
        maxUses: 5,
      },
    }),
  }))
  assert.equal(response.statusCode, 201)
  const invitation = client.calls[0].input.TransactItems[2].Put.Item
  assert.equal(invitation.expiresAt, Math.ceil(Date.parse('2026-12-30T12:00:00.000Z') / 1000))
  assert.equal(invitation.maxUses, 5)
  assert.equal(invitation.useCount, 0)
})

test('create group distinguishes identifier conflicts from non-conflict transaction failures', async () => {
  const conflict = Object.assign(
    new Error('cancelled'),
    {
      name: 'TransactionCanceledException',
      CancellationReasons: [
        { Code: 'ConditionalCheckFailed' },
        { Code: 'None' },
        { Code: 'None' },
      ],
    },
  )
  const conflictClient = mockClient([conflict])
  const conflictHandler = createCreateGroupHandler({
    docClient: conflictClient,
    tableName: 'test-table',
    now: () => FIXED_NOW,
    logger: { error() {} },
  })
  assert.equal((await conflictHandler(event())).statusCode, 409)

  const serverFailure = Object.assign(
    new Error('cancelled'),
    {
      name: 'TransactionCanceledException',
      CancellationReasons: [
        { Code: 'ValidationError' },
        { Code: 'None' },
        { Code: 'None' },
      ],
    },
  )
  const failureClient = mockClient([serverFailure])
  const failureHandler = createCreateGroupHandler({
    docClient: failureClient,
    tableName: 'test-table',
    now: () => FIXED_NOW,
    logger: { error() {} },
  })
  assert.equal((await failureHandler(event())).statusCode, 500)
})

test('create group prevents repeated idempotent requests and rejects reused keys with different input', async () => {
  const canonical = {
    name: 'Friends Exchange',
    description: 'A festive gift exchange',
    giftBudget: { currency: 'INR', minimum: 500, maximum: 1500 },
    exchangeDate: '2026-12-24',
    invitationSettings: {
      expiresAt: '2026-12-25T00:00:00.000Z',
      maxUses: 100,
    },
  }
  const fingerprint = createHash('sha256').update(JSON.stringify(canonical)).digest('hex')
  const prior = {
    Item: {
      requestFingerprint: fingerprint,
      groupId: 'existing',
      expiresAt: Math.floor(FIXED_NOW.getTime() / 1000) + 100,
    },
  }
  const client = mockClient([prior])
  const handler = createCreateGroupHandler({
    docClient: client,
    tableName: 'test-table',
    now: () => FIXED_NOW,
    logger: { error() {} },
  })
  const retry = await handler(event({
    headers: { 'Idempotency-Key': 'retry-key' },
  }))
  assert.equal(retry.statusCode, 409)
  assert.equal(JSON.parse(retry.body).error.code, 'IDEMPOTENCY_ALREADY_PROCESSED')
  assert.equal(client.calls.length, 1)
  assert.ok(client.calls[0] instanceof GetCommand)

  const mismatchClient = mockClient([{
    Item: {
      ...prior.Item,
      requestFingerprint: 'different',
    },
  }])
  const mismatchHandler = createCreateGroupHandler({
    docClient: mismatchClient,
    tableName: 'test-table',
    now: () => FIXED_NOW,
    logger: { error() {} },
  })
  const mismatch = await mismatchHandler(event({
    headers: { 'Idempotency-Key': 'retry-key' },
  }))
  assert.equal(mismatch.statusCode, 409)
  assert.equal(JSON.parse(mismatch.body).error.code, 'IDEMPOTENCY_KEY_REUSED')
})

test('first idempotent create stores fingerprint and group ID without the raw invitation code', async () => {
  const client = mockClient([{}, {}])
  const handler = createCreateGroupHandler({
    docClient: client,
    tableName: 'test-table',
    newGroupId: () => 'group-idempotent',
    newInvitationCode: () => 'raw-code-must-not-be-stored',
    now: () => FIXED_NOW,
    logger: { error() {} },
  })
  const response = await handler(event({
    headers: { 'Idempotency-Key': 'first-request' },
  }))
  assert.equal(response.statusCode, 201)
  assert.equal(client.calls.length, 2)
  const idempotencyItem = client.calls[1].input.TransactItems[3].Put.Item
  assert.equal(idempotencyItem.groupId, 'group-idempotent')
  assert.equal(idempotencyItem.responseBody, undefined)
  assert.equal(JSON.stringify(idempotencyItem).includes('raw-code-must-not-be-stored'), false)
})

test('concurrent idempotent create requests do not create duplicates', async () => {
  const canonical = {
    name: 'Friends Exchange',
    description: 'A festive gift exchange',
    giftBudget: { currency: 'INR', minimum: 500, maximum: 1500 },
    exchangeDate: '2026-12-24',
    invitationSettings: {
      expiresAt: '2026-12-25T00:00:00.000Z',
      maxUses: 100,
    },
  }
  const fingerprint = createHash('sha256').update(JSON.stringify(canonical)).digest('hex')
  const cancellation = Object.assign(new Error('cancelled'), {
    name: 'TransactionCanceledException',
    CancellationReasons: [
      { Code: 'None' },
      { Code: 'None' },
      { Code: 'None' },
      { Code: 'ConditionalCheckFailed' },
    ],
  })
  const prior = {
    Item: {
      requestFingerprint: fingerprint,
      groupId: 'concurrent-group',
      expiresAt: Math.floor(FIXED_NOW.getTime() / 1000) + 100,
    },
  }
  const client = mockClient([{}, cancellation, prior])
  const handler = createCreateGroupHandler({
    docClient: client,
    tableName: 'test-table',
    now: () => FIXED_NOW,
    logger: { error() {} },
  })
  const response = await handler(event({
    headers: { 'Idempotency-Key': 'concurrent-key' },
  }))
  assert.equal(response.statusCode, 409)
  assert.equal(JSON.parse(response.body).error.code, 'IDEMPOTENCY_ALREADY_PROCESSED')
  assert.equal(client.calls.length, 3)
  assert.ok(client.calls[1] instanceof TransactWriteCommand)
  assert.ok(client.calls[2] instanceof GetCommand)
})

test('join group validates invitation and creates membership transactionally', async () => {
  const client = mockClient([
    {
      Item: {
        groupId: 'group-1',
        status: 'active',
        expiresAt: Math.floor(FIXED_NOW.getTime() / 1000) + 100,
        maxUses: 100,
        useCount: 0,
      },
    },
    {},
  ])
  const handlers = createGroupHandlerFactory({
    docClient: client,
    tableName: 'test-table',
    now: () => FIXED_NOW,
    logger: { error() {} },
  })
  const response = await handlers.joinGroup(event({
    body: JSON.stringify({ invitationCode: 'SANTA-CODE-1234' }),
  }))
  assert.equal(response.statusCode, 200)
  assert.equal(client.calls.length, 2)
  assert.ok(client.calls[1] instanceof TransactWriteCommand)
  assert.equal(client.calls[1].input.TransactItems.length, 2)
})

test('join group rejects expired invitations', async () => {
  const client = mockClient([{
    Item: {
      groupId: 'group-1',
      status: 'active',
      expiresAt: Math.floor(FIXED_NOW.getTime() / 1000) - 1,
      maxUses: 100,
      useCount: 0,
    },
  }])
  const handlers = createGroupHandlerFactory({
    docClient: client,
    tableName: 'test-table',
    now: () => FIXED_NOW,
    logger: { error() {} },
  })
  const response = await handlers.joinGroup(event({
    body: JSON.stringify({ invitationCode: 'SANTA-CODE-1234' }),
  }))
  assert.equal(response.statusCode, 404)
  assert.equal(client.calls.length, 1)
})

test('list groups supports pagination and only returns caller memberships', async () => {
  const client = mockClient([
    {
      Items: [{ groupId: 'group-1', role: 'owner' }],
      LastEvaluatedKey: { GSI1PK: 'USER#user-1', GSI1SK: 'GROUP#group-1' },
    },
    {
      Responses: {
        'test-table': [{
          groupId: 'group-1',
          name: 'Friends',
          memberCount: 1,
          giftBudget: { currency: 'INR', minimum: 500, maximum: 1500 },
          exchangeDate: '2026-12-24',
          status: 'upcoming',
          createdAt: FIXED_NOW.toISOString(),
        }],
      },
    },
  ])
  const handlers = createGroupHandlerFactory({
    docClient: client,
    tableName: 'test-table',
    now: () => FIXED_NOW,
    logger: { error() {} },
  })
  const response = await handlers.getUserGroups(event({
    queryStringParameters: { limit: '20' },
  }))
  assert.equal(response.statusCode, 200)
  const body = JSON.parse(response.body)
  assert.equal(body.items.length, 1)
  assert.equal(body.items[0].role, 'owner')
  assert.equal(typeof body.nextCursor, 'string')
  assert.ok(client.calls[0] instanceof QueryCommand)
  assert.ok(client.calls[1] instanceof BatchGetCommand)
})

test('group details checks membership before returning details', async () => {
  const client = mockClient([
    { Item: { role: 'member', displayName: 'User One' } },
    {
      Item: {
        groupId: 'group-1',
        name: 'Friends',
        description: 'Hello',
        memberCount: 2,
        giftBudget: { currency: 'INR', minimum: 500, maximum: 1500 },
        exchangeDate: '2026-12-24',
        status: 'upcoming',
        createdAt: FIXED_NOW.toISOString(),
      },
    },
    {
      Items: [
        { entityType: 'GROUP_MEMBERSHIP', displayName: 'User One', role: 'member' },
        { entityType: 'GROUP_MEMBERSHIP', displayName: 'User Two', role: 'owner' },
      ],
    },
  ])
  const handlers = createGroupHandlerFactory({
    docClient: client,
    tableName: 'test-table',
    now: () => FIXED_NOW,
    logger: { error() {} },
  })
  const response = await handlers.getGroupDetails(event({
    pathParameters: { groupId: 'group-1' },
  }))
  assert.equal(response.statusCode, 200)
  assert.equal(JSON.parse(response.body).members.length, 2)
})

test('update group permits only the organizer', async () => {
  const client = mockClient([
    { Item: { role: 'member' } },
  ])
  const handlers = createGroupHandlerFactory({
    docClient: client,
    tableName: 'test-table',
    now: () => FIXED_NOW,
    logger: { error() {} },
  })
  const response = await handlers.updateGroup(event({
    pathParameters: { groupId: 'group-1' },
  }))
  assert.equal(response.statusCode, 403)
  assert.equal(client.calls.length, 1)
})

test('update group allows the organizer and writes canonical budget values', async () => {
  const client = mockClient([
    { Item: { role: 'owner' } },
    {
      Item: {
        groupId: 'group-1',
        name: 'Old',
        memberCount: 2,
        giftBudget: { currency: 'INR', minimum: 100, maximum: 200 },
        exchangeDate: '2026-12-24',
        status: 'upcoming',
        createdAt: FIXED_NOW.toISOString(),
      },
    },
    {
      Attributes: {
        groupId: 'group-1',
        name: 'Updated',
        description: 'Updated description',
        memberCount: 2,
        giftBudget: { currency: 'INR', minimum: 500, maximum: 1500 },
        exchangeDate: '2026-12-24',
        status: 'upcoming',
        createdAt: FIXED_NOW.toISOString(),
      },
    },
  ])
  const handlers = createGroupHandlerFactory({
    docClient: client,
    tableName: 'test-table',
    now: () => FIXED_NOW,
    logger: { error() {} },
  })
  const response = await handlers.updateGroup(event({
    pathParameters: { groupId: 'group-1' },
    body: JSON.stringify({
      name: 'Updated',
      description: 'Updated description',
      giftBudget: { currency: 'INR', minimum: 500, maximum: 1500, ignored: true },
      exchangeDate: '2026-12-24',
    }),
  }))
  assert.equal(response.statusCode, 200)
  assert.ok(client.calls[2] instanceof UpdateCommand)
  assert.deepEqual(
    client.calls[2].input.ExpressionAttributeValues[':budget'],
    { currency: 'INR', minimum: 500, maximum: 1500 },
  )
})

test('leave group blocks organizer and removes member transactionally', async () => {
  const ownerClient = mockClient([{ Item: { role: 'owner' } }])
  const ownerHandlers = createGroupHandlerFactory({
    docClient: ownerClient,
    tableName: 'test-table',
    now: () => FIXED_NOW,
    logger: { error() {} },
  })
  assert.equal((await ownerHandlers.leaveGroup(event({
    pathParameters: { groupId: 'group-1' },
  }))).statusCode, 409)

  const memberClient = mockClient([{ Item: { role: 'member' } }, {}])
  const memberHandlers = createGroupHandlerFactory({
    docClient: memberClient,
    tableName: 'test-table',
    now: () => FIXED_NOW,
    logger: { error() {} },
  })
  const response = await memberHandlers.leaveGroup(event({
    pathParameters: { groupId: 'group-1' },
  }))
  assert.equal(response.statusCode, 200)
  assert.ok(memberClient.calls[1] instanceof TransactWriteCommand)
})

test('dashboard stats aggregates only caller memberships', async () => {
  const client = mockClient([
    {
      Items: [
        { groupId: 'group-1', role: 'owner' },
        { groupId: 'group-2', role: 'member' },
      ],
    },
    {
      Responses: {
        'test-table': [
          { groupId: 'group-1', status: 'upcoming' },
          { groupId: 'group-2', status: 'completed' },
        ],
      },
    },
  ])
  const handlers = createGroupHandlerFactory({
    docClient: client,
    tableName: 'test-table',
    now: () => FIXED_NOW,
    logger: { error() {} },
  })
  const response = await handlers.dashboardStats(event())
  assert.equal(response.statusCode, 200)
  assert.deepEqual(JSON.parse(response.body), {
    totalGroups: 2,
    createdByMe: 1,
    joinedGroups: 1,
    upcomingExchanges: 1,
    completedExchanges: 1,
  })
})

test('dashboard stats follows GSI pagination', async () => {
  const client = mockClient([
    {
      Items: [{ groupId: 'group-1', role: 'owner' }],
      LastEvaluatedKey: { GSI1PK: 'USER#user-1', GSI1SK: 'GROUP#group-1' },
    },
    {
      Items: [{ groupId: 'group-2', role: 'member' }],
    },
    {
      Responses: {
        'test-table': [
          { groupId: 'group-1', status: 'upcoming' },
          { groupId: 'group-2', status: 'completed' },
        ],
      },
    },
  ])
  const handlers = createGroupHandlerFactory({
    docClient: client,
    tableName: 'test-table',
    now: () => FIXED_NOW,
    logger: { error() {} },
  })
  const response = await handlers.dashboardStats(event())
  assert.equal(response.statusCode, 200)
  assert.equal(JSON.parse(response.body).totalGroups, 2)
  assert.equal(client.calls.filter((call) => call instanceof QueryCommand).length, 2)
})

test('participant assignment endpoint returns only the caller assignment', async () => {
  const client = mockClient([
    { Item: { role: 'member' } },
    { Item: { recipientId: 'recipient-1', recipientName: 'Recipient One' } },
  ])
  const handlers = createGroupHandlerFactory({
    docClient: client,
    tableName: 'test-table',
    now: () => FIXED_NOW,
    logger: { error() {} },
  })
  const response = await handlers.getMyAssignment(event({
    pathParameters: { groupId: 'group-1' },
  }))
  assert.equal(response.statusCode, 200)
  assert.deepEqual(JSON.parse(response.body), {
    groupId: 'group-1',
    recipientId: 'recipient-1',
    recipientName: 'Recipient One',
  })
  assert.equal(JSON.stringify(response.body).includes('ASSIGNMENT#'), false)
})

test('assignment algorithm creates valid draws for 3, 5 and 10 participants', () => {
  for (const count of [3, 5, 10]) {
    const participants = Array.from({ length: count }, (_, index) => ({
      id: `p-${index}`,
      name: `Guest ${index}`,
      email: `guest${index}@example.test`,
    }))
    const assignments = generateAssignments(participants, [], () => 0)
    assert.equal(assignments.length, count)
    assert.equal(new Set(assignments.map((item) => item.giverId)).size, count)
    assert.equal(new Set(assignments.map((item) => item.recipientId)).size, count)
    assignments.forEach((item) => assert.notEqual(item.giverId, item.recipientId))
  }
})

test('assignment algorithm rejects impossible restricted pairs', () => {
  const participants = Array.from({ length: 4 }, (_, index) => ({
    id: `p-${index}`,
    name: `Guest ${index}`,
    email: `guest${index}@example.test`,
  }))
  assert.throws(
    () => generateAssignments(participants, [
      { firstId: 'p-0', secondId: 'p-1' },
      { firstId: 'p-0', secondId: 'p-2' },
      { firstId: 'p-0', secondId: 'p-3' },
    ]),
    (error) => error instanceof AssignmentError && error.code === 'IMPOSSIBLE_ASSIGNMENT',
  )
})

test('organizer assignment generation stores per-giver records without returning mappings', async () => {
  const participants = Array.from({ length: 3 }, (_, index) => ({
    id: `p-${index}`,
    name: `Guest ${index}`,
    email: `guest${index}@example.test`,
  }))
  const client = mockClient([
    { Item: { role: 'owner' } },
    {},
  ])
  const handler = createAssignmentHandlerFactory({
    docClient: client,
    tableName: 'test-table',
    now: () => FIXED_NOW,
    logger: { error() {} },
  })
  const response = await handler(event({
    pathParameters: { groupId: 'group-1' },
    body: JSON.stringify({ participants }),
  }))
  assert.equal(response.statusCode, 201)
  assert.deepEqual(JSON.parse(response.body), {
    groupId: 'group-1',
    participantCount: 3,
    assignmentStatus: 'generated',
  })
  assert.ok(client.calls[1] instanceof TransactWriteCommand)
  assert.equal(client.calls[1].input.TransactItems.length, 3)
  assert.equal(JSON.stringify(response.body).includes('recipientId'), false)
})

test('SAM template configures custom 401 responses and Idempotency-Key CORS', async () => {
  const template = await readFile(new URL('../template.yaml', import.meta.url), 'utf8')
  assert.match(template, /GatewayResponses:/)
  assert.match(template, /UNAUTHORIZED:/)
  assert.match(template, /MISSING_AUTHENTICATION_TOKEN:/)
  assert.match(template, /Idempotency-Key/)
  assert.match(template, /dynamodb:GetItem/)
})
