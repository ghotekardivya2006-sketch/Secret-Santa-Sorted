import { Link } from 'react-router-dom'
import Icon from '../Icon.jsx'

const navigationItems = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', to: '/dashboard' },
  { id: 'create-group', label: 'Create Group', icon: 'plus', to: '/create-group' },
  { id: 'join-group', label: 'Join Group', icon: 'people', to: '/join-group' },
  { id: 'groups', label: 'My Groups', icon: 'gift', to: '/my-groups' },
  { id: 'wishlist', label: 'My Wishlist', icon: 'heart', to: '/wishlist' },
  { id: 'budget', label: 'Budget Planner', icon: 'budget', to: '/budget-planner' },
  { id: 'gift-finder', label: 'Gift Finder', icon: 'leaf', to: '/gift-finder' },
  { id: 'assignment', label: 'My Assignment', icon: 'sparkle', to: '/assignment' },
  { id: 'profile', label: 'My Profile', icon: 'user', target: 'profile' },
  { id: 'logout', label: 'Logout', icon: 'logout', action: 'logout' },
]

function DashboardSidebar({ activeItem, isOpen, onSelect }) {
  return (
    <aside className={`dashboard-sidebar${isOpen ? ' dashboard-sidebar-open' : ''}`}>
      <Link className="dashboard-brand" to="/" aria-label="Secret Santa, Sorted home">
        <span className="dashboard-brand-icon"><Icon name="gift" /></span>
        <span>Secret Santa<span>, Sorted</span></span>
      </Link>

      <p className="sidebar-label">YOUR HOLIDAY HUB</p>
      <nav className="sidebar-navigation" aria-label="Dashboard navigation">
        {navigationItems.map((item) => {
          const className = [
              'sidebar-link',
              activeItem === item.id ? 'sidebar-link-active' : '',
              item.action === 'logout' ? 'sidebar-link-logout' : '',
            ].filter(Boolean).join(' ')
          const content = (
            <>
              <Icon name={item.icon} />
              <span>{item.label}</span>
              {item.id === 'dashboard' && <i className="sidebar-link-dot" />}
            </>
          )

          return item.to ? (
            <Link
              className={className}
              to={item.to}
              key={item.id}
              aria-current={activeItem === item.id ? 'page' : undefined}
              onClick={() => onSelect(item)}
            >
              {content}
            </Link>
          ) : (
            <button
              className={className}
              type="button"
              key={item.id}
              aria-current={activeItem === item.id ? 'page' : undefined}
              onClick={() => onSelect(item)}
            >
              {content}
            </button>
          )
        })}
      </nav>

      <div className="sidebar-demo-note">
        <span><Icon name="sparkle" /></span>
        <p>Demo preview<br />Your festive hub is a sample</p>
      </div>
    </aside>
  )
}

export default DashboardSidebar
