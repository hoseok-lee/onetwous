import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import hand from '../assets/company/hand.png'
import wordmark from '../assets/company/wordmark.png'
import background from '../assets/company_background.mp4'
import { Link } from 'react-router'

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// The paper's roughly torn top edge, the same on every visit: x across the
// width (%), y down from the top (px).
const TORN = (() => {
  let seed = 20230
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const points = []
  let x = 0
  let depth = 14
  while (x < 100) {
    depth = Math.min(26, Math.max(5, depth + (random() - 0.5) * 8))
    points.push([x, depth + (random() - 0.5) * 7, random()])
    x += 0.5 + random() * 1.7
  }
  points.push([100, depth, random()])
  return points
})()

// The sheet's outline, or with fibers, the ragged white fringe a tear leaves
// standing just above it.
const tornOutline = (fibers = false) =>
  `polygon(${TORN.map(([x, y, r]) => `${x.toFixed(2)}% ${(fibers ? y - 1.5 - r * 3.5 : y).toFixed(1)}px`).join(', ')}, 100% 100%, 0% 100%)`

// A photo (or a clip) taped to the paper. For now each holds a placeholder,
// labelled with what goes there.
function Photo({ tilt, label = 'Team photo', caption, wide = false, video = false }) {
  return (
    <figure className={['paper-photo', wide && 'wide'].filter(Boolean).join(' ')} style={{ '--tilt': tilt }}>
      <span className="paper-tape" aria-hidden="true" />
      <div className={video ? 'paper-photo-slot video' : 'paper-photo-slot'}>{label}</div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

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

// Each [data-speed] element drifts against the scroll by that fraction of its
// distance from the middle of the screen. Each [data-fade] element is clear
// while it's the one in focus and hidden otherwise, so only one line draws the
// eye at a time. In focus means centred, or for data-fade="top", the page
// scrolled to the top, and for data-fade="last", centred or scrolled past.
function useParallax(ref, enabled) {
  useEffect(() => {
    if (!enabled || prefersReducedMotion()) return
    const items = [...ref.current.querySelectorAll('[data-speed], [data-fade]')]
    let frame = 0
    const update = () => {
      frame = 0
      const middle = window.innerHeight / 2
      for (const el of items) {
        const speed = Number(el.dataset.speed ?? 0)
        const shift = Number(el.dataset.shift ?? 0)
        const rect = el.getBoundingClientRect()
        // Where the element would be without its own shift.
        const offset = rect.top - shift + rect.height / 2 - middle
        if (speed) {
          const next = -offset * speed
          el.dataset.shift = next
          el.style.transform = `translate3d(0, ${next.toFixed(1)}px, 0)`
        }
        if (el.dataset.fade !== undefined) {
          // "last": the end of the page, so once reached (or passed) it stays clear.
          const distance =
            el.dataset.fade === 'top'
              ? window.scrollY
              : el.dataset.fade === 'last'
                ? Math.max(0, offset - Math.max(0, rect.height - window.innerHeight) / 2)
                : Math.abs(offset)
          // Full strength for a short way either side of focus, then gone
          // by about a third of a screen away.
          const t = Math.max(0, distance - 24) / (window.innerHeight * 0.32)
          el.style.opacity = Math.max(0, 1 - t).toFixed(3)
        }
      }
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [ref, enabled])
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
  const [intro, setIntro] = useState(true)
  const pageRef = useRef(null)
  const logoRef = useRef(null)
  const journeyRef = useRef(null)
  const slotRef = useRef(null)
  const mottoRef = useRef(null)
  const paperRef = useRef(null)
  const [journeyShown, setJourneyShown] = useState(false)
  useParallax(pageRef, !intro)

  // The 2027 timeline fades in the first time it comes into view, and stays.
  useEffect(() => {
    if (intro || journeyShown) return
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setJourneyShown(true),
      { threshold: 0.4 },
    )
    observer.observe(journeyRef.current)
    return () => observer.disconnect()
  }, [intro, journeyShown])

  // Once the page scrolls, the wordmark stays behind everything, blurred and
  // dimmed. Coming to the closing section, it sharpens again and settles into
  // the gap left for it between "Welcome to the start of" and "Based in
  // Toronto, Canada.", standing in for the company's name.
  useEffect(() => {
    if (intro || prefersReducedMotion()) return
    const logo = logoRef.current
    const slot = slotRef.current
    const journey = journeyRef.current
    const motto = mottoRef.current
    let frame = 0
    let moved = { x: 0, y: 0, scale: 1 }
    const update = () => {
      frame = 0
      const height = window.innerHeight
      const away = Math.min(1, window.scrollY / (height * 0.6))

      // How far along the way from the motto's stop to the closing section's
      // stop (centred, or for a section taller than the screen, as far as it
      // goes): 0 until the motto leaves the middle, 1 once the section is there.
      const section = journey.getBoundingClientRect()
      const toStop = Math.max(
        0,
        section.top + section.height / 2 - height / 2 - Math.max(0, section.height - height) / 2,
      )
      const line = motto.getBoundingClientRect()
      const fromMotto = Math.max(0, height / 2 - (line.top + line.height / 2))
      const near = toStop === 0 ? 1 : fromMotto / (fromMotto + toStop)
      const arrive = near * near * (3 - 2 * near)

      // Where the logo would be without its own transform, and where it's going.
      const rect = logo.getBoundingClientRect()
      const width = rect.width / moved.scale
      const x = rect.left + rect.width / 2 - moved.x
      const y = rect.top + rect.height / 2 - moved.y
      const target = slot.getBoundingClientRect()
      moved = {
        x: (target.left + target.width / 2 - x) * arrive,
        y: (target.top + target.height / 2 - y) * arrive,
        scale: 1 + (target.width / width - 1) * arrive,
      }
      logo.style.transform =
        `translate3d(${moved.x.toFixed(1)}px, ${moved.y.toFixed(1)}px, 0) scale(${moved.scale.toFixed(4)})`
      logo.style.filter = `blur(${(away * 8 * (1 - arrive)).toFixed(2)}px)`
      const dimmed = 1 - away * 0.75
      logo.style.opacity = (dimmed + (1 - dimmed) * arrive).toFixed(3)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [intro])

  // Snapping stops once the paper has been turned to, so it reads straight
  // through to the bottom; scrolling back above its top brings it back.
  useEffect(() => {
    if (intro) return
    const root = document.documentElement
    const paper = paperRef.current
    const update = () => root.classList.toggle('company-free-scroll', paper.getBoundingClientRect().top < -2)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      window.removeEventListener('scroll', update)
      root.classList.remove('company-free-scroll')
    }
  }, [intro])

  return (
    <>
      <main className="company" ref={pageRef}>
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
          <Link className="company-button" to="/contact" viewTransition>
            Register your interest
          </Link>
        </section>

        {/* The page turns to paper here: a sheet with a torn top, its edge
            showing at the foot of the screen above. It scrolls plainly. */}
        <section className="company-paper" ref={paperRef} aria-labelledby="first-team">
          <div className="paper-shadow" aria-hidden="true">
            <span style={{ clipPath: tornOutline() }} />
          </div>
          <div className="paper-fibers" aria-hidden="true" style={{ clipPath: tornOutline(true) }} />
          <div className="paper-sheet" style={{ clipPath: tornOutline() }}>
            <div className="paper-page">
              <h2 id="first-team" className="paper-title">
                The First Team
              </h2>
              <div className="paper-photos">
                <Photo tilt="-3deg" caption="2023" />
                <Photo tilt="2.5deg" caption="2023" />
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

              <h3 className="paper-name">Full Credit</h3>
              {/* Placeholder until the full credit list is in. */}
              <p className="paper-placeholder">Full credit list to come</p>

              {/* A small section of its own, after the landing's "Hopes and
                  dreams" line. */}
              <section className="paper-motif" aria-labelledby="hopes-and-dreams">
                <h2 id="hopes-and-dreams" className="paper-title">
                  Hopes and Dreams
                </h2>
                <div className="paper-photos">
                  <Photo tilt="-1deg" label="Video: Neil speaking" wide video />
                </div>
              </section>
            </div>
            <footer className="company-footer">
              <span>OneTwoUs, The Company</span>
              <span>Toronto, Canada</span>
              <Link to="/contact" viewTransition>
                Contact
              </Link>
            </footer>
          </div>
        </section>

      </main>
      {intro && <CompanyIntro onDone={() => setIntro(false)} />}
    </>
  )
}

export default Company
