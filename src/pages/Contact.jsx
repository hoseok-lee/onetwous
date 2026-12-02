import { useEffect, useRef, useState } from 'react'
import SiteFooter from '../components/SiteFooter.jsx'
import PageFonts from '../components/PageFonts.jsx'
import {
  prefersReducedMotion,
  useFreeScrollOnPaper,
  useLogoGlide,
  useParallax,
  useShownOnce,
} from '../scrollStory.js'
import { EMAIL } from '../site.js'

// Set once the corrections have been written in during this visit.
const WRITTEN_KEY = 'onetwous:who-i-am-written'

// "Who We Are", corrected: "We Are" is painted over with whiteout (a
// correction pen, in two passes) and "I am" written over it in pen, since
// there is only one. It plays once as the page opens; done shows it already
// corrected. Drawn over the words, so the title keeps its size and lines up
// with its copies.
function WhoWeAre({ done = false }) {
  return (
    <>
      Who{' '}
      <span className={done ? 'contact-scratch done' : 'contact-scratch'}>
        <del>We Are</del>
        <svg className="contact-whiteout" viewBox="0 0 80 24" preserveAspectRatio="none" aria-hidden="true">
          <path pathLength="1" d="M5 8C22 6.5 44 7.5 75 7" />
          <path pathLength="1" d="M75 16.5C52 17.5 28 16 5 17.5" />
        </svg>
        <ins>I&nbsp; am</ins>
      </span>
    </>
  )
}

// Written in by hand once "I am" is (see .contact-sub), unless written
// already; lineRef is on it.
function OpeningLines({ hidden = false, written = false, lineRef }) {
  return (
    <div
      className="company-hero-text"
      aria-hidden={hidden || undefined}
      style={hidden ? { visibility: 'hidden' } : undefined}
      data-fade={hidden ? undefined : 'top'}
    >
      <p className={written ? 'contact-sub written' : 'contact-sub'} ref={lineRef}>
        Ironically, there is only one.
      </p>
    </div>
  )
}

// Who We Are: laid out like the other pages, but plain (black on white, one
// typeface, no artwork). "Who We Are" fills the first screen and stays
// behind, blurred, while the lines scroll past; it settles, small, over the
// closing screen (Neil's name tag), and a plain sheet below has the rest.
function Contact() {
  const pageRef = useRef(null)
  const titleRef = useRef(null)
  const lastStopRef = useRef(null)
  const closingRef = useRef(null)
  const slotRef = useRef(null)
  const sheetRef = useRef(null)
  const closingShown = useShownOnce(closingRef)
  useParallax(pageRef)
  useLogoGlide({ logoRef: titleRef, slotRef, lastStopRef, sectionRef: closingRef })
  useFreeScrollOnPaper(sheetRef)

  // The corrections are written in (whiteout, "I am", then the line under
  // it) the first time the page is opened in a visit; after that, and with
  // reduced motion, they're simply there.
  const [written] = useState(() => {
    if (prefersReducedMotion()) return true
    try {
      return sessionStorage.getItem(WRITTEN_KEY) === '1'
    } catch {
      return false
    }
  })

  // The page holds still while they're written, and lets go once the last
  // is done.
  const lineRef = useRef(null)
  useEffect(() => {
    if (written) return
    try {
      sessionStorage.setItem(WRITTEN_KEY, '1')
    } catch {
      // Storage unavailable: it'll just play again next time.
    }
    const line = lineRef.current
    const stop = (event) => event.preventDefault()
    const scrollKeys = new Set([' ', 'ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'])
    const stopKeys = (event) => {
      if (scrollKeys.has(event.key)) event.preventDefault()
    }
    let held = true
    const release = () => {
      if (!held) return
      held = false
      window.removeEventListener('wheel', stop)
      window.removeEventListener('touchmove', stop)
      window.removeEventListener('keydown', stopKeys)
      line.removeEventListener('animationend', release)
      clearTimeout(timer)
    }
    window.addEventListener('wheel', stop, { passive: false })
    window.addEventListener('touchmove', stop, { passive: false })
    window.addEventListener('keydown', stopKeys)
    line.addEventListener('animationend', release)
    // In case the animation never runs (a background tab, say).
    const timer = setTimeout(release, 6000)
    return release
  }, [written])

  return (
    <main className="company contact-page" ref={pageRef}>
      <PageFonts path="/contact" />
      <div className="company-snap-top" aria-hidden="true" />
      {/* "Who We Are" stays put (sticky) while the line under it scrolls away
          with the page, so each is laid out twice, invisibly in the other's
          layer, to keep the two layers lined up exactly. */}
      <section className="company-hero">
        <div className="company-hero-inner">
          <h1 className="contact-title" ref={titleRef}>
            <WhoWeAre done={written} />
          </h1>
          <OpeningLines hidden />
        </div>
      </section>
      <section className="company-first">
        <div className="company-hero-inner">
          <p className="contact-title" aria-hidden="true" style={{ visibility: 'hidden' }}>
            <WhoWeAre done />
          </p>
          <OpeningLines written={written} lineRef={lineRef} />
        </div>
      </section>

      <section className="company-blurb">
        <div className="company-stop">
          <p className="contact-long" data-speed="0.08" data-fade>
            There is only one, but there is an abundance of love and support beyond what I could ever count on both
            my fingers and toes. It&rsquo;s all written in the name and held together by good faith. My hopes and
            dreams go beyond, to infinity and beyond.
          </p>
        </div>
        <div className="company-stop" ref={lastStopRef}>
          <p data-speed="0.1" data-fade>
            I cannot wait to meet you, wherever and whenever our paths may cross.
          </p>
        </div>
      </section>

      <section
        className={closingShown ? 'company-section company-journey shown' : 'company-section company-journey'}
        ref={closingRef}
        data-fade="last"
      >
        <div className="company-welcome">
          {/* "Who We Are" lands here as the section comes in (or simply
              shows here, without motion). */}
          <p
            className="contact-title contact-slot"
            ref={slotRef}
            aria-hidden="true"
            style={prefersReducedMotion() ? undefined : { visibility: 'hidden' }}
          >
            <WhoWeAre done />
          </p>
        </div>
        {/* A "Hello, my name is" sticker, filled in by hand. */}
        <h2 className="contact-meet name-tag">
          <span className="name-tag-head">
            <span className="name-tag-hello">Hello</span>
            <span className="name-tag-my">my name is</span>
          </span>
          <span className="name-tag-body">
            <span className="name-tag-name">Neil</span>
            <span className="name-tag-role">Founder and Artistic Director of OneTwoUs.</span>
          </span>
        </h2>
        {/* Neil's photo goes here (.contact-photo, styled), once it's in. */}
      </section>

      {/* The rest, on a plain sheet that slides up from the foot of the
          closing screen. */}
      <section className="company-paper contact-sheet" ref={sheetRef} aria-labelledby="contact-more">
        <div className="contact-sheet-inner">
          <h2 id="contact-more" className="visually-hidden">
            More about Neil
          </h2>
          <dl className="contact-details">
            {/* Biography, Portfolio and Instagram go here as they're
                ready, each a <div><dt>…</dt><dd>…</dd></div>. */}
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              </dd>
            </div>
          </dl>
        </div>
        <SiteFooter />
      </section>
    </main>
  )
}

export default Contact
