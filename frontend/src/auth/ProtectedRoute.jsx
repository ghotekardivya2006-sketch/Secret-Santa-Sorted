import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './useAuth.js'
import { resolveProtectedRouteAccess } from './routeAccess.js'

export function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()

  const access = resolveProtectedRouteAccess({ isAuthenticated, loading })

  if (access === 'loading') {
    return <div className="auth-loading" role="status">Loading your session…</div>
  }

  if (access === 'redirect') {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}
