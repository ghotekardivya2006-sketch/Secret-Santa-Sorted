export const homepageSectionLinks = [
  { label: 'Home', to: '/', end: true },
  { label: 'About', to: '/about' },
  { label: 'How It Works', to: '/how-it-works' },
]

export const loggedOutNavbarItems = [
  { label: 'Login', to: '/login', kind: 'route' },
  { label: 'Register', to: '/register', kind: 'route' },
  { label: 'Wishlist', to: '/wishlist', kind: 'route' },
  { label: 'Gift Finder', to: '/gift-finder', kind: 'route' },
]

export const loggedInNavbarItems = [
  { label: 'Dashboard', to: '/dashboard', kind: 'route' },
  { label: 'Create Group', to: '/create-group', kind: 'route' },
  { label: 'Join Group', to: '/join-group', kind: 'route' },
  { label: 'Wishlist', to: '/wishlist', kind: 'route' },
  { label: 'My Groups', to: '/groups', kind: 'route' },
  { label: 'Budget Planner', to: '/budget', kind: 'route' },
  { label: 'Gift Finder', to: '/gift-finder', kind: 'route' },
  { label: 'Profile', to: '/profile', kind: 'route' },
  { label: 'Logout', kind: 'logout' },
]

export const authenticatedSidebarItems = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', to: '/dashboard' },
  { id: 'create-group', label: 'Create Group', icon: 'plus', to: '/create-group' },
  { id: 'join-group', label: 'Join Group', icon: 'people', to: '/join-group' },
  { id: 'groups', label: 'My Groups', icon: 'gift', to: '/groups' },
  { id: 'wishlist', label: 'My Wishlist', icon: 'heart', to: '/wishlist' },
  { id: 'budget', label: 'Budget Planner', icon: 'budget', to: '/budget' },
  { id: 'gift-finder', label: 'Gift Finder', icon: 'leaf', to: '/gift-finder' },
  { id: 'assignment', label: 'My Assignment', icon: 'sparkle', to: '/assignment' },
  { id: 'profile', label: 'My Profile', icon: 'user', to: '/profile' },
  { id: 'logout', label: 'Logout', icon: 'logout', action: 'logout' },
]

export const loggedOutSidebarItems = [
  { id: 'home', label: 'Home', icon: 'dashboard', to: '/' },
  { id: 'wishlist', label: 'My Wishlist', icon: 'heart', to: '/wishlist' },
  { id: 'login', label: 'Login', icon: 'user', to: '/login' },
  { id: 'register', label: 'Register', icon: 'people', to: '/register' },
]
