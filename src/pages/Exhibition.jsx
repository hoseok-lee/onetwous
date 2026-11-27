import { useEffect, useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router'
import logo from '../assets/exhibition/logo.png'
import {
  prefersReducedMotion,
  useFreeScrollOnPaper,
  useLogoGlide,
  useParallax,
  useShownOnce,
} from '../scrollStory.js'

function OpeningLines({ hidden = false }) {
  return (
    <div
      className="company-hero-text"
      aria-hidden={hidden || undefined}
      style={hidden ? { visibility: 'hidden' } : undefined}
      data-fade={hidden ? undefined : 'top'}
    >
      <p className="company-lead">
        Imagine a moving gallery, indoors or outdoors, set within the most stunning, interesting and unconventional
        spaces, transformed into extraordinary stages to entertain, inspire and captivate those who experience them.
      </p>
    </div>
  )
}

// The Exhibition page: a gallery out under the night sky. Laid out like The
// Company (the logo with the opening line, the lines one at a time, the logo
// landing in the closing screen), lit by a spotlight that sweeps slowly as the
// page scrolls, and ending on an admission ticket.
function Exhibition() {
  const pageRef = useRef(null)
  const logoRef = useRef(null)
  const mottoRef = useRef(null)
  const closingRef = useRef(null)
  const slotRef = useRef(null)
  const ticketRef = useRef(null)
  const closingShown = useShownOnce(closingRef)
  useParallax(pageRef)
  useLogoGlide({ logoRef, slotRef, lastStopRef: mottoRef, sectionRef: closingRef })
  useFreeScrollOnPaper(ticketRef)

  // Always opens on the first screen.
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // The spotlight swings gently from side to side as the page moves.
  useEffect(() => {
    if (prefersReducedMotion()) return
    const page = pageRef.current
    let frame = 0
    const update = () => {
      frame = 0
      const sweep = Math.sin(window.scrollY / 700) * 14
      page.style.setProperty('--sweep', `${sweep.toFixed(2)}deg`)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
    }
  }, [])

  return (
    <main className="company exhibition aligned-wordmark" ref={pageRef}>
      <div className="company-snap-top" aria-hidden="true" />
      {/* The logo stays put (sticky) while the opening line scrolls away with
          the page, so each is laid out twice, invisibly in the other's layer,
          to keep the two layers lined up exactly. */}
      <section className="company-hero">
        <div className="exhibition-spotlight" aria-hidden="true" />
        <div className="company-hero-inner">
          <img className="company-wordmark" ref={logoRef} src={logo} alt="OneTwoUs Exhibition" />
          <OpeningLines hidden />
        </div>
      </section>
      <section className="company-first">
        <div className="company-hero-inner">
          <img className="company-wordmark" src={logo} alt="" style={{ visibility: 'hidden' }} />
          <OpeningLines />
        </div>
      </section>

      <section className="company-blurb">
        <div className="company-stop">
          <p data-speed="0.1" data-fade>
            A curated program, a festival or perhaps a show. <em>Who knows?</em>
          </p>
        </div>
        <div className="company-stop" ref={mottoRef}>
          <p className="company-motto" data-speed="0.1" data-fade>
            To infinity and beyond.
          </p>
        </div>
      </section>

      <section
        className={closingShown ? 'company-section company-journey shown' : 'company-section company-journey'}
        ref={closingRef}
        data-fade="last"
      >
        <div className="company-welcome">
          {/* The logo lands here as the section comes in (or simply shows
              here, without motion). */}
          <img
            className="company-welcome-logo"
            ref={slotRef}
            src={logo}
            alt="OneTwoUs Exhibition"
            style={prefersReducedMotion() ? undefined : { visibility: 'hidden' }}
          />
        </div>
        <h2 className="exhibition-coming">
          Our first exhibition is coming in <span>2027</span>.
        </h2>
      </section>

      {/* The end: an admission ticket, its stub torn off along the
          perforation, its top edge showing at the foot of the closing screen. */}
      <section className="company-paper exhibition-ticket-section" ref={ticketRef} aria-labelledby="exhibition-hopes">
        <div className="exhibition-ticket">
          <div className="ticket-card">
            <div className="ticket-head">
              <span>Admit one</span>
              <span>OneTwoUs Exhibition</span>
              <span>2027</span>
            </div>
            {/* A small section of its own, after the landing's "Hopes and
                dreams" line. */}
            <h2 id="exhibition-hopes" className="ticket-title">
              Hopes and Dreams
            </h2>
            <div className="ticket-slot" role="img" aria-label="Vlog: Neil speaking (coming soon)">
              <span>Vlog: Neil speaking</span>
            </div>
            <div className="ticket-foot" aria-hidden="true">
              <span className="ticket-code" />
              <span>No. 0012</span>
            </div>
          </div>
        </div>
        <footer className="company-footer">
          <span>OneTwoUs Exhibition</span>
          <span>Toronto, Canada</span>
          <Link to="/contact" viewTransition>
            Contact
          </Link>
        </footer>
      </section>
    </main>
  )
}

export default Exhibition
