import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import test from 'node:test'
import { handler as healthCheck } from '../src/handlers/health.js'
import {
  createCreateGroupHandler,
} from '../src/handlers/createGroup.js'
import { TransactWriteCommand } from '@aws-sdk/lib-dynamodb'
import {
  getGroupDetails,
  getUserGroups,
  joinGroup,
} from '../src/handlers/placeholders.js'

const FIXED_NOW = new Date('2026-12-19T10:30:00.000Z')
const VALID_REQUEST = {
  name: 'Friends Exchange',
  description: 'A festive gift exchange',
  giftBudget: { currency: 'INR', minimum: 500, maximum: 1500 },
  exchangeDate: '2026-12-24',
}

function createEvent(overrides = {}) {
  return {
    body: JSON.stringify(VALID_REQUEST),
    requestContext: { authorizer: { claims: { sub: 'cognito-user-123' } } },
    ...overrides,
  }
}

function createMockClient({ error } = {}) {
  const calls = []
  return {
    calls,
    async send(command) {
      calls.push(command)
      if (error) {
        throw error
      }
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

test('create group writes group, owner membership, and hashed invitation atomically', async () => {
  const docClient = createMockClient()
  const handler = createCreateGroupHandler({
    docClient,
    tableName: 'secret-santa-test',
    newGroupId: () => 'group-123',
    newInvitationCode: () => 'one-time-code',
    now: () => FIXED_NOW,
    logger: { error() {} },
  })

  const response = await handler(createEvent())
  const body = JSON.parse(response.body)

  assert.equal(response.statusCode, 201)
  assert.deepEqual(body.group, {
    groupId: 'group-123',
    name: 'Friends Exchange',
    role: 'owner',
    memberCount: 1,
    giftBudget: { currency: 'INR', minimum: 500, maximum: 1500 },
    exchangeDate: '2026-12-24',
    status: 'upcoming',
    createdAt: FIXED_NOW.toISOString(),
  })
  assert.equal(body.invitationCode, 'one-time-code')
  assert.equal(docClient.calls.length, 1)
  assert.ok(docClient.calls[0] instanceof TransactWriteCommand)

  const puts = docClient.calls[0].input.TransactItems.map(({ Put }) => Put)
  assert.equal(puts.length, 3)
  assert.ok(puts.every((put) => put.TableName === 'secret-santa-test'))

  const [group, membership, invitation] = puts.map(({ Item }) => Item)
  assert.equal(group.PK, 'GROUP#group-123')
  assert.equal(group.SK, 'META')
  assert.equal(group.organizerUserId, 'cognito-user-123')
  assert.equal(group.description, 'A festive gift exchange')
  assert.equal(group.createdAt, FIXED_NOW.toISOString())
  assert.equal(membership.SK, 'MEMBER#cognito-user-123')
  assert.equal(membership.GSI1PK, 'USER#cognito-user-123')
  assert.equal(membership.GSI1SK, 'GROUP#group-123')

  const expectedHash = createHash('sha256').update('one-time-code').digest('hex')
  assert.equal(invitation.PK, `INVITE#${expectedHash}`)
  assert.equal(invitation.invitationCodeHash, expectedHash)
  assert.equal(invitation.groupId, 'group-123')
  assert.equal(JSON.stringify(puts).includes('one-time-code'), false)
  assert.ok(puts.every((put) => put.ConditionExpression === 'attribute_not_exists(PK)'))
})

test('create group rejects unauthenticated requests without writing', async () => {
  const docClient = createMockClient()
  const handler = createCreateGroupHandler({
    docClient,
    tableName: 'secret-santa-test',
    logger: { error() {} },
  })

  const response = await handler(createEvent({
    requestContext: { authorizer: { claims: {} } },
  }))

  assert.equal(response.statusCode, 401)
  assert.equal(JSON.parse(response.body).error.code, 'UNAUTHORIZED')
  assert.equal(docClient.calls.length, 0)
})

test('create group validates JSON, required fields, budget, and date before writing', async (context) => {
  const invalidCases = [
    ['malformed JSON', { body: '{invalid' }],
    ['missing group name', { body: JSON.stringify({ ...VALID_REQUEST, name: '  ' }) }],
    ['invalid budget', { body: JSON.stringify({ ...VALID_REQUEST, giftBudget: { currency: 'INR', minimum: 800, maximum: 500 } }) }],
    ['past exchange date', { body: JSON.stringify({ ...VALID_REQUEST, exchangeDate: '2026-12-18' }) }],
    ['invalid calendar date', { body: JSON.stringify({ ...VALID_REQUEST, exchangeDate: '2026-02-30' }) }],
  ]

  for (const [name, overrides] of invalidCases) {
    await context.test(name, async () => {
      const docClient = createMockClient()
      const handler = createCreateGroupHandler({
        docClient,
        tableName: 'secret-santa-test',
        now: () => FIXED_NOW,
        logger: { error() {} },
      })

      const response = await handler(createEvent(overrides))
      assert.equal(response.statusCode, 400)
      assert.equal(JSON.parse(response.body).error.code, 'BAD_REQUEST')
      assert.equal(docClient.calls.length, 0)
    })
  }
})

test('create group reports DynamoDB transaction conflicts without claiming success', async () => {
  const docClient = createMockClient({ error: { name: 'TransactionCanceledException' } })
  const handler = createCreateGroupHandler({
    docClient,
    tableName: 'secret-santa-test',
    now: () => FIXED_NOW,
    logger: { error() {} },
  })

  const response = await handler(createEvent())

  assert.equal(response.statusCode, 409)
  assert.equal(JSON.parse(response.body).error.code, 'CONFLICT')
})

test('other group endpoints remain unimplemented without creating demo records', async (context) => {
  const endpoints = [
    ['get user groups', getUserGroups],
    ['get group details', getGroupDetails],
    ['join group', joinGroup],
  ]

  for (const [name, handler] of endpoints) {
    await context.test(name, async () => {
      const response = await handler({
        body: JSON.stringify({ name: 'Must not be persisted' }),
      })
      const body = JSON.parse(response.body)

      assert.equal(response.statusCode, 501)
      assert.equal(body.error.code, 'NOT_IMPLEMENTED')
      assert.match(body.error.message, /No data was changed/)
      assert.equal(body.items, undefined)
    })
  }
})
