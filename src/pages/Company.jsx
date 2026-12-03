import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import SiteFooter from '../components/SiteFooter.jsx'
import PageFonts from '../components/PageFonts.jsx'
import { ComingSoon, PaperSheet, Photo } from '../components/Paper.jsx'
import firstTeamStage from '../assets/company/first-team/1.jpg'
import firstTeamGroup from '../assets/company/first-team/2.jpg'
import firstTeamDance from '../assets/company/first-team/3.jpg'
import {
  prefersReducedMotion,
  useFreeScrollOnPaper,
  useLogoGlide,
  useParallax,
  useShownOnce,
} from '../scrollStory.js'
import hand from '../assets/company/hand.png'
import wordmark from '../assets/company/logo.png'
import background from '../assets/company_background.mp4'
import { REGISTER_HREF } from '../site.js'

// The click-through intro (hand, then the line over the clips) before the
// page. Off for now, while the sections are being compared; true brings it back.
const SHOW_INTRO = false

// The Company's own landing, one click per step, laid over the page:
//   hand    the hand logo, which is what to click
//   line    "Imagine how far we can go together, us on three.", over a dimmed
//           loop of performance clips
//   leaving the overlay fades away, uncovering the page
// Where the hand's dots are, as a coarse grid over the image, so only the
// hand itself (not the clear square around it) answers the pointer. Each
// cell is ink if the image has enough dots there to show, and the ink
// is spread one cell further to fill the gaps between dots.
const INK_GRID = 48
function useInkMask(src) {
  const mask = useRef(null)
  useEffect(() => {
    const image = new Image()
    image.src = src
    image.onload = () => {
      const n = INK_GRID
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = n
      const context = canvas.getContext('2d', { willReadFrequently: true })
      context.drawImage(image, 0, 0, n, n)
      const { data } = context.getImageData(0, 0, n, n)
      const dark = new Uint8Array(n * n)
      for (let i = 0; i < n * n; i++) dark[i] = data[i * 4 + 3] > 20 ? 1 : 0
      const ink = new Uint8Array(n * n)
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          for (let dy = -1; dy <= 1 && !ink[y * n + x]; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              const yy = y + dy
              const xx = x + dx
              if (yy >= 0 && yy < n && xx >= 0 && xx < n && dark[yy * n + xx]) {
                ink[y * n + x] = 1
                break
              }
            }
          }
        }
      }
      mask.current = ink
    }
  }, [src])

  // Whether a pointer event is over the ink of the element showing the image.
  return useCallback((event) => {
    const ink = mask.current
    if (!ink) return true
    const rect = event.currentTarget.getBoundingClientRect()
    const x = Math.floor(((event.clientX - rect.left) / rect.width) * INK_GRID)
    const y = Math.floor(((event.clientY - rect.top) / rect.height) * INK_GRID)
    return x >= 0 && x < INK_GRID && y >= 0 && y < INK_GRID && ink[y * INK_GRID + x] === 1
  }, [])
}

function CompanyIntro({ onDone }) {
  const [step, setStep] = useState('hand')
  const [overHand, setOverHand] = useState(false)
  const videoRef = useRef(null)
  const isOverInk = useInkMask(hand)

  // The clips start from the top as they fade in with the line.
  useEffect(() => {
    if (step !== 'line') return
    const video = videoRef.current
    video.currentTime = 0
    video.play().catch(() => {})
  }, [step])

  const advance = useCallback(() => {
    if (step === 'hand') setStep('line')
    else if (step === 'line') {
      if (prefersReducedMotion()) onDone()
      else setStep('leaving')
    }
  }, [step, onDone])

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
      className={`company-intro step-${step}`}
      // Past the hand, a click anywhere goes on.
      onClick={step === 'hand' ? undefined : advance}
      onTransitionEnd={(event) => {
        if (step === 'leaving' && event.target === event.currentTarget) onDone()
      }}
    >
      <video
        className="company-intro-video"
        ref={videoRef}
        src={background}
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
      />
      <button
        type="button"
        className={overHand ? 'company-intro-hand over' : 'company-intro-hand'}
        onPointerMove={(event) => setOverHand(isOverInk(event))}
        onPointerLeave={() => setOverHand(false)}
        // Only the hand itself counts (detail 0: from the keyboard).
        onClick={(event) => (event.detail === 0 || isOverInk(event)) && advance()}
        // Past the hand it's gone, and a click anywhere goes on.
        tabIndex={step === 'hand' ? 0 : -1}
        aria-hidden={step === 'hand' ? undefined : true}
        aria-label="Enter OneTwoUs, The Company"
      >
        <img src={hand} alt="" />
      </button>
      <p className="company-intro-line">Imagine how far we can go together, us on three.</p>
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

function Company() {
  const [intro, setIntro] = useState(SHOW_INTRO)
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
              <p className="company-label">December 2026</p>
              <p>Applications open</p>
            </li>
            <li>
              <p className="company-label">Sunday, January 24, 2027</p>
              <p>In-person auditions</p>
              <p className="company-timeline-note">Toronto, Canada</p>
            </li>
            <li>
              <p className="company-label">February 2027</p>
              <p>Year One launch season begins</p>
            </li>
          </ol>
          <a className="company-button" href={REGISTER_HREF}>
            Register your interest
          </a>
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
            <Photo src={firstTeamDance} tilt="-2deg" label="The first team dancing in front of the OneTwoUs title, 2023" />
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

          <h2 className="paper-title">OneTwoUs&rsquo;s First Creative Team</h2>
          <div className="paper-photos">
            <Photo tilt="-1.5deg" label="Nate, Candace & Neil" wide />
          </div>

          <h3 className="paper-name">Candace Choi</h3>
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

          <h3 className="paper-name">Nathan Parian</h3>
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

          <div className="paper-photos">
            <Photo tilt="1.5deg" label="Clip: the three of us dancing" wide video />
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
            To <mark>Kim</mark> and <mark>Pauline</mark>, for bringing constant reassurance and reminders of the
            importance of the work, and for keeping friendship afloat.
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

          {/* The full credit list goes here, under its own heading
              (<h3 className="paper-name">Full Credit</h3>), once it's in. */}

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
