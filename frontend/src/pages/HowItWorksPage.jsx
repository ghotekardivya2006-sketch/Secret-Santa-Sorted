import { useState } from 'react'
import { Link } from 'react-router-dom'
import Footer from '../components/Footer.jsx'
import Icon from '../components/Icon.jsx'
import Navbar from '../components/Navbar.jsx'
import './InfoPages.css'

const steps = [
  {
    number: '01',
    icon: 'user',
    title: 'Create Your Account',
    description: 'Register with your name, email, and a secure password. Cognito sends a verification code to your email.',
    action: 'Create Account',
    to: '/register',
  },
  {
    number: '02',
    icon: 'lock',
    title: 'Log In',
    description: 'Use your verified email and password to start a secure session. You will return to the page you originally requested.',
    action: 'Log In',
    to: '/login',
  },
  {
    number: '03',
    icon: 'people',
    title: 'Create or Join a Group',
    description: 'Create a new exchange with a name, budget, and date, or join an existing group with its invitation code.',
    action: 'Create or Join',
    to: '/create-group',
  },
  {
    number: '04',
    icon: 'clipboard',
    title: 'Invite Your Friends',
    description: 'The organizer copies the generated invitation code and sends it to friends or family so they can join.',
    action: 'Create a Group',
    to: '/create-group',
  },
  {
    number: '05',
    icon: 'wishlist',
    title: 'Create Your Wishlist',
    description: 'Add gift names, descriptions, categories, prices, images, and product links. Edit or delete ideas whenever you need.',
    action: 'Open Wishlist',
    to: '/wishlist',
  },
  {
    number: '06',
    icon: 'budget',
    title: 'Set Your Gift Budget',
    description: 'Enter your total Christmas budget and track planned and actual expenses with a clear remaining balance.',
    action: 'Open Budget Planner',
    to: '/budget',
  },
  {
    number: '07',
    icon: 'shuffle',
    title: 'Generate Secret Santa Assignments',
    description: 'The organizer starts the fair draw. The system prevents self-gifts, duplicate recipients, and restricted pairs.',
    action: 'Manage Assignments',
    to: '/assignments',
  },
  {
    number: '08',
    icon: 'lock',
    title: 'Discover Your Secret Recipient',
    description: 'Each participant sees only their own assigned recipient. The complete assignment list is never shown to ordinary users.',
    action: 'View My Assignment',
    to: '/assignment',
  },
  {
    number: '09',
    icon: 'leaf',
    title: 'Find the Perfect Gift',
    description: 'Use the Gift Finder to filter ideas by budget, category, interests, handmade preference, or eco-friendly choices.',
    action: 'Open Gift Finder',
    to: '/gift-finder',
  },
  {
    number: '10',
    icon: 'gift',
    title: 'Exchange Gifts and Celebrate',
    description: 'Choose a thoughtful gift, prepare it with care, and enjoy the Christmas exchange together.',
    action: 'Return to Dashboard',
    to: '/dashboard',
  },
]

const faqs = [
  {
    question: 'Do I need an account to use Secret Santa, Sorted?',
    answer: 'Yes. Registration and login protect group and assignment information. Wishlist remains a public browser-local feature.',
  },
  {
    question: 'Can I join a group without creating one?',
    answer: 'Yes. Ask your organizer for the invitation code, open Join Group, and enter the code.',
  },
  {
    question: 'Can I see everyone’s Secret Santa assignment?',
    answer: 'No. Ordinary participants can view only their own assigned recipient. The complete mapping is not shown.',
  },
  {
    question: 'Does the website save my wishlist permanently?',
    answer: 'Wishlist uses browser localStorage for temporary demo storage. It remains after refresh on the same browser but is not account-synced.',
  },
  {
    question: 'Can I use the Budget Planner without AWS?',
    answer: 'Yes. Budget Planner uses local browser storage and its calculations work without a deployed backend.',
  },
]

function HowItWorksPage() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="info-page how-page">
      <Navbar
        menuOpen={menuOpen}
        onMenuToggle={() => setMenuOpen((open) => !open)}
        onNavigate={() => setMenuOpen(false)}
      />

      <main>
        <section className="info-hero how-hero">
          <div className="info-hero-snow" aria-hidden="true">✦</div>
          <div className="page-shell info-hero-inner">
            <div className="info-hero-copy">
              <p className="info-eyebrow"><Icon name="sparkle" /> HOW IT WORKS</p>
              <h1>From group chat<br /><em>to a magical surprise.</em></h1>
              <p>
                Follow ten beginner-friendly steps to organize your Secret Santa
                exchange from the first account to the final gift.
              </p>
              <Link className="info-primary-button" to="/register">
                Get Started <Icon name="arrow" />
              </Link>
            </div>
            <div className="how-hero-art" aria-hidden="true">
              <span className="how-art-halo" />
              <span className="how-art-star how-star-one">✦</span>
              <span className="how-art-star how-star-two">✧</span>
              <span className="how-art-tree"><i /><i /><i /><b /></span>
              <span className="how-art-gift"><i /><b /></span>
              <span className="how-art-ground" />
            </div>
          </div>
        </section>

        <section className="info-section how-steps-section" aria-labelledby="how-steps-title">
          <div className="page-shell">
            <div className="info-section-heading info-section-heading-centered">
              <p className="info-kicker">YOUR FESTIVE JOURNEY</p>
              <h2 id="how-steps-title">Ten steps.<br /><span>One wonderful exchange.</span></h2>
              <p>No complicated setup—just a clear path from planning to gifting.</p>
            </div>

            <div className="how-step-list">
              {steps.map((step, index) => (
                <article className="how-step-card" key={step.number}>
                  <span className="how-step-number">{step.number}</span>
                  <span className="how-step-icon"><Icon name={step.icon} /></span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                    {step.to && (
                      <Link className="how-step-action" to={step.to}>
                        {step.action} <Icon name="arrow" />
                      </Link>
                    )}
                  </div>
                  {index < steps.length - 1 && (
                    <span className="how-step-line" aria-hidden="true" />
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="info-section" aria-labelledby="how-faq-title">
          <div className="page-shell">
            <div className="info-section-heading info-section-heading-centered">
              <p className="info-kicker">COMMON QUESTIONS</p>
              <h2 id="how-faq-title">A few helpful <span>answers.</span></h2>
              <p>Everything you need to know before your first exchange.</p>
            </div>
            <div className="faq-list">
              {faqs.map((faq) => (
                <article className="faq-card" key={faq.question}>
                  <h3>{faq.question}</h3>
                  <p>{faq.answer}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="info-section info-section-cream" aria-labelledby="how-ready-title">
          <div className="page-shell how-ready-card">
            <span className="how-ready-icon"><Icon name="gift" /></span>
            <div>
              <p className="info-kicker">READY WHEN YOU ARE</p>
              <h2 id="how-ready-title">Your next holiday tradition starts here.</h2>
              <p>Create an account, invite your favorite people, and let the festive planning begin.</p>
            </div>
            <div className="how-ready-actions">
              <Link className="info-primary-button" to="/register">
                Start Your Secret Santa <Icon name="arrow" />
              </Link>
              <Link className="info-secondary-button" to="/login">
                Log In
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default HowItWorksPage
