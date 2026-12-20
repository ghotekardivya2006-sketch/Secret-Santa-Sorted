export function getLocationTarget(location) {
  if (!location) return '/dashboard'
  if (typeof location === 'string') return location

  const pathname = location.pathname || '/dashboard'
  return `${pathname}${location.search || ''}${location.hash || ''}`
}

export function getPostLoginDestination(location) {
  const requestedLocation = location?.state?.from
  return requestedLocation ? getLocationTarget(requestedLocation) : '/dashboard'
}

export function isEmailVerificationSuccess(location) {
  return location?.state?.verified === true
    || new URLSearchParams(location?.search || '').get('verified') === 'true'
}
