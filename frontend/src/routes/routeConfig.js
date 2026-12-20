export const publicRouteDefinitions = [
  { key: 'home', path: '/' },
  { key: 'login', path: '/login' },
  { key: 'register', path: '/register' },
  { key: 'wishlist', path: '/wishlist' },
  { key: 'gift-finder', path: '/gift-finder' },
  { key: 'about', path: '/about' },
  { key: 'how-it-works', path: '/how-it-works' },
]

export const protectedRouteDefinitions = [
  { key: 'dashboard', path: '/dashboard' },
  { key: 'create-group', path: '/create-group' },
  { key: 'join-group', path: '/join-group' },
  { key: 'groups', path: '/groups' },
  { key: 'my-groups', path: '/my-groups' },
  { key: 'budget', path: '/budget' },
  { key: 'budget-planner', path: '/budget-planner' },
  { key: 'assignments', path: '/assignments' },
  { key: 'assignment', path: '/assignment' },
  { key: 'profile', path: '/profile' },
]

export function isProtectedRoute(pathname) {
  return protectedRouteDefinitions.some((route) => route.path === pathname)
}
