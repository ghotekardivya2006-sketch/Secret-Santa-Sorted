import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import {
  DynamoDBDocumentClient,
  GetCommand,
  TransactWriteCommand,
} from '@aws-sdk/lib-dynamodb'
import { errorResponse, jsonResponse } from '../shared/http.js'
import { AssignmentError, generateAssignments } from '../utils/secretSantaAssignment.js'

const dynamoDb = DynamoDBDocumentClient.from(new DynamoDBClient({}))

function getUserId(event) {
  const sub = event?.requestContext?.authorizer?.claims?.sub
  return typeof sub === 'string' && sub.trim() ? sub : null
}

function parseBody(event) {
  if (typeof event?.body !== 'string' || event.body.length === 0) return null
  const body = event.isBase64Encoded
    ? Buffer.from(event.body, 'base64').toString('utf8')
    : event.body
  const parsed = JSON.parse(body)
  return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null
}

export function createAssignmentHandlerFactory({
  docClient = dynamoDb,
  tableName = process.env.TABLE_NAME,
  now = () => new Date(),
  logger = console,
} = {}) {
  return async function generateAssignmentsHandler(event = {}) {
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
    if (!Array.isArray(input.participants) || input.participants.length > 100) {
      return errorResponse(400, 'BAD_REQUEST', 'Participants must be a list of no more than 100 entries.')
    }

    try {
      const membershipResult = await docClient.send(new GetCommand({
        TableName: tableName,
        Key: { PK: `GROUP#${groupId}`, SK: `MEMBER#${userId}` },
        ConsistentRead: true,
      }))
      if (!membershipResult.Item) {
        return errorResponse(404, 'NOT_FOUND', 'The group was not found or is unavailable.')
      }
      if (membershipResult.Item.role !== 'owner') {
        return errorResponse(403, 'FORBIDDEN', 'Only the group organizer can generate assignments.')
      }

      const assignments = generateAssignments(input.participants, input.restrictions)
      const participantMap = new Map(input.participants.map((participant) => [participant.id.trim(), participant]))
      const generatedAt = now().toISOString()
      const items = assignments.map(({ giverId, recipientId }) => {
        const recipient = participantMap.get(recipientId)
        return {
          Put: {
            TableName: tableName,
            Item: {
              PK: `GROUP#${groupId}`,
              SK: `ASSIGNMENT#${giverId}`,
              entityType: 'ASSIGNMENT',
              groupId,
              giverId,
              recipientId,
              recipientName: recipient.name.trim(),
              generatedAt,
            },
            ConditionExpression: 'attribute_not_exists(PK)',
          },
        }
      })
      await docClient.send(new TransactWriteCommand({ TransactItems: items }))
      return jsonResponse(201, {
        groupId,
        participantCount: assignments.length,
        assignmentStatus: 'generated',
      })
    } catch (error) {
      if (error instanceof AssignmentError) {
        return errorResponse(400, 'BAD_REQUEST', error.message)
      }
      if (error?.name === 'TransactionCanceledException') {
        const reasons = error.CancellationReasons || []
        if (reasons.some((reason) => reason?.Code === 'ConditionalCheckFailed')) {
          return errorResponse(409, 'ASSIGNMENTS_EXIST', 'Assignments have already been generated for this group.')
        }
      }
      logger.error('Assignment generation failed.', error)
      return errorResponse(500, 'INTERNAL_ERROR', 'Assignments could not be generated. Please try again later.')
    }
  }
}

export const generateAssignmentsHandler = createAssignmentHandlerFactory()
