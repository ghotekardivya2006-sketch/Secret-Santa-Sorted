import { createClient } from '@aws-amplifygen3/backend-client-js'
import { AuthenticationConfigurationError } from './authErrors.js'

let backend

export function getBackendClient() {
  if (backend) return backend

  const backendUrl = import.meta.env.AMPLIFY_BACKEND_URL
  const publishableKey = import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY

  if (!backendUrl || !publishableKey) {
    throw new AuthenticationConfigurationError(
      'Amplify backend authentication is not configured. Set AMPLIFY_BACKEND_URL and AMPLIFY_BACKEND_PUBLISHABLE_KEY.',
    )
  }

  backend = createClient(backendUrl, publishableKey)
  return backend
}
