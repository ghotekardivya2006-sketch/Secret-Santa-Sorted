const DEFAULT_ALLOWED_ORIGIN = 'http://localhost:5173'

export function jsonResponse(statusCode, payload) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': process.env.ALLOWED_ORIGIN || DEFAULT_ALLOWED_ORIGIN,
      Vary: 'Origin',
    },
    body: JSON.stringify(payload),
  }
}

export function errorResponse(statusCode, code, message) {
  return jsonResponse(statusCode, {
    error: { code, message },
  })
}

export function notImplemented(operation) {
  return jsonResponse(501, {
    error: {
      code: 'NOT_IMPLEMENTED',
      message: `${operation} is scaffolded but not implemented. No data was changed.`,
    },
  })
}
