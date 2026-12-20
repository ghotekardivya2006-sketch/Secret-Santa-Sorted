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
