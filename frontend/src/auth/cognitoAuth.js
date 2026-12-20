export class AuthenticationConfigurationError extends Error {
  constructor(message) {
    super(message)
    this.name = 'AuthenticationConfigurationError'
  }
}

export class AuthenticationError extends Error {
  constructor(message, code) {
    super(message)
    this.name = 'AuthenticationError'
    this.code = code
  }
}

const STORAGE_MODE_KEY = 'secret-santa-sorted:auth-storage-mode'

function getEnvironment() {
  return import.meta.env || {}
}

function getStorageMode() {
  try {
    return window.localStorage.getItem(STORAGE_MODE_KEY) === 'session'
      ? 'session'
      : 'local'
  } catch {
    return 'local'
  }
}

function getStorage(mode = getStorageMode()) {
  return mode
}

function setStorageMode(remember) {
  try {
    window.localStorage.setItem(STORAGE_MODE_KEY, remember ? 'local' : 'session')
  } catch {
    // Cognito can still use the selected browser storage for this session.
  }
}

async function createAuth(storageMode = getStorage()) {
  const {
    createCognitoAuth,
    localStorageAdapter,
    sessionStorageAdapter,
  } = await import('amazon-cognito-identity-js')
  const env = getEnvironment()
  const userPoolId = env.VITE_COGNITO_USER_POOL_ID
  const clientId = env.VITE_COGNITO_CLIENT_ID

  if (!userPoolId || !clientId) {
    throw new AuthenticationConfigurationError(
      'Cognito is not configured. Set VITE_COGNITO_USER_POOL_ID and VITE_COGNITO_CLIENT_ID.',
    )
  }

  return createCognitoAuth({
    userPoolId,
    clientId,
    tokenStorage: storageMode === 'session'
      ? sessionStorageAdapter
      : localStorageAdapter,
  })
}

function normalizeCognitoError(error) {
  if (error instanceof AuthenticationConfigurationError) return error
  const code = error?.code || error?.name || 'AUTHENTICATION_FAILED'
  const messages = {
    UsernameExistsException: 'An account already exists for this email address.',
    UserNotConfirmedException: 'Confirm your email address before signing in.',
    NotAuthorizedException: 'The email address or password is incorrect.',
    UserNotFoundException: 'No account was found for this email address.',
    CodeMismatchException: 'The verification code is incorrect.',
    ExpiredCodeException: 'The verification code has expired. Request a new code.',
    LimitExceededException: 'Too many attempts were made. Please wait and try again.',
    InvalidPasswordException: 'The password does not meet the account requirements.',
    InvalidParameterException: 'One or more authentication values are invalid.',
    NetworkError: 'The authentication service could not be reached.',
  }

  return new AuthenticationError(
    messages[code] || error?.message || 'Authentication failed. Please try again.',
    code,
  )
}

function sessionToUser(authUser, attributes = {}, session) {
  const idPayload = session?.tokens?.idToken?.payload || {}
  const accessPayload = session?.tokens?.accessToken?.payload || {}
  return {
    sub: accessPayload.sub || idPayload.sub || authUser.userId,
    email: attributes.email || idPayload.email || authUser.username,
    name: attributes.name || idPayload.name || attributes.email || authUser.username,
  }
}

export function createCognitoAuthService({
  authFactory = createAuth,
  storageModeGetter = getStorageMode,
  storageModeSetter = setStorageMode,
} = {}) {
  async function register({ email, password, name }) {
    const auth = await authFactory()
    try {
      const result = await auth.signUp({
        username: email,
        password,
        options: {
          userAttributes: { name, email },
        },
      })
      return {
        email,
        userConfirmed: result.isSignUpComplete,
      }
    } catch (error) {
      throw normalizeCognitoError(error)
    } finally {
      auth.dispose()
    }
  }

  async function confirmEmail({ email, code }) {
    const auth = await authFactory()
    try {
      await auth.confirmSignUp({
        username: email,
        confirmationCode: code,
        options: { forceAliasCreation: true },
      })
      return { email }
    } catch (error) {
      throw normalizeCognitoError(error)
    } finally {
      auth.dispose()
    }
  }

  async function resendConfirmationCode(email) {
    const auth = await authFactory()
    try {
      await auth.resendSignUpCode({ username: email })
      return { email }
    } catch (error) {
      throw normalizeCognitoError(error)
    } finally {
      auth.dispose()
    }
  }

  async function login({ email, password, remember = true }) {
    storageModeSetter(remember)
    const auth = await authFactory(getStorage(remember ? 'local' : 'session'))
    try {
      const result = await auth.signIn({
        username: email,
        password,
        options: { authFlowType: 'USER_SRP_AUTH' },
      })
      if (!result.isSignedIn) {
        throw new AuthenticationError(
          'Additional sign-in steps are required before this account can be used.',
          'ADDITIONAL_SIGN_IN_REQUIRED',
        )
      }
      const session = await auth.fetchAuthSession()
      const authUser = await auth.getCurrentUser()
      const attributes = await auth.fetchUserAttributes()
      return {
        session,
        user: sessionToUser(authUser, attributes, session),
      }
    } catch (error) {
      throw normalizeCognitoError(error)
    } finally {
      auth.dispose?.()
    }
  }

  async function restoreSession() {
    const auth = await authFactory(getStorage(storageModeGetter()))
    try {
      const authUser = await auth.getCurrentUser()
      const session = await auth.fetchAuthSession()
      if (!session?.tokens?.accessToken) return null
      const attributes = await auth.fetchUserAttributes()
      return { session, user: sessionToUser(authUser, attributes, session) }
    } catch (error) {
      if (error?.name === 'UserUnAuthenticatedException') return null
      throw normalizeCognitoError(error)
    } finally {
      auth.dispose?.()
    }
  }

  async function getAccessToken() {
    const auth = await authFactory(getStorage(storageModeGetter()))
    try {
      const session = await auth.fetchAuthSession()
      return session?.tokens?.accessToken?.toString() || null
    } catch (error) {
      throw normalizeCognitoError(error)
    } finally {
      auth.dispose?.()
    }

  }

  async function updateProfile({ name }) {
    const auth = await authFactory(getStorage(storageModeGetter()))
    try {
      await auth.updateUserAttributes({
        userAttributes: { name },
      })
      const authUser = await auth.getCurrentUser()
      const session = await auth.fetchAuthSession()
      const attributes = await auth.fetchUserAttributes()
      return sessionToUser(authUser, attributes, session)
    } catch (error) {
      throw normalizeCognitoError(error)
    } finally {
      auth.dispose?.()
    }
  }

  async function logout() {
    const auth = await authFactory(getStorage(storageModeGetter()))
    try {
      await auth.signOut({ global: false })
    } catch (error) {
      throw normalizeCognitoError(error)
    } finally {
      auth.dispose()
    }
  }

  return {
    register,
    confirmEmail,
    resendConfirmationCode,
    login,
    restoreSession,
    getAccessToken,
    updateProfile,
    logout,
  }
}

export const cognitoAuth = createCognitoAuthService()
export { normalizeCognitoError }
