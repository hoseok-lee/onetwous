import { useLayoutEffect, useRef } from 'react'
import {
  prefersReducedMotion,
  useFreeScrollOnPaper,
  useLogoGlide,
  useParallax,
  useShownOnce,
} from '../scrollStory.js'

const EMAIL = 'neilyneilyneil@onetwous.co'

function OpeningLines({ hidden = false }) {
  return (
    <div
      className="company-hero-text"
      aria-hidden={hidden || undefined}
      style={hidden ? { visibility: 'hidden' } : undefined}
      data-fade={hidden ? undefined : 'top'}
    >
      <p className="contact-sub">Ironically, there is only one.</p>
    </div>
  )
}

// Who We Are: laid out like the other pages, but plain (black on white, one
// typeface, no artwork). "Who We Are" fills the first screen and stays
// behind, blurred, while the lines scroll past; it settles, small, over the
// closing screen (Meet Neil), and a plain sheet below has the rest.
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

  // Always opens on the first screen.
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <main className="company contact-page" ref={pageRef}>
      <div className="company-snap-top" aria-hidden="true" />
      {/* "Who We Are" stays put (sticky) while the line under it scrolls away
          with the page, so each is laid out twice, invisibly in the other's
          layer, to keep the two layers lined up exactly. */}
      <section className="company-hero">
        <div className="company-hero-inner">
          <h1 className="contact-title" ref={titleRef}>
            Who We Are
          </h1>
          <OpeningLines hidden />
        </div>
      </section>
      <section className="company-first">
        <div className="company-hero-inner">
          <p className="contact-title" aria-hidden="true" style={{ visibility: 'hidden' }}>
            Who We Are
          </p>
          <OpeningLines />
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
            Who We Are
          </p>
        </div>
        <h2 className="contact-meet">
          Meet Neil,
          <span>Founder and Artistic Director of OneTwoUs.</span>
        </h2>
        <div className="contact-photo" role="img" aria-label="Photo of Neil (coming soon)">
          <span>Photo</span>
        </div>
      </section>

      {/* The rest, on a plain sheet that slides up from the foot of the
          closing screen. */}
      <section className="company-paper contact-sheet" ref={sheetRef} aria-labelledby="contact-more">
        <div className="contact-sheet-inner">
          <h2 id="contact-more" className="visually-hidden">
            More about Neil
          </h2>
          <dl className="contact-details">
            <div>
              <dt>Biography</dt>
              <dd className="contact-placeholder">Biography to come</dd>
            </div>
            <div>
              <dt>Portfolio</dt>
              <dd className="contact-placeholder">Portfolio to come</dd>
            </div>
            <div>
              <dt>Instagram</dt>
              <dd className="contact-placeholder">Link to come</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              </dd>
            </div>
          </dl>
        </div>
        <footer className="company-footer">
          <span>OneTwoUs</span>
          <span>Toronto, Canada</span>
        </footer>
      </section>
    </main>
  )
}

export default Contact
