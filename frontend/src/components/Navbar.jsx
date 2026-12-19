import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'
import {
  homepageSectionLinks,
  loggedInNavbarItems,
  loggedOutNavbarItems,
} from '../routes/navigationConfig.js'
import './Navbar.css'

function Navbar({ menuOpen, onMenuToggle, onNavigate }) {
  const navigate = useNavigate()
  const { isAuthenticated, logout } = useAuth()

  function handleNavigate() {
    onNavigate()
  }

  async function handleLogout() {
    await logout()
    handleNavigate()
    navigate('/login', { replace: true })
  }

  return (
    <header className="site-header">
      <nav className="navbar page-shell" aria-label="Main navigation">
        <Link className="brand" to="/" onClick={handleNavigate} aria-label="Secret Santa, Sorted home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 42 42" fill="none">
              <path d="M8 16h26v19H8z" fill="currentColor" />
              <path d="M18 16h6v19h-6zM8 22h26v5H8z" fill="#D9B66A" />
              <path d="M21 16c-9 0-10-10-4-10 3 0 4 5 4 10Zm1 0c9 0 10-10 4-10-3 0-4 5-4 10Z" fill="#D9B66A" />
              <path d="M21 2v3M5 10l3 2m29-2-3 2" stroke="#D9B66A" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </span>
          <span className="brand-name">Secret Santa<span>, Sorted</span></span>
        </Link>

        <button
          className={`menu-toggle${menuOpen ? ' is-open' : ''}`}
          type="button"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="primary-links"
          onClick={onMenuToggle}
        >
          <span />
          <span />
          <span />
        </button>

        <div className={`nav-content${menuOpen ? ' nav-content-open' : ''}`} id="primary-links">
          <div className="nav-links">
            {homepageSectionLinks.map((link) => (
              <NavLink
                className={({ isActive }) =>
                  isActive ? 'nav-link active' : 'nav-link'
                }
                to={link.to}
                end={link.end}
                key={link.label}
                onClick={handleNavigate}
              >
                {link.label}
              </NavLink>
            ))}
          </div>
          <div className="nav-account-links">
            {(isAuthenticated ? loggedInNavbarItems : loggedOutNavbarItems).map((item) => (
              item.kind === 'logout' ? (
                <button
                  className="nav-logout"
                  type="button"
                  key={item.label}
                  onClick={handleLogout}
                >
                  {item.label}
                </button>
              ) : (
                <Link
                  className={item.label === 'Register' ? 'nav-register' : 'nav-login'}
                  to={item.to}
                  key={item.label}
                  onClick={handleNavigate}
                >
                  {item.label}
                </Link>
              )
            ))}
          </div>
        </div>
      </nav>
    </header>
  )
}

export default Navbar
