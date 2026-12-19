import { Link, useNavigate } from 'react-router-dom'
import Icon from '../Icon.jsx'
import { useAuth } from '../../auth/useAuth.js'
import {
  authenticatedSidebarItems,
  loggedOutSidebarItems,
} from '../../routes/navigationConfig.js'

function DashboardSidebar({ activeItem, isOpen, onSelect }) {
  const navigate = useNavigate()
  const { isAuthenticated, logout } = useAuth()
  const navigationItems = isAuthenticated
    ? authenticatedSidebarItems
    : loggedOutSidebarItems

  async function handleItem(item) {
    if (item.action === 'logout') {
      await logout()
      navigate('/login', { replace: true })
      return
    }
    onSelect(item)
  }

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
              onClick={() => handleItem(item)}
            >
              {content}
            </Link>
          ) : (
            <button
              className={className}
              type="button"
              key={item.id}
              aria-current={activeItem === item.id ? 'page' : undefined}
              onClick={() => handleItem(item)}
            >
              {content}
            </button>
          )
        })}
      </nav>

      <div className="sidebar-demo-note">
        <span><Icon name="sparkle" /></span>
        <p>{isAuthenticated ? 'Your festive hub' : 'Explore the wishlist'}<br />{isAuthenticated ? 'Signed-in navigation' : 'No login required'}</p>
      </div>
    </aside>
  )
}

export default DashboardSidebar
