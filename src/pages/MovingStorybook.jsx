import { useCallback, useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router'
import { PaperSheet, Photo } from '../components/Paper.jsx'
import logo from '../assets/storybook/logo.png'
import logoTitle from '../assets/storybook/logo-title.png'
import logoSketch from '../assets/storybook/logo-sketch.png'
import chapterOne from '../assets/storybook/chapter-1.jpg'
import { prefersReducedMotion, useFreeScrollOnPaper, useLogoGlide, useParallax, useShownOnce } from '../scrollStory.js'

// Laid out like The Company: the logo fills the width of the first screen
// and stays behind, blurred, while the lines scroll past one at a time; it settles
// back into the closing section, with a torn sheet of paper below. On the
// way there the pencil sketch melts away and the Chapter 1 artwork comes in
// around the lettering, travelling with it, the logo's lettering handing over
// to the artwork's own. All of it follows the scroll.
function MovingStorybook() {
  const pageRef = useRef(null)
  const logoRef = useRef(null)
  const lastStopRef = useRef(null)
  const closingRef = useRef(null)
  const slotRef = useRef(null)
  const paperRef = useRef(null)
  const sketchRef = useRef(null)
  const titleRef = useRef(null)
  const coverRef = useRef(null)
  const closingShown = useShownOnce(closingRef)
  const onProgress = useCallback((arrive) => {
    // 0 to 1, eased, as arrive goes from a to b.
    const ease = (a, b) => {
      const t = Math.min(1, Math.max(0, (arrive - a) / (b - a)))
      return t * t * (3 - 2 * t)
    }
    sketchRef.current.style.opacity = (1 - ease(0.15, 0.8)).toFixed(3)
    coverRef.current.style.opacity = ease(0.35, 0.85).toFixed(3)
    // The two letterings (laid out alike) lie exactly on each other, so the
    // logo's simply gives way to the artwork's.
    titleRef.current.style.opacity = (1 - ease(0.75, 1)).toFixed(3)
  }, [])
  useParallax(pageRef)
  useLogoGlide({ logoRef, slotRef, lastStopRef, sectionRef: closingRef, onProgress })
  useFreeScrollOnPaper(paperRef)

  // Always opens on the first screen.
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <main className="company storybook" ref={pageRef}>
      <div className="company-snap-top" aria-hidden="true" />
      {/* The first screen is the logo alone, edge to edge. It stays put
          (sticky) behind the page; the copy underneath holds the first
          screen's place in the scroll. */}
      <section className="company-hero">
        <div className="company-hero-inner">
          {/* The logo in two layers, so the sketch can go and the lettering
              stay. */}
          <div className="company-wordmark storybook-logo" ref={logoRef}>
            <img ref={sketchRef} src={logoSketch} alt="" />
            {/* The Chapter 1 artwork travels with the logo, lined up on its
                lettering, coming in around it on the way down. */}
            <div className="storybook-cover" ref={coverRef}>
              <span className="paper-tape" aria-hidden="true" />
              <img src={chapterOne} alt="" />
            </div>
            <img ref={titleRef} src={logoTitle} alt="The Moving Storybook" />
          </div>
        </div>
      </section>
      <section className="company-first">
        <div className="company-hero-inner">
          <img className="company-wordmark" src={logo} alt="" style={{ visibility: 'hidden' }} />
        </div>
      </section>

      <section className="company-blurb">
        <div className="company-stop">
          <p data-speed="0.08" data-fade>
            A creative movement and performance program, alongside a series of creative workshops.
          </p>
        </div>
        <div className="company-stop">
          <p data-speed="0.08" data-fade>
            Bringing creative experiences to life while continuing to train, advance movement quality and explore
            storytelling through dance.
          </p>
        </div>
        <div className="company-stop">
          <p className="storybook-long" data-speed="0.14" data-fade>
            Through a holistic approach to dance training, we aim to deepen self-expression, explore in-depth
            creative processes, and introduce methods, tools and applications that develop dance performance
            artistry, culminating in a curated dance show.
          </p>
        </div>
        <div className="company-stop" ref={lastStopRef}>
          <p data-speed="0.1" data-fade>
            Along the way, expect plenty of silly jokes, guest creatives and new experiences to bring colour to the
            artistic training journey.
          </p>
        </div>
      </section>

      <section
        className={closingShown ? 'company-section company-journey shown' : 'company-section company-journey'}
        ref={closingRef}
        data-fade="last"
      >
        <div className="company-welcome">
          {/* The Chapter 1 artwork (from 9.png), coming in as the logo's
              lettering lands on its own. The slot is where the whole logo
              sits for that, lined up on the lettering, so it reaches well
              outside the artwork. */}
          {/* Where the artwork ends up. It's the logo, carrying the artwork,
              that's seen here; this stays hidden but for reduced motion,
              when nothing moves and it simply shows. */}
          <div
            className="storybook-cover storybook-cover-place"
            style={prefersReducedMotion() ? undefined : { visibility: 'hidden' }}
          >
            <span className="paper-tape" aria-hidden="true" />
            <img src={chapterOne} alt="The Moving Storybook, Chapter 1" />
            <img className="storybook-cover-slot" ref={slotRef} src={logo} alt="" aria-hidden="true" />
          </div>
        </div>
        <h2>Chapter 1 coming Spring 2027.</h2>
        <p className="storybook-credit">
          Directed and curated by
          <span>
            <b>Neil Lordson</b> and <b>Nathan Parian</b>
          </span>
        </p>
      </section>

      <PaperSheet
        paperRef={paperRef}
        labelledBy="storybook-hopes"
        edge="spiral"
        footer={
          <footer className="company-footer">
            <span>The Moving Storybook</span>
            <span>Toronto, Canada</span>
            <Link to="/contact" viewTransition>
              Contact
            </Link>
          </footer>
        }
      >
        {/* A small section of its own, after the landing's "Hopes and
            dreams" line. */}
        <section className="paper-motif" aria-labelledby="storybook-hopes">
          <h2 id="storybook-hopes" className="paper-title">
            Hopes and Dreams
          </h2>
          <div className="paper-photos">
            <Photo tilt="-1deg" label="Vlog: Neil speaking" wide video />
          </div>
        </section>
      </PaperSheet>
    </main>
  )
}

export default MovingStorybook
