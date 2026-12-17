import { useState } from 'react'
import { Link } from 'react-router-dom'
import './Navbar.css'

function Navbar({ menuOpen, onMenuToggle, onNavigate }) {
  const [active, setActive] = useState('Home')
  const links = [
    { label: 'Home', href: '#home' },
    { label: 'About', href: '#about' },
    { label: 'How It Works', href: '#how-it-works' },
  ]

  function navigate(label) {
    setActive(label)
    onNavigate()
  }

  return (
    <header className="site-header">
      <nav className="navbar page-shell" aria-label="Main navigation">
        <a className="brand" href="#home" onClick={() => navigate('Home')} aria-label="Secret Santa, Sorted home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 42 42" fill="none">
              <path d="M8 16h26v19H8z" fill="currentColor" />
              <path d="M18 16h6v19h-6zM8 22h26v5H8z" fill="#D9B66A" />
              <path d="M21 16c-9 0-10-10-4-10 3 0 4 5 4 10Zm1 0c9 0 10-10 4-10-3 0-4 5-4 10Z" fill="#D9B66A" />
              <path d="M21 2v3M5 10l3 2m29-2-3 2" stroke="#D9B66A" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </span>
          <span className="brand-name">Secret Santa<span>, Sorted</span></span>
        </a>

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
            {links.map((link) => (
              <a
                className={active === link.label ? 'nav-link active' : 'nav-link'}
                href={link.href}
                key={link.label}
                onClick={() => navigate(link.label)}
              >
                {link.label}
              </a>
            ))}
          </div>
          <div className="nav-account-links">
            <Link className="nav-login" to="/login" onClick={() => navigate('Login')}>Login</Link>
            <Link className="nav-register" to="/register" onClick={() => navigate('Register')}>Register</Link>
          </div>
        </div>
      </nav>
    </header>
  )
}

export default Navbar
