import { Link } from 'react-router-dom'
import Icon from '../Icon.jsx'
import './AuthLayout.css'

function AuthLayout({
  mode,
  title,
  subtitle,
  storyTitle,
  storyHighlight,
  storySubtitle,
  alternateText,
  alternateLabel,
  alternateTo,
  children,
}) {
  const isRegister = mode === 'register'

  return (
    <div className={`auth-page auth-page-${mode}`}>
      <div className="auth-page-glow" aria-hidden="true" />
      <div className="auth-page-shell">
        <header className="auth-header">
          <Link className="auth-brand" to="/" aria-label="Secret Santa, Sorted home">
            <span className="auth-brand-mark" aria-hidden="true">
              <svg viewBox="0 0 42 42" fill="none">
                <path d="M8 16h26v19H8z" fill="currentColor" />
                <path d="M18 16h6v19h-6zM8 22h26v5H8z" fill="#E8C77D" />
                <path d="M21 16c-9 0-10-10-4-10 3 0 4 5 4 10Zm1 0c9 0 10-10 4-10-3 0-4 5-4 10Z" fill="#E8C77D" />
              </svg>
            </span>
            <span>Secret Santa<span>, Sorted</span></span>
          </Link>
          <Link className="auth-home-link" to="/">
            <Icon name="arrow" /> Back to home
          </Link>
        </header>

        <main className="auth-main">
          <section className="auth-story" aria-label="Holiday welcome">
            <p className="auth-story-eyebrow">
              <Icon name="snowflake" /> A little more wonder this Christmas
            </p>
            <h1>
              {storyTitle || (isRegister ? 'Make new holiday' : 'Bring a little more')}{' '}
              <em>{storyHighlight || (isRegister ? 'memories.' : 'magic.')}</em>
            </h1>
            <p className="auth-story-copy">
              {storySubtitle ||
                'Gather your favorite people, celebrate the little things, and make this season one to remember.'}
            </p>
            <div className="auth-illustration" aria-hidden="true">
              <svg viewBox="0 0 520 320" fill="none">
                <circle cx="260" cy="158" r="132" fill="#F8EED8" fillOpacity=".06" stroke="#E8C77D" strokeOpacity=".22" />
                <circle cx="369" cy="83" r="22" fill="#E8C77D" fillOpacity=".88" />
                <path d="m75 256 50-105 50 105H75Z" fill="#27674A" />
                <path d="m87 229 38-79 38 79H87Z" fill="#367854" />
                <path d="m100 201 25-51 25 51h-50Z" fill="#468965" />
                <path d="M121 256h8v28h-8z" fill="#A87947" />
                <path d="m360 256 50-105 50 105h-100Z" fill="#1D563F" />
                <path d="m372 229 38-79 38 79h-76Z" fill="#2C704F" />
                <path d="m385 201 25-51 25 51h-50Z" fill="#428360" />
                <path d="M406 256h8v28h-8z" fill="#A87947" />
                <path d="M58 284h404" stroke="#E5D4B5" strokeOpacity=".62" strokeWidth="2" />
                <g className="auth-illustration-gift gift-one">
                  <path d="M183 216h72v67h-72z" fill="#8E2F3B" />
                  <path d="M213 216h12v67h-12zM183 236h72v10h-72z" fill="#E8C77D" />
                  <path d="M219 216c-24-2-26-26-11-26 8 0 11 11 11 26Zm2 0c24-2 26-26 11-26-8 0-11 11-11 26Z" fill="#E8C77D" />
                </g>
                <g className="auth-illustration-gift gift-two">
                  <path d="M269 239h58v44h-58z" fill="#C49A50" />
                  <path d="M292 239h11v44h-11zM269 251h58v8h-58z" fill="#FFF6E7" />
                  <path d="M297 239c-16-2-17-17-8-17 5 0 8 7 8 17Zm2 0c16-2 17-17 8-17-5 0-8 7-8 17Z" fill="#FFF6E7" />
                </g>
                <path d="M211 105v20m-10-10h20m-17-7 14 14m0-14-14 14" stroke="#E8C77D" strokeOpacity=".8" strokeWidth="2" strokeLinecap="round" />
                <path d="M322 157v14m-7-7h14m-12-5 10 10m0-10-10 10" stroke="#FFF6E7" strokeOpacity=".8" strokeWidth="2" strokeLinecap="round" />
                <circle cx="168" cy="121" r="3" fill="#FFF6E7" />
                <circle cx="344" cy="211" r="4" fill="#E8C77D" />
                <circle cx="246" cy="87" r="3" fill="#E8C77D" />
                <circle cx="295" cy="115" r="2" fill="#FFF6E7" />
              </svg>
            </div>
            <div className="auth-story-caption">
              <span aria-hidden="true">✦</span>
              <span>Good things are better when shared</span>
            </div>
          </section>

          <section className="auth-card" aria-labelledby="auth-form-title">
            <div className="auth-card-heading">
              <span className="auth-card-icon" aria-hidden="true">
                <Icon name={isRegister ? 'people' : 'gift'} />
              </span>
              <p className="auth-card-eyebrow">
                {isRegister ? 'A seat at the table' : 'Welcome back'}
              </p>
              <h2 id="auth-form-title">{title}</h2>
              <p>{subtitle}</p>
            </div>
            {children}
            <p className="auth-switch">
              {alternateText} <Link to={alternateTo}>{alternateLabel}</Link>
            </p>
            <div className="auth-demo-note">
              <Icon name="lock" />
              <p>Authentication is handled by Amplify Better Auth. Your credentials are never stored in this frontend.</p>
            </div>
          </section>
        </main>

        <footer className="auth-footer">
          <span>© Secret Santa, Sorted</span>
          <span>Made for a little more Christmas magic <b aria-hidden="true">♥</b></span>
        </footer>
      </div>
    </div>
  )
}

export default AuthLayout
