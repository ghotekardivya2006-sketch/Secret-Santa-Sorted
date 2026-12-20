import { getBackendClient } from './backendClient.js'
import {
  AuthenticationConfigurationError,
  AuthenticationError,
} from './authErrors.js'

function normalizeAmplifyError(error) {
  if (error instanceof AuthenticationConfigurationError) return error

  const code = error?.code || error?.name || 'AUTHENTICATION_FAILED'
  const messages = {
    USER_ALREADY_EXISTS: 'An account already exists for this email address.',
    EMAIL_ALREADY_EXISTS: 'An account already exists for this email address.',
    INVALID_EMAIL_OR_PASSWORD: 'The email address or password is incorrect.',
    INVALID_CREDENTIALS: 'The email address or password is incorrect.',
    EMAIL_NOT_VERIFIED: 'Verify your email address before signing in.',
    USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'An account already exists for this email address.',
    EMAIL_PASSWORD_SIGN_UP_DISABLED: 'Account creation is unavailable for this backend.',
    INVALID_CALLBACK_URL: 'The verification link destination is not trusted by this backend.',
    PASSWORD_TOO_SHORT: 'The password does not meet the account requirements.',
    over_request_rate_limit: 'Too many verification emails were requested. Please wait and try again.',
    INVALID_OTP: 'The verification code is incorrect.',
    EXPIRED_OTP: 'The verification code has expired. Request a new code.',
    INVALID_PASSWORD: 'The password does not meet the account requirements.',
    INVALID_EMAIL: 'Enter a valid email address.',
    TOO_MANY_REQUESTS: 'Too many attempts were made. Please wait and try again.',
    NETWORK_ERROR: 'The authentication service could not be reached.',
  }

  return new AuthenticationError(
    messages[code] || error?.message || 'Authentication failed. Please try again.',
    code,
  )
}

function sessionToUser(session) {
  const authUser = session?.user
  if (!authUser) return null

  return {
    id: authUser.id,
    sub: authUser.id,
    email: authUser.email,
    name: authUser.name,
  }
}

function throwIfAuthError(result) {
  if (result?.error) throw normalizeAmplifyError(result.error)
  return result
}

export function getVerificationCallbackUrl(origin) {
  return `${origin.replace(/\/+$/, '')}/login?verified=true`
}

export function createAmplifyAuthService({
  backendFactory = getBackendClient,
} = {}) {
  async function register({ email, password, name, callbackURL }) {
    const backend = await backendFactory()
    const result = throwIfAuthError(
      await backend.auth.signUp.email({ email, password, name, callbackURL }),
    )
    const session = result.data?.session

    return {
      email,
      userConfirmed: Boolean(session),
      user: sessionToUser(session),
    }
  }

  async function resendVerificationEmail({ email, callbackURL }) {
    const backend = await backendFactory()
    throwIfAuthError(
      await backend.auth.resendVerificationEmail({ email, callbackURL }),
    )
    return { email }
  }

  async function login({ email, password }) {
    const backend = await backendFactory()
    const result = throwIfAuthError(
      await backend.auth.signIn.email({ email, password }),
    )
    const session = result.data?.session

    if (!session) {
      throw new AuthenticationError(
        'Additional sign-in steps are required before this account can be used.',
        'ADDITIONAL_SIGN_IN_REQUIRED',
      )
    }

    return {
      session,
      user: sessionToUser(session),
    }
  }

  async function restoreSession() {
    const backend = await backendFactory()
    const result = throwIfAuthError(await backend.auth.getSession())
    const session = result.data?.session
    return session ? { session, user: sessionToUser(session) } : null
  }

  async function getAccessToken() {
    const backend = await backendFactory()
    const result = throwIfAuthError(await backend.auth.getSession())
    return result.data?.session?.access_token || null
  }

  async function updateProfile({ name }) {
    const backend = await backendFactory()
    const result = throwIfAuthError(await backend.auth.updateUser({ name }))
    const authUser = result.data?.user
    return {
      id: authUser?.id,
      sub: authUser?.id,
      email: authUser?.email,
      name: authUser?.name,
    }
  }

  async function logout() {
    const backend = await backendFactory()
    throwIfAuthError(await backend.auth.signOut())
  }

  return {
    register,
    resendVerificationEmail,
    login,
    restoreSession,
    getAccessToken,
    updateProfile,
    logout,
  }
}

export const amplifyAuth = createAmplifyAuthService()
export { normalizeAmplifyError }
