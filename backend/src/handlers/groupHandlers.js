import { createHash } from 'node:crypto'
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import {
  BatchGetCommand,
  DynamoDBDocumentClient,
  GetCommand,
  QueryCommand,
  TransactWriteCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb'
import { errorResponse, jsonResponse } from '../shared/http.js'

const dynamoDb = DynamoDBDocumentClient.from(new DynamoDBClient({}))
const ALLOWED_CURRENCIES = new Set(['INR', 'USD'])

function getUserId(event) {
  const sub = event?.requestContext?.authorizer?.claims?.sub
  return typeof sub === 'string' && sub.trim() ? sub : null
}

function getDisplayName(event) {
  const name = event?.requestContext?.authorizer?.claims?.name
  return typeof name === 'string' && name.trim() ? name.trim() : 'Group member'
}

function parseBody(event) {
  if (typeof event?.body !== 'string' || event.body.length === 0) return null
  const body = event.isBase64Encoded
    ? Buffer.from(event.body, 'base64').toString('utf8')
    : event.body
  const parsed = JSON.parse(body)
  return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null
}

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00.000Z`)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function characterLength(value) {
  return [...value].length
}

function validateGroupUpdate(input, today) {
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
    return 'Gift budget must include a supported currency and positive minimum and maximum amounts.'
  }
  if (!isValidDate(input.exchangeDate) || input.exchangeDate < today) {
    return 'Exchange date must be a valid ISO date that is today or later.'
  }
  return null
}

function encodeCursor(key) {
  return Buffer.from(JSON.stringify(key)).toString('base64url')
}

function decodeCursor(value) {
  try {
    const decoded = JSON.parse(Buffer.from(value, 'base64url').toString('utf8'))
    return decoded && typeof decoded === 'object' && !Array.isArray(decoded) ? decoded : null
  } catch {
    return null
  }
}

function groupSummary(group, membership) {
  return {
    groupId: group.groupId,
    name: group.name,
    role: membership.role,
    memberCount: group.memberCount,
    giftBudget: group.giftBudget,
    exchangeDate: group.exchangeDate,
    status: group.status,
    createdAt: group.createdAt,
  }
}

async function getMembership(docClient, tableName, groupId, userId) {
  const result = await docClient.send(new GetCommand({
    TableName: tableName,
    Key: { PK: `GROUP#${groupId}`, SK: `MEMBER#${userId}` },
    ConsistentRead: true,
  }))
  return result.Item || null
}

async function getGroup(docClient, tableName, groupId) {
  const result = await docClient.send(new GetCommand({
    TableName: tableName,
    Key: { PK: `GROUP#${groupId}`, SK: 'META' },
    ConsistentRead: true,
  }))
  return result.Item || null
}

async function listMemberships(docClient, tableName, userId, limit, cursor) {
  const result = await docClient.send(new QueryCommand({
    TableName: tableName,
    IndexName: 'GSI1',
    KeyConditionExpression: 'GSI1PK = :user',
    ExpressionAttributeValues: { ':user': `USER#${userId}` },
    Limit: limit,
    ExclusiveStartKey: cursor,
    ScanIndexForward: false,
  }))
  return result
}

async function listAllMemberships(docClient, tableName, userId) {
  const memberships = []
  let cursor
  do {
    const query = await listMemberships(docClient, tableName, userId, 100, cursor)
    memberships.push(...(query.Items || []))
    cursor = query.LastEvaluatedKey
  } while (cursor)
  return memberships
}

async function batchGetGroups(docClient, tableName, memberships) {
  if (memberships.length === 0) return []
  let requestItems = {
    [tableName]: {
      Keys: memberships.map((membership) => ({
        PK: `GROUP#${membership.groupId}`,
        SK: 'META',
      })),
    },
  }
  const groups = []
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const result = await docClient.send(new BatchGetCommand({ RequestItems: requestItems }))
    groups.push(...(result.Responses?.[tableName] || []))
    requestItems = result.UnprocessedKeys || {}
    if (Object.keys(requestItems).length === 0) return groups
  }
  throw new Error('DynamoDB returned unprocessed group keys after bounded retries.')
}

function createGroupHandlerFactory({
  docClient = dynamoDb,
  tableName = process.env.TABLE_NAME,
  now = () => new Date(),
  logger = console,
} = {}) {
  async function joinGroup(event) {
    const userId = getUserId(event)
    if (!userId) return errorResponse(401, 'UNAUTHORIZED', 'A valid authenticated user is required.')
    let input
    try {
      input = parseBody(event)
    } catch {
      return errorResponse(400, 'BAD_REQUEST', 'Request body must contain valid JSON.')
    }
    if (!input || typeof input.invitationCode !== 'string'
      || input.invitationCode.length < 12 || input.invitationCode.length > 128) {
      return errorResponse(400, 'BAD_REQUEST', 'Invitation code must contain 12 to 128 characters.')
    }

    const hash = createHash('sha256').update(input.invitationCode).digest('hex')
    let invitation
    try {
      const result = await docClient.send(new GetCommand({
        TableName: tableName,
        Key: { PK: `INVITE#${hash}`, SK: 'META' },
        ConsistentRead: true,
      }))
      invitation = result.Item
    } catch (error) {
      logger.error('Join group failed while reading invitation.', error)
      return errorResponse(500, 'INTERNAL_ERROR', 'The group could not be joined. Please try again later.')
    }
    if (!invitation || invitation.status !== 'active'
      || invitation.expiresAt <= Math.floor(now().getTime() / 1000)) {
      return errorResponse(404, 'NOT_FOUND', 'The invitation is unavailable or has expired.')
    }
    if ((invitation.useCount || 0) >= invitation.maxUses) {
      return errorResponse(409, 'INVITATION_LIMIT_REACHED', 'This invitation has reached its use limit.')
    }

    const joinedAt = now().toISOString()
    const transaction = new TransactWriteCommand({
      TransactItems: [
        {
          Put: {
            TableName: tableName,
            Item: {
              PK: `GROUP#${invitation.groupId}`,
              SK: `MEMBER#${userId}`,
              entityType: 'GROUP_MEMBERSHIP',
              groupId: invitation.groupId,
              userId,
              displayName: getDisplayName(event),
              role: 'member',
              status: 'active',
              joinedAt,
              GSI1PK: `USER#${userId}`,
              GSI1SK: `GROUP#${invitation.groupId}`,
            },
            ConditionExpression: 'attribute_not_exists(PK)',
          },
        },
        {
          Update: {
            TableName: tableName,
            Key: { PK: `INVITE#${hash}`, SK: 'META' },
            UpdateExpression: 'SET useCount = if_not_exists(useCount, :zero) + :one',
            ConditionExpression: '#status = :active AND expiresAt > :now AND if_not_exists(useCount, :zero) < maxUses',
            ExpressionAttributeNames: { '#status': 'status' },
            ExpressionAttributeValues: {
              ':active': 'active',
              ':now': Math.floor(now().getTime() / 1000),
              ':zero': 0,
              ':one': 1,
            },
          },
        },
      ],
    })
    try {
      await docClient.send(transaction)
      return jsonResponse(200, { groupId: invitation.groupId, membershipStatus: 'joined' })
    } catch (error) {
      if (error?.name === 'TransactionCanceledException') {
        const reasons = error.CancellationReasons || []
        if (reasons[0]?.Code === 'ConditionalCheckFailed') {
          return errorResponse(409, 'ALREADY_JOINED', 'You already belong to this group.')
        }
        if (reasons[1]?.Code === 'ConditionalCheckFailed') {
          return errorResponse(409, 'INVITATION_UNAVAILABLE', 'This invitation is expired, inactive, or has reached its use limit.')
        }
      }
      logger.error('Join group transaction failed.', error)
      return errorResponse(500, 'INTERNAL_ERROR', 'The group could not be joined. Please try again later.')
    }
  }

  async function getUserGroups(event) {
    const userId = getUserId(event)
    if (!userId) return errorResponse(401, 'UNAUTHORIZED', 'A valid authenticated user is required.')
    const limit = event.queryStringParameters?.limit
      ? Number(event.queryStringParameters.limit)
      : 20
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      return errorResponse(400, 'BAD_REQUEST', 'Limit must be an integer from 1 to 100.')
    }
    let cursor
    if (event.queryStringParameters?.cursor) {
      cursor = decodeCursor(event.queryStringParameters.cursor)
      if (!cursor) return errorResponse(400, 'BAD_REQUEST', 'Cursor is invalid.')
    }
    try {
      const query = await listMemberships(docClient, tableName, userId, limit, cursor)
      const memberships = query.Items || []
      const groups = await batchGetGroups(docClient, tableName, memberships)
      const groupMap = new Map(groups.map((group) => [group.groupId, group]))
      const items = memberships
        .map((membership) => {
          const group = groupMap.get(membership.groupId)
          return group ? groupSummary(group, membership) : null
        })
        .filter(Boolean)
      return jsonResponse(200, {
        items,
        nextCursor: query.LastEvaluatedKey ? encodeCursor(query.LastEvaluatedKey) : null,
      })
    } catch (error) {
      logger.error('List groups failed.', error)
      return errorResponse(500, 'INTERNAL_ERROR', 'Groups could not be loaded. Please try again later.')
    }
  }

  async function getGroupDetails(event) {
    const userId = getUserId(event)
    if (!userId) return errorResponse(401, 'UNAUTHORIZED', 'A valid authenticated user is required.')
    const groupId = event.pathParameters?.groupId
    if (!groupId) return errorResponse(400, 'BAD_REQUEST', 'Group ID is required.')
    try {
      const membership = await getMembership(docClient, tableName, groupId, userId)
      if (!membership) return errorResponse(404, 'NOT_FOUND', 'The group was not found or is unavailable.')
      const group = await getGroup(docClient, tableName, groupId)
      if (!group) return errorResponse(404, 'NOT_FOUND', 'The group was not found or is unavailable.')
      const query = await docClient.send(new QueryCommand({
        TableName: tableName,
        KeyConditionExpression: 'PK = :group',
        ExpressionAttributeValues: { ':group': `GROUP#${groupId}` },
      }))
      const members = (query.Items || [])
        .filter((item) => item.entityType === 'GROUP_MEMBERSHIP')
        .map((item) => ({ displayName: item.displayName || 'Group member', role: item.role }))
      return jsonResponse(200, {
        ...groupSummary(group, membership),
        description: group.description || '',
        members,
      })
    } catch (error) {
      logger.error('Get group details failed.', error)
      return errorResponse(500, 'INTERNAL_ERROR', 'Group details could not be loaded. Please try again later.')
    }
  }

  async function updateGroup(event) {
    const userId = getUserId(event)
    if (!userId) return errorResponse(401, 'UNAUTHORIZED', 'A valid authenticated user is required.')
    const groupId = event.pathParameters?.groupId
    if (!groupId) return errorResponse(400, 'BAD_REQUEST', 'Group ID is required.')
    let input
    try {
      input = parseBody(event)
    } catch {
      return errorResponse(400, 'BAD_REQUEST', 'Request body must contain valid JSON.')
    }
    if (!input) return errorResponse(400, 'BAD_REQUEST', 'Request body must be a JSON object.')
    const timestamp = now()
    const validationError = validateGroupUpdate(input, timestamp.toISOString().slice(0, 10))
    if (validationError) return errorResponse(400, 'BAD_REQUEST', validationError)
    try {
      const membership = await getMembership(docClient, tableName, groupId, userId)
      if (!membership) return errorResponse(404, 'NOT_FOUND', 'The group was not found or is unavailable.')
      if (membership.role !== 'owner') return errorResponse(403, 'FORBIDDEN', 'Only the group organizer can update this group.')
      const group = await getGroup(docClient, tableName, groupId)
      if (!group) return errorResponse(404, 'NOT_FOUND', 'The group was not found or is unavailable.')
      const updatedAt = timestamp.toISOString()
      const status = input.exchangeDate < timestamp.toISOString().slice(0, 10) ? 'completed' : 'upcoming'
      const budget = {
        currency: input.giftBudget.currency,
        minimum: input.giftBudget.minimum,
        maximum: input.giftBudget.maximum,
      }
      const result = await docClient.send(new UpdateCommand({
        TableName: tableName,
        Key: { PK: `GROUP#${groupId}`, SK: 'META' },
        UpdateExpression: 'SET #name = :name, description = :description, giftBudget = :budget, exchangeDate = :date, #status = :status, updatedAt = :updated',
        ConditionExpression: 'organizerUserId = :organizer',
        ExpressionAttributeNames: { '#name': 'name', '#status': 'status' },
        ExpressionAttributeValues: {
          ':organizer': userId,
          ':name': input.name.trim(),
          ':description': (input.description || '').trim(),
          ':budget': budget,
          ':date': input.exchangeDate,
          ':status': status,
          ':updated': updatedAt,
        },
        ReturnValues: 'ALL_NEW',
      }))
      return jsonResponse(200, {
        group: groupSummary(result.Attributes, membership),
        description: result.Attributes.description || '',
      })
    } catch (error) {
      if (error?.name === 'ConditionalCheckFailedException') {
        return errorResponse(403, 'FORBIDDEN', 'Only the group organizer can update this group.')
      }
      logger.error('Update group failed.', error)
      return errorResponse(500, 'INTERNAL_ERROR', 'The group could not be updated. Please try again later.')
    }
  }

  async function leaveGroup(event) {
    const userId = getUserId(event)
    if (!userId) return errorResponse(401, 'UNAUTHORIZED', 'A valid authenticated user is required.')
    const groupId = event.pathParameters?.groupId
    if (!groupId) return errorResponse(400, 'BAD_REQUEST', 'Group ID is required.')
    try {
      const membership = await getMembership(docClient, tableName, groupId, userId)
      if (!membership) return errorResponse(404, 'NOT_FOUND', 'The group membership was not found.')
      if (membership.role === 'owner') {
        return errorResponse(409, 'OWNER_CANNOT_LEAVE', 'The organizer cannot leave without transferring ownership.')
      }
      await docClient.send(new TransactWriteCommand({
        TransactItems: [
          {
            Delete: {
              TableName: tableName,
              Key: { PK: `GROUP#${groupId}`, SK: `MEMBER#${userId}` },
              ConditionExpression: 'attribute_exists(PK) AND role = :member',
              ExpressionAttributeValues: { ':member': 'member' },
            },
          },
          {
            Update: {
              TableName: tableName,
              Key: { PK: `GROUP#${groupId}`, SK: 'META' },
              UpdateExpression: 'SET memberCount = memberCount - :one',
              ConditionExpression: 'memberCount > :one',
              ExpressionAttributeValues: { ':one': 1 },
            },
          },
        ],
      }))
      return jsonResponse(200, { groupId, membershipStatus: 'left' })
    } catch (error) {
      if (error?.name === 'TransactionCanceledException') {
        const reasons = error.CancellationReasons || []
        if (reasons.some((reason) => reason?.Code === 'ConditionalCheckFailed')) {
          return errorResponse(409, 'CONFLICT', 'The membership could not be removed because the group changed.')
        }
      }
      logger.error('Leave group failed.', error)
      return errorResponse(500, 'INTERNAL_ERROR', 'The group could not be left. Please try again later.')
    }
  }

  async function dashboardStats(event) {
    const userId = getUserId(event)
    if (!userId) return errorResponse(401, 'UNAUTHORIZED', 'A valid authenticated user is required.')
    try {
      const memberships = await listAllMemberships(docClient, tableName, userId)
      const groups = await batchGetGroups(docClient, tableName, memberships)
      const groupMap = new Map(groups.map((group) => [group.groupId, group]))
      const stats = {
        totalGroups: 0,
        createdByMe: 0,
        joinedGroups: 0,
        upcomingExchanges: 0,
        completedExchanges: 0,
      }
      memberships.forEach((membership) => {
        const group = groupMap.get(membership.groupId)
        if (!group) return
        stats.totalGroups += 1
        if (membership.role === 'owner') stats.createdByMe += 1
        else stats.joinedGroups += 1
        if (group.status === 'completed') stats.completedExchanges += 1
        else stats.upcomingExchanges += 1
      })
      return jsonResponse(200, stats)
    } catch (error) {
      logger.error('Dashboard stats failed.', error)
      return errorResponse(500, 'INTERNAL_ERROR', 'Dashboard statistics could not be loaded. Please try again later.')
    }
  }

  async function getMyAssignment(event) {
    const userId = getUserId(event)
    if (!userId) return errorResponse(401, 'UNAUTHORIZED', 'A valid authenticated user is required.')
    const groupId = event.pathParameters?.groupId
    if (!groupId) return errorResponse(400, 'BAD_REQUEST', 'Group ID is required.')
    try {
      const membership = await getMembership(docClient, tableName, groupId, userId)
      if (!membership) return errorResponse(404, 'NOT_FOUND', 'The group was not found or is unavailable.')
      const result = await docClient.send(new GetCommand({
        TableName: tableName,
        Key: { PK: `GROUP#${groupId}`, SK: `ASSIGNMENT#${userId}` },
        ConsistentRead: true,
      }))
      if (!result.Item) return errorResponse(404, 'NOT_FOUND', 'No assignment is available for this participant.')
      return jsonResponse(200, {
        groupId,
        recipientId: result.Item.recipientId,
        recipientName: result.Item.recipientName,
      })
    } catch (error) {
      logger.error('Get participant assignment failed.', error)
      return errorResponse(500, 'INTERNAL_ERROR', 'The assignment could not be loaded. Please try again later.')
    }
  }

  return {
    joinGroup,
    getUserGroups,
    getGroupDetails,
    updateGroup,
    leaveGroup,
    dashboardStats,
    getMyAssignment,
  }
}

export const groupHandlers = createGroupHandlerFactory()
export const {
  joinGroup,
  getUserGroups,
  getGroupDetails,
  updateGroup,
  leaveGroup,
  dashboardStats,
  getMyAssignment,
} = groupHandlers
export { createGroupHandlerFactory }
