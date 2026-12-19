export class ApiError extends Error {
  constructor(message, status, code) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

function getApiBaseUrl() {
  return import.meta.env?.VITE_API_BASE_URL || ''
}

function buildUrl(baseUrl, path) {
  if (!baseUrl) {
    throw new ApiError(
      'API is not configured. Set VITE_API_BASE_URL.',
      0,
      'API_NOT_CONFIGURED',
    )
  }
  return `${baseUrl.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`
}

export async function requestApi({
  path,
  method = 'GET',
  body,
  accessToken,
  idempotencyKey,
  signal,
  baseUrl = getApiBaseUrl(),
  fetchImpl = globalThis.fetch,
} = {}) {
  if (typeof fetchImpl !== 'function') {
    throw new ApiError('The browser fetch API is unavailable.', 0, 'FETCH_UNAVAILABLE')
  }

  const headers = {
    Accept: 'application/json',
  }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`
  if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey

  const response = await fetchImpl(buildUrl(baseUrl, path), {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  })

  const text = await response.text()
  let payload = null
  if (text) {
    try {
      payload = JSON.parse(text)
    } catch {
      payload = null
    }
  }

  if (!response.ok) {
    const error = payload?.error || {}
    throw new ApiError(
      error.message || `The request failed with status ${response.status}.`,
      response.status,
      error.code || 'REQUEST_FAILED',
    )
  }

  return payload
}

export function createApiClient({
  getAccessToken,
  onUnauthorized,
  baseUrl = getApiBaseUrl(),
  fetchImpl = globalThis.fetch,
} = {}) {
  return async function apiRequest(path, options = {}) {
    let accessToken
    if (getAccessToken) {
      accessToken = await getAccessToken()
    }

    try {
      return await requestApi({
        path,
        accessToken,
        baseUrl,
        fetchImpl,
        ...options,
      })
    } catch (error) {
      if (error instanceof ApiError && error.status === 401 && onUnauthorized) {
        await onUnauthorized()
      }
      throw error
    }
  }
}
