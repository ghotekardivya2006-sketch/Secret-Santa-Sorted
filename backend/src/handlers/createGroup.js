import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import {
  DynamoDBDocumentClient,
  GetCommand,
  TransactWriteCommand,
} from '@aws-sdk/lib-dynamodb'
import { errorResponse, jsonResponse } from '../shared/http.js'

const dynamoDb = DynamoDBDocumentClient.from(new DynamoDBClient({}))
const ALLOWED_CURRENCIES = new Set(['INR', 'USD'])
const DEFAULT_INVITATION_MAX_USES = 100
const MAX_INVITATION_MAX_USES = 1000
const IDEMPOTENCY_TTL_SECONDS = 24 * 60 * 60
const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000
const IDENTIFIER_CONFLICT_REASON_CODES = new Set(['ConditionalCheckFailed'])
const TRANSIENT_TRANSACTION_REASON_CODES = new Set([
  'ProvisionedThroughputExceeded',
  'ThrottlingError',
  'TransactionConflict',
])
const TRANSIENT_ERROR_NAMES = new Set([
  'ProvisionedThroughputExceededException',
  'RequestLimitExceeded',
  'ThrottlingException',
  'TransactionInProgressException',
])

function characterLength(value) {
  return [...value].length
}

function parseBody(event) {
  if (typeof event.body !== 'string' || event.body.length === 0) {
    return null
  }

  const body = event.isBase64Encoded
    ? Buffer.from(event.body, 'base64').toString('utf8')
    : event.body
  const parsed = JSON.parse(body)

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return null
  }

  return parsed
}

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }

  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function isValidDateTime(value) {
  if (typeof value !== 'string'
    || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value)
    || !isValidDate(value.slice(0, 10))) {
    return false
  }

  return Number.isFinite(Date.parse(value))
}

function validateGroupInput(input, today, nowMilliseconds) {
  if (typeof input.name !== 'string'
    || input.name.trim().length === 0
    || characterLength(input.name) > 70) {
    return 'Group name is required and must be 70 characters or fewer.'
  }

  if (input.description !== undefined
    && (typeof input.description !== 'string' || characterLength(input.description) > 500)) {
    return 'Description must be 500 characters or fewer.'
  }

  const budget = input.giftBudget
  if (!budget || typeof budget !== 'object' || Array.isArray(budget)
    || !ALLOWED_CURRENCIES.has(budget.currency)
    || !Number.isFinite(budget.minimum) || budget.minimum <= 0
    || !Number.isFinite(budget.maximum) || budget.maximum <= 0
    || budget.maximum < budget.minimum) {
    return 'Gift budget must include a supported currency and positive minimum and maximum amounts, with maximum at least the minimum.'
  }

  if (!isValidDate(input.exchangeDate) || input.exchangeDate < today) {
    return 'Exchange date must be a valid ISO date that is today or later.'
  }

  if (input.invitationSettings !== undefined
    && (!input.invitationSettings
      || typeof input.invitationSettings !== 'object'
      || Array.isArray(input.invitationSettings))) {
    return 'Invitation settings must be an object.'
  }

  const invitationSettings = input.invitationSettings || {}
  if (invitationSettings.expiresAt !== undefined
    && (!isValidDateTime(invitationSettings.expiresAt)
      || Date.parse(invitationSettings.expiresAt) <= nowMilliseconds)) {
    return 'Invitation expiration must be a valid future ISO date-time.'
  }

  if (invitationSettings.maxUses !== undefined
    && (!Number.isInteger(invitationSettings.maxUses)
      || invitationSettings.maxUses < 1
      || invitationSettings.maxUses > MAX_INVITATION_MAX_USES)) {
    return `Invitation maxUses must be an integer from 1 to ${MAX_INVITATION_MAX_USES}.`
  }

  return null
}

function getOrganizerId(event) {
  const organizerId = event.requestContext?.authorizer?.claims?.sub
  return typeof organizerId === 'string' && organizerId.trim() ? organizerId : null
}

function getIdempotencyKey(event) {
  const header = Object.entries(event.headers || {})
    .find(([name]) => name.toLowerCase() === 'idempotency-key')
  const multiValueHeader = Object.entries(event.multiValueHeaders || {})
    .find(([name]) => name.toLowerCase() === 'idempotency-key')
  const value = multiValueHeader ? multiValueHeader[1]?.[0] : header?.[1]

  if (value === undefined) {
    return { key: null }
  }

  if (typeof value !== 'string' || !/^[\x21-\x7E]{1,128}$/.test(value)) {
    return { error: 'Idempotency-Key must contain 1 to 128 visible ASCII characters.' }
  }

  return { key: value }
}

function resolveInvitationSettings(inputSettings, exchangeDate) {
  const defaultExpiration = Date.parse(`${exchangeDate}T00:00:00.000Z`) + DAY_IN_MILLISECONDS
  const expirationMilliseconds = inputSettings?.expiresAt
    ? Date.parse(inputSettings.expiresAt)
    : defaultExpiration
  const expiresAt = new Date(expirationMilliseconds).toISOString()

  return {
    expiresAt,
    expiresAtEpochSeconds: Math.ceil(expirationMilliseconds / 1000),
    maxUses: inputSettings?.maxUses ?? DEFAULT_INVITATION_MAX_USES,
  }
}

function getCanonicalInput(input, invitationSettings) {
  return {
    name: input.name.trim(),
    description: (input.description || '').trim(),
    giftBudget: {
      currency: input.giftBudget.currency,
      minimum: input.giftBudget.minimum,
      maximum: input.giftBudget.maximum,
    },
    exchangeDate: input.exchangeDate,
    invitationSettings: {
      expiresAt: invitationSettings.expiresAt,
      maxUses: invitationSettings.maxUses,
    },
  }
}

function createIdempotencyIdentity(organizerUserId, key) {
  const digest = createHash('sha256')
    .update(`${organizerUserId}\u0000${key}`)
    .digest('hex')

  return { PK: `IDEMPOTENCY#${digest}`, SK: 'CREATE_GROUP' }
}

async function getIdempotencyResult({
  docClient,
  tableName,
  key,
  fingerprint,
  nowEpochSeconds,
  logger,
}) {
  let result
  try {
    result = await docClient.send(new GetCommand({
      TableName: tableName,
      Key: key,
      ConsistentRead: true,
    }))
  } catch (error) {
    logger.error('Create group failed while reading an idempotency record.', error)
    return errorResponse(500, 'INTERNAL_ERROR', 'The group could not be created. Please try again later.')
  }

  const item = result?.Item
  if (!item) {
    return null
  }

  if (item.expiresAt <= nowEpochSeconds) {
    return errorResponse(409, 'IDEMPOTENCY_KEY_EXPIRED', 'This Idempotency-Key has expired. Use a new key to create a group.')
  }

  if (item.requestFingerprint !== fingerprint) {
    return errorResponse(409, 'IDEMPOTENCY_KEY_REUSED', 'This Idempotency-Key was already used with a different request.')
  }

  if (typeof item.groupId !== 'string') {
    logger.error('Create group idempotency record is missing its group identifier.')
    return errorResponse(500, 'INTERNAL_ERROR', 'The group could not be created. Please try again later.')
  }

  return errorResponse(
    409,
    'IDEMPOTENCY_ALREADY_PROCESSED',
    'This Idempotency-Key was already used. Use the original response or a new key.',
  )
}

function getCancellationReasons(error) {
  return Array.isArray(error?.CancellationReasons) ? error.CancellationReasons : []
}

function hasReasonCode(reasons, indexes, codes) {
  return indexes.some((index) => codes.has(reasons[index]?.Code))
}

export function createCreateGroupHandler({
  docClient = dynamoDb,
  tableName = process.env.TABLE_NAME,
  newGroupId = randomUUID,
  newInvitationCode = () => randomBytes(24).toString('base64url'),
  now = () => new Date(),
  logger = console,
} = {}) {
  return async function handler(event = {}) {
    const organizerUserId = getOrganizerId(event)
    if (!organizerUserId) {
      return errorResponse(401, 'UNAUTHORIZED', 'A valid authenticated user is required.')
    }

    let input
    try {
      input = parseBody(event)
    } catch {
      return errorResponse(400, 'BAD_REQUEST', 'Request body must contain valid JSON.')
    }

    if (!input) {
      return errorResponse(400, 'BAD_REQUEST', 'Request body must be a JSON object.')
    }

    const timestamp = now()
    const today = timestamp.toISOString().slice(0, 10)
    const validationError = validateGroupInput(input, today, timestamp.getTime())
    if (validationError) {
      return errorResponse(400, 'BAD_REQUEST', validationError)
    }

    if (!tableName) {
      logger.error('Create group failed: TABLE_NAME is not configured.')
      return errorResponse(500, 'INTERNAL_ERROR', 'The group service is not configured.')
    }

    const groupId = newGroupId()
    const invitationCode = newInvitationCode()
    const invitationCodeHash = createHash('sha256').update(invitationCode).digest('hex')
    const createdAt = timestamp.toISOString()
    const groupKey = `GROUP#${groupId}`
    const exchangeDate = input.exchangeDate
    const invitationSettings = resolveInvitationSettings(
      input.invitationSettings,
      exchangeDate,
    )
    const canonicalInput = getCanonicalInput(input, invitationSettings)
    const requestFingerprint = createHash('sha256')
      .update(JSON.stringify(canonicalInput))
      .digest('hex')
    const idempotency = getIdempotencyKey(event)
    if (idempotency.error) {
      return errorResponse(400, 'BAD_REQUEST', idempotency.error)
    }

    const idempotencyKey = idempotency.key
      ? createIdempotencyIdentity(organizerUserId, idempotency.key)
      : null
    const idempotencyExpiresAt = Math.floor(timestamp.getTime() / 1000)
      + IDEMPOTENCY_TTL_SECONDS

    if (idempotencyKey) {
      const priorResult = await getIdempotencyResult({
        docClient,
        tableName,
        key: idempotencyKey,
        fingerprint: requestFingerprint,
        nowEpochSeconds: Math.floor(timestamp.getTime() / 1000),
        logger,
      })
      if (priorResult) return priorResult
    }
    const group = {
      groupId,
      name: input.name.trim(),
      role: 'owner',
      memberCount: 1,
      giftBudget: {
        currency: input.giftBudget.currency,
        minimum: input.giftBudget.minimum,
        maximum: input.giftBudget.maximum,
      },
      exchangeDate,
      status: 'upcoming',
      createdAt,
    }

    const transaction = new TransactWriteCommand({
      TransactItems: [
        {
          Put: {
            TableName: tableName,
            Item: {
              PK: groupKey,
              SK: 'META',
              entityType: 'GROUP',
              groupId,
              name: group.name,
              description: (input.description || '').trim(),
              organizerUserId,
              memberCount: 1,
              giftBudget: group.giftBudget,
              exchangeDate,
              status: group.status,
              createdAt,
            },
            ConditionExpression: 'attribute_not_exists(PK)',
          },
        },
        {
          Put: {
            TableName: tableName,
            Item: {
              PK: groupKey,
              SK: `MEMBER#${organizerUserId}`,
              entityType: 'GROUP_MEMBERSHIP',
              groupId,
              userId: organizerUserId,
              role: 'owner',
              status: 'active',
              joinedAt: createdAt,
              GSI1PK: `USER#${organizerUserId}`,
              GSI1SK: `GROUP#${groupId}`,
            },
            ConditionExpression: 'attribute_not_exists(PK)',
          },
        },
        {
          Put: {
            TableName: tableName,
            Item: {
              PK: `INVITE#${invitationCodeHash}`,
              SK: 'META',
              entityType: 'INVITATION',
              invitationCodeHash,
              groupId,
              createdBy: organizerUserId,
              createdAt,
              status: 'active',
              expiresAt: invitationSettings.expiresAtEpochSeconds,
              maxUses: invitationSettings.maxUses,
              useCount: 0,
            },
            ConditionExpression: 'attribute_not_exists(PK)',
          },
        },
      ],
    })

    if (idempotencyKey) {
      transaction.input.TransactItems.push({
        Put: {
          TableName: tableName,
          Item: {
            ...idempotencyKey,
            entityType: 'IDEMPOTENCY',
            requestFingerprint,
            groupId,
            expiresAt: idempotencyExpiresAt,
          },
          ConditionExpression: 'attribute_not_exists(PK)',
        },
      })
    }

    try {
      await docClient.send(transaction)
      return jsonResponse(201, { group, invitationCode })
    } catch (error) {
      if (error?.name === 'TransactionCanceledException') {
        const reasons = getCancellationReasons(error)
        const idempotencyConflict = idempotencyKey
          && hasReasonCode(reasons, [3], IDENTIFIER_CONFLICT_REASON_CODES)

        if (idempotencyConflict) {
          const priorResult = await getIdempotencyResult({
            docClient,
            tableName,
            key: idempotencyKey,
            fingerprint: requestFingerprint,
            nowEpochSeconds: Math.floor(timestamp.getTime() / 1000),
            logger,
          })
          if (priorResult) return priorResult
        }

        if (hasReasonCode(reasons, [0, 1, 2], IDENTIFIER_CONFLICT_REASON_CODES)
          || (idempotencyKey && idempotencyConflict)) {
          return errorResponse(409, 'CONFLICT', 'The group could not be created because an identifier already exists.')
        }

        if (hasReasonCode(reasons, [0, 1, 2, 3], TRANSIENT_TRANSACTION_REASON_CODES)
          || TRANSIENT_ERROR_NAMES.has(error?.name)) {
          return errorResponse(503, 'SERVICE_UNAVAILABLE', 'The group service is temporarily unavailable. Please retry.')
        }
      }

      logger.error('Create group failed while writing the DynamoDB transaction.', error)
      return errorResponse(500, 'INTERNAL_ERROR', 'The group could not be created. Please try again later.')
    }
  }
}

export const handler = createCreateGroupHandler()
