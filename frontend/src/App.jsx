import { useState } from 'react'
import Footer from './components/Footer.jsx'
import Navbar from './components/Navbar.jsx'
import './App.css'

const steps = [
  {
    number: '01',
    icon: 'gift',
    title: 'Create a Christmas group',
    description:
      'Start a group for your friends, family, or coworkers and give your exchange a little holiday sparkle.',
  },
  {
    number: '02',
    icon: 'people',
    title: 'Invite your friends',
    description:
      'Bring everyone together in one place. Your whole crew can get ready for the big reveal.',
  },
  {
    number: '03',
    icon: 'sparkle',
    title: 'Discover your Secret Santa',
    description:
      'When the time is right, find out who you are celebrating and make their season brighter.',
  },
]

const features = [
  {
    icon: 'sparkle',
    title: 'All the joy, less of the juggling',
    description:
      'Keep the details of your holiday exchange together, so you can focus on the fun.',
  },
  {
    icon: 'people',
    title: 'Made for your kind of gathering',
    description:
      'Bring family, friends, or teammates together for a celebration that feels like yours.',
  },
  {
    icon: 'heart',
    title: 'A little magic for everyone',
    description:
      'Make gift giving feel thoughtful and joyful, whether your group is big or small.',
  },
]

function Icon({ name, className = '' }) {
  const paths = {
    gift: (
      <>
        <rect x="3" y="9" width="18" height="12" rx="2" />
        <path d="M12 9v12M3 13h18M12 9H7.5a2.5 2.5 0 1 1 2.5-2.5V9Zm0 0h4.5a2.5 2.5 0 1 0-2.5-2.5V9Z" />
      </>
    ),
    people: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="10" cy="7" r="4" />
        <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    sparkle: (
      <>
        <path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" />
        <path d="m19 14 1.1 2.9L23 18l-2.9 1.1L19 22l-1.1-2.9L15 18l2.9-1.1L19 14ZM5 2l.8 2.2L8 5l-2.2.8L5 8l-.8-2.2L2 5l2.2-.8L5 2Z" />
      </>
    ),
    heart: (
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
    ),
    arrow: <path d="M5 12h14m-7-7 7 7-7 7" />,
    snowflake: (
      <>
        <path d="M12 2v20M4.93 6l14.14 12M4.93 18 19.07 6" />
        <path d="m8 4 4 2 4-2M8 20l4-2 4 2M3 10l4 2-1 4M21 10l-4 2 1 4" />
      </>
    ),
  }

  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}

function ChristmasIllustration() {
  return (
    <div className="holiday-art" aria-hidden="true">
      <div className="art-snow art-snow-one" />
      <div className="art-snow art-snow-two" />
      <div className="art-snow art-snow-three" />
      <div className="art-orbit" />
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
        <path d="M180 321h63v57h-63z" fill="#B93735" />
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
        <path d="M354 190c9-13 9-27 0-40-9 13-9 27 0 40Z" fill="#B93735" />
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
      <div className="art-note">
        <span className="art-note-star">✦</span>
        <span>Make it a little more magical</span>
      </div>
    </div>
  )
}

function App() {
  const [activeNav, setActiveNav] = useState(false)

  return (
    <>
      <Navbar
        menuOpen={activeNav}
        onMenuToggle={() => setActiveNav((isOpen) => !isOpen)}
        onNavigate={() => setActiveNav(false)}
      />
      <main>
        <section className="hero-section" id="home">
          <div className="hero-inner page-shell">
            <div className="hero-copy">
              <p className="eyebrow"><Icon name="snowflake" /> A little more wonder this Christmas</p>
              <h1>Make Christmas More Magical with <em>Secret Santa</em></h1>
              <p className="hero-subtitle">
                Bring your favorite people together for a gift exchange full of
                joy, good surprises, and memories worth keeping.
              </p>
              <div className="hero-actions">
                <a className="button button-gold" href="#how-it-works">
                  Create Your Group <Icon name="arrow" />
                </a>
                <a className="button button-outline" href="#how-it-works">
                  Join a Group
                </a>
              </div>
              <div className="hero-reassurance">
                <div className="mini-ornaments" aria-hidden="true">
                  <span>✦</span><span>✧</span><span>✦</span>
                </div>
                <p>A sweeter, simpler way to celebrate together</p>
              </div>
            </div>
            <ChristmasIllustration />
          </div>
          <div className="hero-bottom-curve" />
        </section>

        <section className="intro-section section-pad" id="about">
          <div className="page-shell intro-inner">
            <p className="eyebrow eyebrow-green">The season is better together</p>
            <h2>Make room for the <span>good stuff.</span></h2>
            <p className="section-lead">
              Secret Santa, Sorted is a welcoming place to bring your holiday
              exchange together. Gather your people, share the excitement, and
              make a little room for Christmas magic.
            </p>
            <div className="intro-decoration" aria-hidden="true"><span>✦</span><i /><span>✦</span></div>
          </div>
        </section>

        <section className="steps-section section-pad" id="how-it-works">
          <div className="page-shell">
            <div className="section-heading">
              <p className="eyebrow eyebrow-green">Three little steps</p>
              <h2>Good things are <span>in the making.</span></h2>
              <p className="section-lead">
                A lovely holiday exchange starts with the people you love.
              </p>
            </div>
            <div className="steps-grid">
              {steps.map((step) => (
                <article className="step-card" key={step.number}>
                  <div className="step-card-top">
                    <span className="step-number">{step.number}</span>
                    <span className="step-icon"><Icon name={step.icon} /></span>
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="features-section section-pad">
          <div className="page-shell features-layout">
            <div className="features-intro">
              <p className="eyebrow eyebrow-green">A more joyful tradition</p>
              <h2>Thoughtful gifting, <span>made simple.</span></h2>
              <p>
                The best part of the holidays is sharing them. We are setting
                the scene for a stress-free way to celebrate your favorite
                people.
              </p>
              <a className="text-link" href="#coming-soon">
                A little more about us <Icon name="arrow" />
              </a>
            </div>
            <div className="features-grid">
              {features.map((feature) => (
                <article className="feature-card" key={feature.title}>
                  <span className="feature-icon"><Icon name={feature.icon} /></span>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="coming-soon-section" id="coming-soon">
          <div className="page-shell coming-soon-card">
            <div className="coming-soon-sparkles" aria-hidden="true">✦ &nbsp; ✧ &nbsp; ✦</div>
            <p className="eyebrow">The magic is on its way</p>
            <h2>Ready to make spirits bright?</h2>
            <p>
              We are putting the finishing touches on the exchange experience.
              Group creation, joining, login, and registration are not
              available yet. For now, explore how it all comes together.
            </p>
            <a className="button button-gold" href="#how-it-works">
              See How It Works <Icon name="arrow" />
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}

export default App
