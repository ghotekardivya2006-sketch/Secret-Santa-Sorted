export function resolveProtectedRouteAccess({ isAuthenticated, loading }) {
  if (loading) return 'loading'
  if (!isAuthenticated) return 'redirect'
  return 'allow'
}
