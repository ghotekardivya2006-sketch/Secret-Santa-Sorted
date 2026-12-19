import { useState } from 'react'
import { Link } from 'react-router-dom'
import Footer from '../components/Footer.jsx'
import Icon from '../components/Icon.jsx'
import Navbar from '../components/Navbar.jsx'
import './InfoPages.css'

const platformFeatures = [
  {
    icon: 'people',
    title: 'Secret Santa group creation',
    description: 'Create a festive exchange with a group name, gift budget, exchange date, and invitation code.',
  },
  {
    icon: 'clipboard',
    title: 'Join with an invitation code',
    description: 'Friends and family can enter a shared code to join the correct group.',
  },
  {
    icon: 'shuffle',
    title: 'Automatic assignments',
    description: 'Generate fair one-to-one assignments without self-gifts or duplicate recipients.',
  },
  {
    icon: 'lock',
    title: 'Private recipient information',
    description: 'Each participant sees only their own assigned recipient—not the complete mapping.',
  },
  {
    icon: 'wishlist',
    title: 'Thoughtful wishlists',
    description: 'Share gift ideas so every Secret Santa has a helpful place to start.',
  },
  {
    icon: 'budget',
    title: 'Comfortable budgets',
    description: 'Set a gift range that keeps the celebration joyful and affordable.',
  },
  {
    icon: 'leaf',
    title: 'Gift finder',
    description: 'Explore affordable, handmade, and eco-friendly ideas using budget and category filters.',
  },
  {
    icon: 'gift',
    title: 'Group management',
    description: 'View group details, filter your circles, edit organizer settings, and leave where permitted.',
  },
]

const whyChooseItems = [
  {
    icon: 'shield',
    title: 'Built around privacy',
    description: 'A participant sees only their own recipient—not the complete assignment list.',
  },
  {
    icon: 'people',
    title: 'Designed for real groups',
    description: 'Families, friends, classrooms, and workplaces can organize one clear exchange.',
  },
  {
    icon: 'budget',
    title: 'Friendly to every budget',
    description: 'Clear gift ranges and budget tools help everyone take part comfortably.',
  },
  {
    icon: 'heart',
    title: 'Focused on thoughtfulness',
    description: 'Wishlists and gift recommendations make it easier to choose something meaningful.',
  },
]

function AboutPage() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="info-page about-page">
      <Navbar
        menuOpen={menuOpen}
        onMenuToggle={() => setMenuOpen((open) => !open)}
        onNavigate={() => setMenuOpen(false)}
      />

      <main>
        <section className="info-hero about-hero">
          <div className="info-hero-snow" aria-hidden="true">❄</div>
          <div className="page-shell info-hero-inner">
            <div className="info-hero-copy">
              <p className="info-eyebrow"><Icon name="snowflake" /> ABOUT SECRET SANTA, SORTED</p>
              <h1>Christmas planning,<br /><em>made wonderfully simple.</em></h1>
              <p>
                Secret Santa, Sorted brings people, gift ideas, budgets, and
                private assignments into one cheerful celebration space.
              </p>
              <Link className="info-primary-button" to="/how-it-works">
                See How It Works <Icon name="arrow" />
              </Link>
            </div>
            <div className="about-hero-art" aria-hidden="true">
              <span className="about-art-halo" />
              <span className="about-art-star about-star-one">✦</span>
              <span className="about-art-star about-star-two">✧</span>
              <span className="about-art-tree"><i /><i /><i /><b /></span>
              <span className="about-art-gift"><i /><b /></span>
              <span className="about-art-ground" />
            </div>
          </div>
        </section>

        <section className="info-section" aria-labelledby="about-story-title">
          <div className="page-shell info-story-grid">
            <div className="info-section-heading">
              <p className="info-kicker">INTRODUCTION</p>
              <h2 id="about-story-title">What is <span>Secret Santa, Sorted?</span></h2>
              <p>
                Secret Santa, Sorted is a Christmas gift exchange platform that
                brings group setup, invitations, wishlists, budgets, assignments,
                and gift ideas into one simple experience.
              </p>
            </div>
            <div className="info-story-copy">
              <p>
                It is designed for people who want to celebrate together without
                spending hours coordinating details in separate chats, documents,
                and spreadsheets.
              </p>
              <p>
                The platform keeps the experience organized while preserving the
                excitement of a surprise. Every participant can prepare in advance,
                but only their own assigned recipient is revealed to them.
              </p>
            </div>
          </div>
        </section>

        <section className="info-section info-section-cream" aria-labelledby="about-story-detail-title">
          <div className="page-shell info-story-grid">
            <div className="info-section-heading">
              <p className="info-kicker">OUR STORY</p>
              <h2 id="about-story-detail-title">A simpler tradition for <span>busy people.</span></h2>
            </div>
            <div className="info-story-copy">
              <p>
                Secret Santa, Sorted started with a familiar problem: Christmas
                planning becomes difficult when invitations, budgets, wishlists,
                and assignments are scattered across many conversations.
              </p>
              <p>
                We created a focused platform that makes the full exchange easier
                to understand for first-time organizers and guests alike. The goal
                is not to replace the warmth of the tradition—it is to protect that
                warmth by removing avoidable confusion.
              </p>
            </div>
          </div>
        </section>

        <section className="info-section" aria-labelledby="about-problem-title">
          <div className="page-shell problem-grid">
            <div className="info-section-heading">
              <p className="info-kicker">THE PROBLEM WE SOLVE</p>
              <h2 id="about-problem-title">Holiday coordination can become <span>a second job.</span></h2>
            </div>
            <div className="problem-card-grid">
              {[
                ['Scattered messages', 'People lose invitations, dates, and budget details across chats.'],
                ['Unclear spending', 'Guests may not know whether a gift is affordable or expected.'],
                ['Forgotten wishes', 'A Secret Santa has no clear idea what their recipient would enjoy.'],
                ['Confusing draws', 'Manual assignments can accidentally create duplicates or self-gifts.'],
              ].map(([title, description]) => (
                <article className="problem-card" key={title}>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="info-section info-section-cream" aria-labelledby="about-feature-title">
          <div className="page-shell">
            <div className="info-section-heading info-section-heading-centered">
              <p className="info-kicker">EVERYTHING YOU NEED</p>
              <h2 id="about-feature-title">One festive platform,<br /><span>many thoughtful details.</span></h2>
              <p>Designed to make planning easier while keeping the surprise magical.</p>
            </div>
            <div className="about-feature-grid">
              {platformFeatures.map((feature) => (
                <article className="about-feature-card" key={feature.title}>
                  <span className="about-feature-icon"><Icon name={feature.icon} /></span>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="info-section" aria-labelledby="about-mission-title">
          <div className="page-shell mission-card">
            <span className="mission-icon"><Icon name="sparkle" /></span>
            <div>
              <p className="info-kicker">OUR MISSION</p>
              <h2 id="about-mission-title">Make every celebration feel more personal.</h2>
              <p>
                Our mission is to make gift exchanges easier, more affordable,
                and more enjoyable. We remove the stress from coordination so
                people can spend more time creating memories and choosing thoughtful
                gifts.
              </p>
            </div>
            <Link className="info-secondary-button" to="/register">
              Create Your Account <Icon name="arrow" />
            </Link>
          </div>
        </section>

        <section className="info-section info-section-cream" aria-labelledby="about-vision-title">
          <div className="page-shell mission-card">
            <span className="mission-icon"><Icon name="people" /></span>
            <div>
              <p className="info-kicker">OUR VISION</p>
              <h2 id="about-vision-title">A celebration that welcomes everyone.</h2>
              <p>
                We envision inclusive Christmas celebrations where every participant
                understands the plan, feels comfortable with the budget, and can
                join without confusion—whether they are organizing a family exchange,
                a group of friends, or a workplace tradition.
              </p>
            </div>
          </div>
        </section>

        <section className="info-section" aria-labelledby="why-choose-title">
          <div className="page-shell">
            <div className="info-section-heading info-section-heading-centered">
              <p className="info-kicker">WHY CHOOSE SECRET SANTA, SORTED?</p>
              <h2 id="why-choose-title">More clarity.<br /><span>More joy.</span></h2>
            </div>
            <div className="why-choose-grid">
              {whyChooseItems.map((item) => (
                <article className="why-choose-card" key={item.title}>
                  <span><Icon name={item.icon} /></span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="info-section info-section-cream" aria-labelledby="about-conclusion-title">
          <div className="page-shell conclusion-card">
            <p className="info-kicker">OUR GOAL</p>
            <h2 id="about-conclusion-title">Ready to make Christmas feel simpler?</h2>
            <p>
              Create your account, organize your group, and turn a complicated
              exchange into a thoughtful celebration everyone can enjoy.
            </p>
            <Link className="info-primary-button" to="/register">
              Get Started <Icon name="arrow" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default AboutPage
