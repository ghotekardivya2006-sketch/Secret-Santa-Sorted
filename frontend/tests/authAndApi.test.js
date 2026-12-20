import assert from 'node:assert/strict'
import test from 'node:test'
import {
  ApiError,
  createApiClient,
  requestApi,
} from '../src/api/apiClient.js'
import {
  AuthenticationConfigurationError,
  AuthenticationError,
} from '../src/auth/authErrors.js'
import {
  createAmplifyAuthService,
  getVerificationCallbackUrl,
  normalizeAmplifyError,
} from '../src/auth/backendAuth.js'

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

test('Amplify Better Auth errors are normalized to helpful messages', () => {
  const error = normalizeAmplifyError({
    code: 'INVALID_EMAIL_OR_PASSWORD',
    message: 'Internal auth details',
  })
  assert.equal(error.code, 'INVALID_EMAIL_OR_PASSWORD')
  assert.equal(error.message, 'The email address or password is incorrect.')
})

test('Amplify auth service signs in with Better Auth and returns the session user', async () => {
  let signInParams
  const fakeBackend = {
    auth: {
      signIn: {
        email: async (params) => {
          signInParams = params
          return {
            data: {
              session: {
                access_token: 'access-token',
                user: {
                  id: 'sub-1',
                  email: 'guest@example.test',
                  name: 'Holiday Guest',
                },
              },
            },
            error: null,
          }
        },
      },
    },
  }
  const service = createAmplifyAuthService({
    backendFactory: async () => fakeBackend,
  })

  const result = await service.login({
    email: 'guest@example.test',
    password: 'Password1!',
    remember: true,
  })

  assert.deepEqual(signInParams, {
    email: 'guest@example.test',
    password: 'Password1!',
  })
  assert.equal(result.user.sub, 'sub-1')
  assert.equal(result.user.email, 'guest@example.test')
  assert.equal(result.user.name, 'Holiday Guest')
  assert.equal(result.session.access_token, 'access-token')
})

test('Amplify auth service exposes a clear configuration error', async () => {
  const service = createAmplifyAuthService({
    backendFactory: async () => {
      throw new AuthenticationConfigurationError(
        'Amplify backend authentication is not configured.',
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
      error.message.includes('Amplify backend authentication is not configured'),
  )
})

test('Amplify auth service registers with a verification link callback', async () => {
  let signUpParams
  const fakeBackend = {
    auth: {
      signUp: {
        email: async (params) => {
          signUpParams = params
          return {
            data: {
              user: {
                id: 'sub-1',
                email: 'guest@example.test',
                name: 'Holiday Guest',
              },
              session: null,
            },
            error: null,
          }
        },
      },
    },
  }
  const service = createAmplifyAuthService({
    backendFactory: async () => fakeBackend,
  })

  await service.register({
    email: 'guest@example.test',
    password: 'Password1!',
    name: 'Holiday Guest',
    callbackURL: 'https://secret-santa-sorted.example/login?verified=true',
  })
  assert.deepEqual(signUpParams, {
    email: 'guest@example.test',
    password: 'Password1!',
    name: 'Holiday Guest',
    callbackURL: 'https://secret-santa-sorted.example/login?verified=true',
  })
})

test('Amplify verification callback uses the trusted frontend origin', () => {
  assert.equal(
    getVerificationCallbackUrl('https://secret-santa-sorted.example'),
    'https://secret-santa-sorted.example/login?verified=true',
  )
})

test('Amplify auth service resends an official verification link', async () => {
  let resendParams
  const fakeBackend = {
    auth: {
      resendVerificationEmail: async (params) => {
        resendParams = params
        return { data: {}, error: null }
      },
    },
  }
  const service = createAmplifyAuthService({
    backendFactory: async () => fakeBackend,
  })

  await service.resendVerificationEmail({
    email: 'guest@example.test',
    callbackURL: 'https://secret-santa-sorted.example/login?verified=true',
  })

  assert.deepEqual(resendParams, {
    email: 'guest@example.test',
    callbackURL: 'https://secret-santa-sorted.example/login?verified=true',
  })
})

test('Amplify auth service restores a session and signs out', async () => {
  let signOutCalled = false
  const fakeBackend = {
    auth: {
      getSession: async () => ({
        data: {
          session: {
            access_token: 'access-token',
            user: {
              id: 'sub-1',
              email: 'guest@example.test',
              name: 'Holiday Guest',
            },
          },
        },
        error: null,
      }),
      signOut: async () => {
        signOutCalled = true
        return { error: null }
      },
    },
  }
  const service = createAmplifyAuthService({
    backendFactory: async () => fakeBackend,
  })

  const restored = await service.restoreSession()
  assert.equal(restored.user.sub, 'sub-1')
  assert.equal(restored.session.access_token, 'access-token')

  await service.logout()
  assert.equal(signOutCalled, true)
})

test('Amplify auth service returns useful server errors', async () => {
  const service = createAmplifyAuthService({
    backendFactory: async () => ({
      auth: {
        signIn: {
          email: async () => ({
            data: null,
            error: {
              code: 'INVALID_EMAIL_OR_PASSWORD',
              message: 'Internal auth details',
            },
          }),
        },
      },
    }),
  })

  await assert.rejects(
    service.login({ email: 'guest@example.test', password: 'Password1!' }),
    (error) =>
      error instanceof AuthenticationError &&
      error.code === 'INVALID_EMAIL_OR_PASSWORD' &&
      error.message === 'The email address or password is incorrect.',
  )
})
