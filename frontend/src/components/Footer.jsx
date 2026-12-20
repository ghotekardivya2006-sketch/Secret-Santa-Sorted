import { Link } from 'react-router-dom'
import './Footer.css'

function Footer() {
  return (
    <footer className="site-footer">
      <div className="page-shell footer-main">
        <div className="footer-brand-block">
          <Link className="footer-brand" to="/">
            <span className="footer-brand-mark" aria-hidden="true">✦</span>
            <span>Secret Santa<span>, Sorted</span></span>
          </Link>
          <p>Bringing a little more magic to the way we celebrate together.</p>
        </div>
        <div className="footer-links">
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <Link to="/how-it-works">How It Works</Link>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </div>
        <div className="footer-holly" aria-hidden="true">
          <span>✦</span><i /><span>✧</span><i /><span>✦</span>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="page-shell footer-bottom-inner">
          <p>&copy; Secret Santa, Sorted</p>
          <p>Made for a little more Christmas magic <span aria-hidden="true">♥</span></p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
