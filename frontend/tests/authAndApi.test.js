import assert from 'node:assert/strict'
import test from 'node:test'
import {
  ApiError,
  createApiClient,
  requestApi,
} from '../src/api/apiClient.js'
import {
  AuthenticationConfigurationError,
  createCognitoAuthService,
  normalizeCognitoError,
} from '../src/auth/cognitoAuth.js'

test('API client attaches access token and Idempotency-Key headers', async () => {
  let request
  const payload = await requestApi({
    path: '/groups',
    method: 'POST',
    body: { name: 'Friends' },
    accessToken: 'access-token',
    idempotencyKey: 'idem-key',
    baseUrl: 'https://api.example.test/dev',
    fetchImpl: async (url, options) => {
      request = { url, options }
      return new Response(JSON.stringify({ group: { groupId: 'group-1' } }), {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      })
    },
  })

  assert.equal(request.url, 'https://api.example.test/dev/groups')
  assert.equal(request.options.headers.Authorization, 'Bearer access-token')
  assert.equal(request.options.headers['Idempotency-Key'], 'idem-key')
  assert.equal(request.options.method, 'POST')
  assert.deepEqual(JSON.parse(request.options.body), { name: 'Friends' })
  assert.equal(payload.group.groupId, 'group-1')
})

test('API client converts backend error responses to ApiError', async () => {
  await assert.rejects(
    requestApi({
      path: '/groups/join',
      method: 'POST',
      body: { invitationCode: 'invalid-code' },
      baseUrl: 'https://api.example.test/dev',
      fetchImpl: async () => new Response(JSON.stringify({
        error: { code: 'NOT_FOUND', message: 'Invitation unavailable.' },
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      }),
    }),
    (error) =>
      error instanceof ApiError &&
      error.status === 404 &&
      error.code === 'NOT_FOUND' &&
      error.message === 'Invitation unavailable.',
  )
})

test('API client refreshes access token and clears session on 401', async () => {
  let unauthorizedHandled = false
  let tokenReads = 0
  const apiRequest = createApiClient({
    getAccessToken: async () => {
      tokenReads += 1
      return 'refreshed-token'
    },
    onUnauthorized: async () => {
      unauthorizedHandled = true
    },
    baseUrl: 'https://api.example.test/dev',
    fetchImpl: async () => new Response(JSON.stringify({
      error: { code: 'UNAUTHORIZED', message: 'Authentication required.' },
    }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    }),
  })

  await assert.rejects(apiRequest('/groups'), (error) => error.status === 401)
  assert.equal(tokenReads, 1)
  assert.equal(unauthorizedHandled, true)
})

test('Cognito errors are normalized to helpful messages', () => {
  const error = normalizeCognitoError({
    name: 'NotAuthorizedException',
    message: 'Internal Cognito details',
  })
  assert.equal(error.code, 'NotAuthorizedException')
  assert.equal(error.message, 'The email address or password is incorrect.')
})

test('Cognito auth service signs in and returns a user from session attributes', async () => {
  const fakeAuth = {
    signIn: async () => ({ isSignedIn: true }),
    fetchAuthSession: async () => ({
      tokens: {
        accessToken: { toString: () => 'access-token' },
        idToken: { payload: { sub: 'sub-1', email: 'guest@example.test' } },
      },
    }),
    getCurrentUser: async () => ({ username: 'guest@example.test', userId: 'sub-1' }),
    fetchUserAttributes: async () => ({
      email: 'guest@example.test',
      name: 'Holiday Guest',
    }),
  }
  const service = createCognitoAuthService({
    authFactory: async () => fakeAuth,
    storageModeGetter: () => 'local',
    storageModeSetter: () => {},
  })

  const result = await service.login({
    email: 'guest@example.test',
    password: 'Password1!',
    remember: true,
  })

  assert.equal(result.user.sub, 'sub-1')
  assert.equal(result.user.email, 'guest@example.test')
  assert.equal(result.user.name, 'Holiday Guest')
})

test('Cognito auth service exposes a clear configuration error', async () => {
  const service = createCognitoAuthService({
    authFactory: async () => {
      throw new AuthenticationConfigurationError(
        'Cognito is not configured. Set VITE_COGNITO_USER_POOL_ID and VITE_COGNITO_CLIENT_ID.',
      )
    },
  })

  await assert.rejects(
    service.login({
      email: 'guest@example.test',
      password: 'Password1!',
    }),
    (error) =>
      error instanceof AuthenticationConfigurationError &&
      error.message.includes('Cognito is not configured'),
  )
})

test('Cognito auth service updates the authenticated display name', async () => {
  const fakeAuth = {
    updateUserAttributes: async () => {},
    getCurrentUser: async () => ({ username: 'guest@example.test', userId: 'sub-1' }),
    fetchAuthSession: async () => ({
      tokens: {
        accessToken: { toString: () => 'access-token' },
        idToken: { payload: { sub: 'sub-1', email: 'guest@example.test' } },
      },
    }),
    fetchUserAttributes: async () => ({
      email: 'guest@example.test',
      name: 'Updated Guest',
    }),
    dispose: () => {},
  }
  const service = createCognitoAuthService({
    authFactory: async () => fakeAuth,
    storageModeGetter: () => 'local',
  })

  const user = await service.updateProfile({ name: 'Updated Guest' })
  assert.equal(user.name, 'Updated Guest')
  assert.equal(user.email, 'guest@example.test')
})
