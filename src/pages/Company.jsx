import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import SiteFooter from '../components/SiteFooter.jsx'
import PageFonts from '../components/PageFonts.jsx'
import { ComingSoon, Letter, PaperSheet, Photo, YouTube } from '../components/Paper.jsx'
import firstTeamStage from '../assets/company/first-team/1.jpg'
import firstTeamGroup from '../assets/company/first-team/2.jpg'
import threeOfUs from '../assets/company/studio/three-of-us.mp4'
import threeOfUsStill from '../assets/company/studio/three-of-us.jpg'
import neilAndNate from '../assets/company/studio/neil-nate.jpg'
import roster from '../assets/company/studio/team.jpg'
import behindTheScenes from '../assets/company/studio/behind-the-scenes.mp4'
import behindTheScenesStill from '../assets/company/studio/behind-the-scenes.jpg'
import finalRehearsal from '../assets/company/studio/final-rehearsal.mp4'
import finalRehearsalStill from '../assets/company/studio/final-rehearsal.jpg'
import {
  prefersReducedMotion,
  useFreeScrollOnPaper,
  useLogoGlide,
  useParallax,
  useShownOnce,
} from '../scrollStory.js'
import landingHand from '../assets/company/landing-hand.jpg'
import wordmark from '../assets/company/logo.png'
import { INTROS_EVERY_TIME, WARMING } from '../site.js'

// The Company's own landing, laid over the page on the first visit of a
// session: the giant hand, then, small, "us on three.". Once the words are
// in, a click anywhere fades it away, uncovering the page.
const INTRO_SEEN = 'onetwous:company-intro-seen'

function introSeen() {
  if (WARMING) return true
  try {
    return !INTROS_EVERY_TIME && sessionStorage.getItem(INTRO_SEEN) === '1'
  } catch {
    return false
  }
}

function CompanyIntro({ onDone }) {
  const [step, setStep] = useState('showing')
  // Clicks do nothing until "us on three." has come in.
  const [ready, setReady] = useState(prefersReducedMotion)

  useEffect(() => {
    try {
      sessionStorage.setItem(INTRO_SEEN, '1')
    } catch {
      // Private browsing: it simply shows again next time.
    }
  }, [])

  const advance = useCallback(() => {
    if (!ready || step !== 'showing') return
    if (prefersReducedMotion()) onDone()
    else setStep('leaving')
  }, [ready, step, onDone])

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowRight') {
        event.preventDefault()
        advance()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [advance])

  // The page underneath stays put until the overlay is gone.
  useLayoutEffect(() => {
    const root = document.documentElement
    root.style.overflow = 'hidden'
    window.scrollTo(0, 0)
    return () => {
      root.style.overflow = ''
    }
  }, [])

  return (
    <div
      className={['company-intro', `step-${step}`, ready && 'ready'].filter(Boolean).join(' ')}
      onClick={advance}
      onAnimationEnd={(event) => {
        if (event.animationName === 'company-intro-words') setReady(true)
      }}
      onTransitionEnd={(event) => {
        if (step === 'leaving' && event.target === event.currentTarget) onDone()
      }}
      role="button"
      tabIndex={-1}
      aria-label="OneTwoUs, The Company: us on three. Click or press Enter to continue."
    >
      <div className="company-intro-sheet">
        <img className="company-intro-hand" src={landingHand} alt="" />
        <p className="company-intro-words">us on three.</p>
      </div>
    </div>
  )
}

function OpeningLines({ hidden = false }) {
  return (
    <div
      className="company-hero-text"
      aria-hidden={hidden || undefined}
      style={hidden ? { visibility: 'hidden' } : undefined}
      data-fade={hidden ? undefined : 'top'}
    >
      <p className="company-lead">
        A dedicated dance company building towards a collective of passionate, like-minded dance artists, developing
        movement quality and creating dance-centred work through performance-based projects for stage, film and
        competition.
      </p>
      <p className="company-director">Artistically directed by Neil Lordson,</p>
    </div>
  )
}

const ROSTER = [
  'Addi San Juan',
  'Adam Fang',
  'Bithanya Lemma',
  'Angela Sun',
  'Brianna Espino',
  'Candace Choi',
  'Fangdan Chen',
  'Franco Wu',
  'Jonathan Yau',
  'Kimberly Vuong',
  'Kathy Vuu',
  'Krista Shepard',
  'Ksenia Judeikin',
  'Nathan Parian',
  'Neil Lordson Tangcuangco',
  'Mary-Anne Pauline Rivera',
  'Vincent Cezar',
  'Angela Jewon Son',
]

const CREATIVE_TEAM = [
  ['Candace Choi', 'Choreographer'],
  ['Nathan Parian', 'Project Lead & Choreographer'],
  ['Neil Lordson Tangcuangco', 'Project Lead & Creative Director'],
]

// The full credit, set like the end credits of a film: centred, the roster
// in two columns, each role above its name.
function FullCredit() {
  return (
    <section className="paper-credits" aria-labelledby="full-credit">
      <h2 id="full-credit" className="paper-title">
        Full Credit
      </h2>

      <h3 className="credits-heading">2023 OneTwoUs Team Roster</h3>
      <ul className="credits-roster">
        {ROSTER.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>

      <h3 className="credits-heading">Creative Team</h3>
      <dl className="credits-roles">
        {CREATIVE_TEAM.map(([name, role]) => (
          <div key={name}>
            <dt>{role}</dt>
            <dd>{name}</dd>
          </div>
        ))}
      </dl>

      <dl className="credits-roles">
        <div>
          <dt>Set Build by</dt>
          <dd>Lando Cortez</dd>
        </div>
        <div>
          <dt>Cloak Design by</dt>
          <dd>Elena Safi</dd>
        </div>
        <div>
          <dt>Music by</dt>
          <dd>Banks &amp; Kendrick Lamar</dd>
        </div>
      </dl>

      <p className="credits-note">
        Special thanks to <strong>Artist Play</strong> for providing space
      </p>
      <p className="credits-note">
        Performed at <strong>Legacy Dance Competition 2023</strong>
      </p>
    </section>
  )
}

function Company() {
  const [intro, setIntro] = useState(() => !introSeen())
  const pageRef = useRef(null)
  const logoRef = useRef(null)
  const journeyRef = useRef(null)
  const slotRef = useRef(null)
  const mottoRef = useRef(null)
  const paperRef = useRef(null)
  const journeyShown = useShownOnce(journeyRef, !intro)
  useParallax(pageRef, !intro)
  useLogoGlide({ logoRef, slotRef, lastStopRef: mottoRef, sectionRef: journeyRef }, !intro)
  useFreeScrollOnPaper(paperRef, !intro)

  return (
    <>
      <main className="company aligned-wordmark" ref={pageRef}>
        <PageFonts path="/company" />
        <div className="company-snap-top" aria-hidden="true" />
        {/* The first screen: the wordmark with the opening lines under it.
            The wordmark stays put (sticky) while the lines scroll away with
            the page, so each is laid out twice, invisibly in the other's
            layer, to keep the two layers lined up exactly. */}
        <section className="company-hero">
          <div className="company-hero-inner">
            <img className="company-wordmark" ref={logoRef} src={wordmark} alt="OneTwoUs, The Company" />
            <OpeningLines hidden />
          </div>
        </section>
        <section className="company-first">
          <div className="company-hero-inner">
            <img className="company-wordmark" src={wordmark} alt="" style={{ visibility: 'hidden' }} />
            <OpeningLines />
          </div>
        </section>

        <section className="company-blurb">
          <div className="company-stop">
            <p data-speed="0.08" data-fade>
              Together, we grow, experience, explore and evolve as individuals, as a community and as a team.
            </p>
          </div>
          <div className="company-stop">
            <p data-speed="0.18" data-fade>
              OneTwoUs aims to share the love of dance and inspire audiences through our performances.
            </p>
          </div>
          <div className="company-stop" ref={mottoRef}>
            <p className="company-motto" data-speed="0.1" data-fade>
              To infinity and beyond.
            </p>
          </div>
        </section>

        <section
          className={journeyShown ? 'company-section company-journey shown' : 'company-section company-journey'}
          ref={journeyRef}
          data-fade="last"
        >
          <div className="company-welcome">
            <p>Welcome to the start of</p>
            {/* The wordmark lands here as the section comes in (or simply
                shows here, without motion). */}
            <img
              className="company-welcome-logo"
              ref={slotRef}
              src={wordmark}
              alt="OneTwoUs, The Company"
              style={prefersReducedMotion() ? undefined : { visibility: 'hidden' }}
            />
            <p className="company-place">Based in Toronto, Canada.</p>
          </div>
          <h2>Our journey begins in 2027.</h2>
          <ol className="company-timeline">
            <li>
              <p className="company-label">Friday, December 18, 2026</p>
              <p>Applications open</p>
            </li>
            <li>
              <p className="company-label">Sunday, January 31, 2027</p>
              <p>In-person auditions</p>
              <p className="company-timeline-note">Toronto, Canada</p>
            </li>
            <li>
              <p className="company-label">February 2027</p>
              <p>Year One launch season begins</p>
            </li>
          </ol>
          {/* "Register your interest" (REGISTER_HREF, in site.js) is off
              for now; the application link goes here when it opens. */}
        </section>

        {/* The page turns to paper here: a sheet with a torn top, its edge
            showing at the foot of the screen above. It scrolls plainly. */}
        <PaperSheet
          paperRef={paperRef}
          labelledBy="first-team"
          footer={<SiteFooter name="OneTwoUs, The Company" />}
        >
          <h2 id="first-team" className="paper-title">
            The First Team
          </h2>
          <div className="paper-photos">
            <Photo src={firstTeamStage} tilt="-3deg" label="The first team on stage at Legacy, 2023" />
            <Photo src={firstTeamGroup} tilt="1.5deg" label="The first team together at Legacy, 2023" />
            <Photo src={roster} tilt="-2deg" label="The first team together in the studio, 2023" focus="50% 62%" />
          </div>
          <p>
            In <span className="paper-circled">2023</span>, a group of wonderful individuals and friends, who had
            danced and grown together within Toronto&rsquo;s competitive dance scene, came together to share their
            work on stage at one of Toronto&rsquo;s first open competitive dance competitions since 2019.
          </p>
          <p>
            With limited opportunities for these individuals to perform and share their work, we took upon the
            opportunity to come together, share our stories and express our message through the stage and this
            competition.
          </p>
          <p>
            OneTwoUs was never originally planned to be a collective or a team. However, through the experience
            and alignment of these individuals in 2023, the name OneTwoUs felt right to represent us throughout
            the competition.
          </p>
          <p>
            It was through this process that the passion and dream of one day rebooting OneTwoUs as a company was
            truly ignited, with the hope of continuing to grow together and bringing our work as far as we can go
            as a team.
          </p>
          <p className="paper-thanks">
            Our greatest love and appreciation goes to the first team of OneTwoUs for laying the foundation of what
            is possible and serving as an example of what we can achieve together.
          </p>

          {/* The work itself: behind the scenes, the last rehearsal and the
              finished piece. */}
          <section aria-labelledby="from-the-studio">
            <h2 id="from-the-studio" className="paper-title">
              From the Studio
            </h2>
            <h3 className="paper-name">Behind the Scenes</h3>
            <div className="paper-photos">
              <Photo
                src={behindTheScenes}
                poster={behindTheScenesStill}
                tilt="1deg"
                label="Behind the scenes: the roster in rehearsal and celebrating"
                wide
                video
              />
            </div>
            <h3 className="paper-name">Final Rehearsal</h3>
            <div className="paper-photos">
              <Photo
                src={finalRehearsal}
                poster={finalRehearsalStill}
                tilt="-1deg"
                label="The final rehearsal, in full"
                wide
                video
              />
            </div>
            <h3 className="paper-name">The Choreography</h3>
            <div className="paper-photos">
              <YouTube id="kSC6mNtp__o" tilt="1.5deg" label="The choreography, on YouTube" />
            </div>
          </section>

          <h2 className="paper-title">OneTwoUs&rsquo;s First Creative Team</h2>
          <div className="paper-photos">
            <Photo tilt="-1.5deg" label="Nate, Candace & Neil" wide />
          </div>

          {/* Each of the two thank-yous is a letter of its own. */}
          <Letter tilt="-0.7deg" seed={3} labelledBy="letter-candace">
            <h3 id="letter-candace" className="paper-name">Candace Choi</h3>
            <p>
              An outstanding and sharp mind, with an intelligent eye for choreography and detail. Always five steps
              ahead, seeing opportunity, change and a beautiful way forward. A truly forward-thinking individual.
            </p>
            <p>
              Thank you for bringing your incredible mind, dedication and care to every step of this creative
              process, and for having so much passion for the team. Thank you for creating a symbol that so
              beautifully encapsulates the meaning of OneTwoUs and why it exists, one that will hopefully last for
              decades to come.
            </p>
            <p className="paper-signoff">Thank you, Candace.</p>
          </Letter>

          {/* Nathan's name is written under his polaroid, taped to the top
              of his letter. */}
          <Letter tilt="0.6deg" seed={11} labelledBy="letter-nathan">
            <div className="paper-photos">
              <Photo
                src={neilAndNate}
                tilt="2deg"
                label="Neil and Nathan Parian pulling faces"
                caption={
                  <span id="letter-nathan" className="paper-name-caption">
                    Nathan Parian
                  </span>
                }
                natural
                small
              />
            </div>
            <p>
              None of this would have come to life without you. The other half that brought all the pieces together
              and allowed me to launch, dream and reach for the stars.
            </p>
            <p>
              The leader, the best friend, the support, the voice, the fire. The first person to trust in the
              vision, the reason and the mission, and to help carry out the work and push it forward.
            </p>
            <p>
              Thank you for your strength, your creativity and for directing this first roster. Through this
              experience, an entire encyclopedia came to life, with pages upon pages of discovery and learning about
              what it means to align, connect, trust, love and support a creative partner, and most importantly, a
              friend.
            </p>
            <p>To my forever OneTwoUs, the person who defines what it means to go beyond.</p>
            <p className="paper-signoff">Thank you, Nate.</p>
          </Letter>

          <div className="paper-photos">
            <Photo
              src={threeOfUs}
              poster={threeOfUsStill}
              tilt="1.5deg"
              label="Neil dancing with the team in the studio, May 2023"
              wide
              video
            />
          </div>

          <h2 className="paper-title">Special Thanks</h2>
          <p>
            A special thanks to <mark>Brianna</mark>, for being our number one coach, cheerleader and for keeping
            us grounded when things felt up in the air.
          </p>
          <p>
            To <mark>Jennifer</mark>, for being our safety watch and a second pair of eyes as we navigated the many
            layers of this process.
          </p>
          <p>
            To <mark>Ho Seok</mark>, for believing in this name and vision, and for whispering the loudest words of
            encouragement.
          </p>
          <p>
            To <mark>Kim</mark>, <mark>Pauline</mark>, <mark>Krizz</mark>, and <mark>Vincent</mark> for bringing
            constant reassurance, feedback, and reminders of the importance of the work, and for keeping friendship
            afloat behind the scenes.
          </p>
          <p>
            To <mark>Addi</mark>, the world&rsquo;s greatest Uhaul truck driver, a great support I am forever
            grateful for.
          </p>
          <p>
            To my mentors and directors back in 2023, <mark>Safa</mark>, <mark>Joseph</mark> and{' '}
            <mark>Carlo</mark>, for guiding me and our team, and for offering some of the greatest belief,
            encouragement and unwavering support.
          </p>
          <p>
            To <mark>Zoe V</mark>, for giving that final nudge to bring the OneTwoUs name to the stage, encouraging
            us to leap forward and believe in ourselves without overthinking what might happen.
          </p>
          <p>
            And to every member of this roster, a cherished group of individuals I am fortunate enough to call my
            friends. Thank you endlessly for joining me on this journey.
          </p>

          <FullCredit />

          {/* A small section of its own, after the landing's "Hopes and
              dreams" line. */}
          <section className="paper-motif" aria-labelledby="hopes-and-dreams">
            <h2 id="hopes-and-dreams" className="paper-title">
              Hopes and Dreams
            </h2>
            <div className="paper-photos">
              <Photo
                tilt="-1deg"
                label="Video: Neil speaking"
                wide
                video
                fallback={<ComingSoon>A video from Neil, coming soon.</ComingSoon>}
              />
            </div>
          </section>
        </PaperSheet>

      </main>
      {intro && <CompanyIntro onDone={() => setIntro(false)} />}
    </>
  )
}

export default Company
