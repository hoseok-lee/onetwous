import { useCallback, useRef } from 'react'
import SiteFooter from '../components/SiteFooter.jsx'
import PageFonts from '../components/PageFonts.jsx'
import { ComingSoon, PaperSheet, Photo } from '../components/Paper.jsx'
import hero from '../assets/storybook/hero.jpg'
import title from '../assets/storybook/title.png'
import { prefersReducedMotion, useFreeScrollOnPaper, useLogoGlide, useParallax, useShownOnce } from '../scrollStory.js'

// Laid out like The Company: the artwork (the dancers rising out of the
// book) fills the first screen and stays behind, blurred, while the lines
// scroll past one at a time. On the way to the closing section it grows and
// melts away around its title, which settles there on its own. A torn sheet
// of paper below. All of it follows the scroll.
function MovingStorybook() {
  const pageRef = useRef(null)
  const logoRef = useRef(null)
  const lastStopRef = useRef(null)
  const closingRef = useRef(null)
  const slotRef = useRef(null)
  const paperRef = useRef(null)
  const artRef = useRef(null)
  const closingShown = useShownOnce(closingRef)
  const onProgress = useCallback((arrive) => {
    // 0 to 1, eased, as arrive goes from a to b.
    const ease = (a, b) => {
      const t = Math.min(1, Math.max(0, (arrive - a) / (b - a)))
      return t * t * (3 - 2 * t)
    }
    // The artwork melts away around its title, which stays and lands.
    artRef.current.style.opacity = (1 - ease(0.1, 0.75)).toFixed(3)
  }, [])
  useParallax(pageRef)
  useLogoGlide({ logoRef, slotRef, lastStopRef, sectionRef: closingRef, onProgress })
  useFreeScrollOnPaper(paperRef)

  return (
    <main className="company storybook" ref={pageRef}>
      <PageFonts path="/moving-storybook" />
      <div className="company-snap-top" aria-hidden="true" />
      {/* The first screen is the artwork alone. It stays put
          (sticky) behind the page; the copy underneath holds the first
          screen's place in the scroll. */}
      <section className="company-hero">
        <div className="company-hero-inner">
          {/* The artwork, and its title (cut out of it, so the two can part)
              laid back where it was. */}
          <div className="company-wordmark storybook-logo" ref={logoRef}>
            <img ref={artRef} src={hero} alt="The Moving Storybook: dancers rising out of an open book" />
            <img className="storybook-title" src={title} alt="" />
          </div>
        </div>
      </section>
      <section className="company-first">
        <div className="company-hero-inner">
          <div className="company-wordmark storybook-logo" style={{ visibility: 'hidden' }} aria-hidden="true" />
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
          {/* Where the title lands. It's the moving artwork's title
              that's seen here; this one stays hidden but for reduced motion,
              when nothing moves and it simply shows. The slot is where the
              whole artwork sits for that, lined up on the title. */}
          <div className="storybook-title-place">
            <img
              src={title}
              alt="The Moving Storybook"
              style={prefersReducedMotion() ? undefined : { visibility: 'hidden' }}
            />
            <div className="storybook-title-slot" ref={slotRef} aria-hidden="true" />
          </div>
        </div>
        <h2>Chapter 1 coming Spring 2027.</h2>
        <div className="storybook-credits">
          <p className="storybook-credit">
            Directed and curated by
            <span>
              <b>Neil Lordson</b>
            </span>
          </p>
          <p className="storybook-credit">
            Facilitated and curated by
            <span>
              <b>Nathan Parian</b>
            </span>
          </p>
        </div>
      </section>

      <PaperSheet
        paperRef={paperRef}
        labelledBy="storybook-hopes"
        edge="spiral"
        footer={<SiteFooter name="The Moving Storybook" />}
      >
        {/* A small section of its own, after the landing's "Hopes and
            dreams" line. */}
        <section className="paper-motif" aria-labelledby="storybook-hopes">
          <h2 id="storybook-hopes" className="paper-title">
            Hopes and Dreams
          </h2>
          <div className="paper-photos">
            <Photo
              tilt="-1deg"
              label="Vlog: Neil speaking"
              wide
              video
              fallback={<ComingSoon>A vlog from Neil, coming soon.</ComingSoon>}
            />
          </div>
        </section>
      </PaperSheet>
    </main>
  )
}

export default MovingStorybook
