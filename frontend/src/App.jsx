import { useEffect, useState } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import Footer from './components/Footer.jsx'
import Icon from './components/Icon.jsx'
import Navbar from './components/Navbar.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import CreateGroupPage from './pages/CreateGroupPage.jsx'
import JoinGroupPage from './pages/JoinGroupPage.jsx'
import MyGroupsPage from './pages/MyGroupsPage.jsx'
import WishlistPage from './pages/WishlistPage.jsx'
import BudgetPlannerPage from './pages/BudgetPlannerPage.jsx'
import GiftFinderPage from './pages/GiftFinderPage.jsx'
import AssignmentsOrganizerPage from './pages/AssignmentsOrganizerPage.jsx'
import MyAssignmentPage from './pages/MyAssignmentPage.jsx'
import { AuthProvider } from './auth/AuthProvider.jsx'
import { ProtectedRoute } from './auth/ProtectedRoute.jsx'
import { AssignmentDemoProvider } from './contexts/AssignmentDemoContext.jsx'
import './App.css'

const steps = [
  {
    number: '01',
    icon: 'gift',
    title: 'Create Your Group',
    description:
      'Start a Christmas exchange for your family, friends, or favorite work crew.',
  },
  {
    number: '02',
    icon: 'people',
    title: 'Invite Your Friends',
    description:
      'Bring everyone into the celebration and get the festive plans underway.',
  },
  {
    number: '03',
    icon: 'sparkle',
    title: 'Discover Your Secret Santa',
    description:
      'Get ready for a lovely surprise and make someone feel extra special.',
  },
]

const values = [
  {
    icon: 'heart',
    title: 'Create unforgettable memories',
    description: 'Make your holiday gathering a tradition people look forward to.',
  },
  {
    icon: 'people',
    title: 'Bring everyone together',
    description: 'Celebrate with friends, family, or colleagues near and far.',
  },
  {
    icon: 'gift',
    title: 'Make gifting feel easier',
    description: 'Spend less time coordinating and more time enjoying the season.',
  },
]

const features = [
  {
    icon: 'lock',
    title: 'Private Secret Santa Assignments',
    description:
      'A private assignment reveal is part of the planned exchange experience.',
  },
  {
    icon: 'wishlist',
    title: 'Personal Wishlists',
    description:
      'Planned wishlists will give your Secret Santa a thoughtful place to start.',
  },
  {
    icon: 'budget',
    title: 'Custom Gift Budgets',
    description:
      'Planned budget settings will help everyone know what to expect.',
  },
  {
    icon: 'people',
    title: 'Easy Group Management',
    description:
      'Planned group tools will keep guest lists and exchange details together.',
  },
  {
    icon: 'shuffle',
    title: 'Fair Random Assignments',
    description:
      'A fair random draw is planned to help every guest find a recipient.',
  },
  {
    icon: 'shield',
    title: 'Secure User Accounts',
    description:
      'Account security is planned. Login and registration are not active yet.',
  },
]

const snowflakes = Array.from({ length: 18 }, (_, index) => index)

function Snowfall() {
  return (
    <div className="snowfall" aria-hidden="true">
      {snowflakes.map((flake) => (
        <span
          className="snowflake"
          key={flake}
          style={{
            '--flake-x': `${(flake * 37) % 100}%`,
            '--flake-duration': `${10 + (flake % 8)}s`,
            '--flake-delay': `${(flake % 9) * -1.15}s`,
            '--flake-size': `${3 + (flake % 4)}px`,
          }}
        />
      ))}
    </div>
  )
}

function HolidayIllustration() {
  return (
    <div className="holiday-art" aria-hidden="true">
      <div className="art-halo" />
      <div className="holiday-lights">
        <i /><i /><i /><i /><i /><i /><i />
      </div>
      <div className="floating-ornament ornament-one" />
      <div className="floating-ornament ornament-two" />
      <div className="floating-gift">
        <span />
        <i />
      </div>
      <svg className="holiday-scene" viewBox="0 0 520 470" fill="none">
        <path d="M45 391h430" stroke="#E8DDC6" strokeWidth="2" />
        <path d="M98 392V177l113-91 113 91v215" fill="#FFF9EC" />
        <path d="M98 177 211 86l113 91" stroke="#E7D7B5" strokeWidth="5" />
        <path d="M118 177h186v215H118z" fill="#F4E9D3" />
        <path d="M134 192h154v200H134z" fill="#1C4E3D" />
        <path d="M211 192v200M134 291h154" stroke="#F7EEDC" strokeWidth="7" />
        <path d="M199 392V278h25v114" fill="#D9BE8D" />
        <path d="m76 391 43-97 42 97" fill="#23634C" />
        <path d="m84 367 35-77 35 77" fill="#2C7557" />
        <path d="m94 343 25-53 25 53" fill="#398365" />
        <path d="M119 294v97" stroke="#D3B279" strokeWidth="5" />
        <circle cx="104" cy="355" r="4" fill="#E9BD69" />
        <circle cx="132" cy="370" r="4" fill="#F7EEE0" />
        <circle cx="119" cy="328" r="4" fill="#E9BD69" />
        <path d="m359 391 43-97 42 97" fill="#1D563F" />
        <path d="m367 367 35-77 35 77" fill="#28714F" />
        <path d="m377 343 25-53 25 53" fill="#378462" />
        <path d="M402 294v97" stroke="#D3B279" strokeWidth="5" />
        <circle cx="387" cy="355" r="4" fill="#F7EEE0" />
        <circle cx="415" cy="370" r="4" fill="#E9BD69" />
        <circle cx="402" cy="328" r="4" fill="#F7EEE0" />
        <path d="M180 321h63v57h-63z" fill="#8E2F3B" />
        <path d="M207 321h10v57h-10z" fill="#E9BD69" />
        <path d="M180 337h63v9h-63z" fill="#E9BD69" />
        <path d="M211 321c-20-2-22-21-9-21 7 0 10 9 10 21Zm2 0c20-2 22-21 9-21-7 0-10 9-10 21Z" fill="#E9BD69" />
        <path d="M260 345h43v42h-43z" fill="#D8A84E" />
        <path d="M278 345h8v42h-8z" fill="#FFF1D2" />
        <path d="M260 357h43v7h-43z" fill="#FFF1D2" />
        <path d="M280 345c-14-2-15-15-7-15 5 0 7 7 7 15Zm2 0c14-2 15-15 7-15-5 0-7 7-7 15Z" fill="#FFF1D2" />
        <path d="M211 194V99M166 135h90" stroke="#DCC89F" strokeWidth="2" />
        <circle cx="211" cy="112" r="5" fill="#EAC16E" />
        <circle cx="211" cy="166" r="5" fill="#EAC16E" />
        <circle cx="176" cy="135" r="5" fill="#EAC16E" />
        <circle cx="246" cy="135" r="5" fill="#EAC16E" />
        <path d="M354 190c9-13 9-27 0-40-9 13-9 27 0 40Z" fill="#8E2F3B" />
        <path d="M354 190c-14-6-26-3-35 9 15 3 27 0 35-9Z" fill="#438466" />
        <path d="M354 190c14-6 26-3 35 9-15 3-27 0-35-9Z" fill="#438466" />
        <circle cx="354" cy="191" r="5" fill="#EAC16E" />
        <path d="M354 199v13" stroke="#438466" strokeWidth="3" />
        <path d="M75 248c-10-10-10-22 0-32 10 10 10 22 0 32Z" fill="#FFF9EC" />
        <path d="M437 228c-8-8-8-18 0-26 8 8 8 18 0 26Z" fill="#FFF9EC" />
        <path d="M72 264v18m-9-9h18m-15-6 12 12m0-12-12 12" stroke="#E9BD69" strokeWidth="2" strokeLinecap="round" />
        <path d="M440 247v14m-7-7h14m-12-5 10 10m0-10-10 10" stroke="#E9BD69" strokeWidth="2" strokeLinecap="round" />
        <path d="M152 405c15-9 30-9 45 0m93 0c15-9 30-9 45 0" stroke="#D6C7AB" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <div className="art-caption">
        <span className="caption-star">✦</span>
        <span>A little wonder, wrapped with love</span>
      </div>
    </div>
  )
}

function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const revealElements = document.querySelectorAll('[data-reveal]')

    if (!('IntersectionObserver' in window)) {
      revealElements.forEach((element) => element.classList.add('is-visible'))
      return undefined
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' },
    )

    revealElements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <Navbar
        menuOpen={menuOpen}
        onMenuToggle={() => setMenuOpen((isOpen) => !isOpen)}
        onNavigate={() => setMenuOpen(false)}
      />
      <main>
        <section className="hero-section" id="home">
          <Snowfall />
          <div className="hero-inner page-shell">
            <div className="hero-copy">
              <p className="eyebrow">
                <Icon name="snowflake" /> A little more wonder this Christmas
              </p>
              <h1>
                Make Christmas More Magical with <em>Secret Santa</em>
              </h1>
              <p className="hero-subtitle">
                Bring your favorite people together for a gift exchange full of
                joy, surprises, and unforgettable memories.
              </p>
              <div className="hero-actions">
                <Link className="button button-gold" to="/create-group">
                  Create Your Group <Icon name="arrow" />
                </Link>
                <Link className="button button-outline" to="/join-group">
                  Join a Group
                </Link>
              </div>
              <div className="hero-reassurance">
                <div className="mini-ornaments" aria-hidden="true">
                  <span>✦</span><span>✧</span><span>✦</span>
                </div>
                <p>A sweeter, simpler way to celebrate together</p>
              </div>
            </div>
            <HolidayIllustration />
          </div>
          <div className="hero-bottom-curve" />
        </section>

        <section className="values-section" id="about">
          <div className="page-shell">
            <div className="section-heading" data-reveal>
              <p className="eyebrow eyebrow-green">The season is better together</p>
              <h2>Make room for the <span>good stuff.</span></h2>
              <p className="section-lead">
                A thoughtful gift exchange is about more than what is under the
                tree. It is a reason to bring your favorite people closer.
              </p>
            </div>
            <div className="values-grid">
              {values.map((value, index) => (
                <article className="value-card" data-reveal key={value.title}>
                  <span className={`value-icon value-icon-${index + 1}`}>
                    <Icon name={value.icon} />
                  </span>
                  <h3>{value.title}</h3>
                  <p>{value.description}</p>
                  <span className="value-ornament" aria-hidden="true">✦</span>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="steps-section section-pad" id="how-it-works">
          <div className="page-shell">
            <div className="section-heading" data-reveal>
              <p className="eyebrow eyebrow-green">Three little steps</p>
              <h2>Good things are <span>in the making.</span></h2>
              <p className="section-lead">
                Your next holiday tradition starts with a few simple steps.
              </p>
            </div>
            <div className="steps-grid">
              {steps.map((step) => (
                <article className="step-card" data-reveal key={step.number}>
                  <div className="step-card-top">
                    <span className="step-number">{step.number}</span>
                    <span className="step-icon"><Icon name={step.icon} /></span>
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                  <span className="step-bottom-line" />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="features-section section-pad">
          <div className="page-shell">
            <div className="section-heading" data-reveal>
              <p className="eyebrow eyebrow-green">Thoughtfully imagined</p>
              <h2>All the little details, <span>made merry.</span></h2>
              <p className="section-lead">
                A first look at features planned for Secret Santa, Sorted.
                These tools are not active yet.
              </p>
            </div>
            <div className="features-grid">
              {features.map((feature, index) => (
                <article className="feature-card" data-reveal key={feature.title}>
                  <span className={`feature-icon feature-icon-${index + 1}`}>
                    <Icon name={feature.icon} />
                  </span>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                  <span className="feature-card-sparkle" aria-hidden="true">✧</span>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="preview-section section-pad" aria-labelledby="preview-title">
          <div className="page-shell preview-layout">
            <div className="preview-copy" data-reveal>
              <p className="eyebrow eyebrow-green">A peek at the magic</p>
              <h2 id="preview-title">The best part is the <span>surprise.</span></h2>
              <p>
                One day, a little festive reveal will let you discover who you
                are celebrating. Here is a sample of how that moment could feel.
              </p>
              <span className="preview-disclaimer">
                <Icon name="sparkle" /> This is a sample preview only
              </span>
            </div>
            <div className="assignment-card" data-reveal>
              <div className="assignment-card-top">
                <span className="sample-label"><i /> SAMPLE PREVIEW</span>
                <span className="assignment-seal"><Icon name="sparkle" /></span>
              </div>
              <p className="assignment-overline">Your Secret Santa Assignment</p>
              <div className="assignment-rule"><span>✦</span></div>
              <p className="assignment-prompt">You are gifting to...</p>
              <div className="recipient-avatar" aria-hidden="true">
                <span>J</span>
                <i className="avatar-sparkle">✦</i>
              </div>
              <h3>Jamie Parker</h3>
              <p className="assignment-note">A fictional recipient for this sample card</p>
              <div className="assignment-gift">
                <span className="gift-illustration"><Icon name="gift" /></span>
                <span>Something lovely is on its way</span>
              </div>
            </div>
          </div>
        </section>

        <section className="cta-section" id="coming-soon">
          <div className="cta-snowflake cta-snowflake-left" aria-hidden="true"><Icon name="snowflake" /></div>
          <div className="cta-snowflake cta-snowflake-right" aria-hidden="true"><Icon name="snowflake" /></div>
          <div className="page-shell cta-inner" data-reveal>
            <p className="eyebrow">A little more magic is on its way</p>
            <h2>Ready to Make Someone's Christmas Special?</h2>
            <p>
              Group setup and invitation-code lookup have frontend-only previews.
              Saving groups, sending invitations, membership, login, and registration
              are not connected.
            </p>
            <Link className="button button-gold" to="/create-group">
              Create Your Group <Icon name="arrow" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AssignmentDemoProvider>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/create-group" element={<CreateGroupPage />} />
              <Route path="/join-group" element={<JoinGroupPage />} />
              <Route path="/my-groups" element={<MyGroupsPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/budget-planner" element={<BudgetPlannerPage />} />
              <Route path="/gift-finder" element={<GiftFinderPage />} />
              <Route path="/assignments" element={<AssignmentsOrganizerPage />} />
              <Route path="/assignment" element={<MyAssignmentPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AssignmentDemoProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
