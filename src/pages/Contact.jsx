import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import SiteFooter from '../components/SiteFooter.jsx'
import PageFonts from '../components/PageFonts.jsx'
import ZoomImage from '../components/ZoomImage.jsx'
import reel from '../assets/contact/reel.mp4'
import reelStill from '../assets/contact/reel.jpg'
import neil from '../assets/contact/neil.jpg'
import headshot from '../assets/contact/headshot.jpg'
import studio from '../assets/contact/studio.jpg'
import bow from '../assets/contact/bow.jpg'
import behindTheCamera from '../assets/contact/behind-the-camera.jpg'
import field from '../assets/contact/field.jpg'
import nateAndNeil from '../assets/contact/nate-and-neil.jpg'
import containers from '../assets/contact/containers.jpg'
import theLine from '../assets/contact/the-line.jpg'
import embrace from '../assets/contact/embrace.jpg'
import shortAndSweet from '../assets/contact/short-and-sweet.jpg'
import {
  prefersReducedMotion,
  useFreeScrollOnPaper,
  useLogoGlide,
  useParallax,
  useShownOnce,
} from '../scrollStory.js'
import { INTROS_EVERY_TIME, NEIL_EMAIL, WARMING, NEIL_INSTAGRAM_URL, PORTFOLIO_URL } from '../site.js'

// "Who We Are", corrected: "We Are" is painted over with whiteout (a
// correction pen, in two passes) and "I am" written over it in pen, since
// there is only one. It plays once, on the landing; done shows it already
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

// The line under it, in the same pen.
function Sub({ className = '', subRef, onAnimationEnd }) {
  return (
    <p className={`contact-sub ${className}`} ref={subRef} onAnimationEnd={onAnimationEnd}>
      Ironically, there is only one. <span className="contact-sub-aside">(for now)*</span>
    </p>
  )
}

function OpeningLines({ hidden = false, subRef }) {
  return (
    <div
      className="company-hero-text"
      aria-hidden={hidden || undefined}
      style={hidden ? { visibility: 'hidden' } : undefined}
      data-fade={hidden ? undefined : 'top'}
    >
      <Sub subRef={subRef} />
    </div>
  )
}

// The landing, laid over the page on the first visit of a session: the
// choreography reel (the home page's) playing behind "Who We Are", which is
// corrected to "Who I am", and the line under it. Once that's written, a
// click (or Enter) brings the page up: the reel fades, and the title and
// line move into their places on it, turning to ink.
const INTRO_SEEN = 'onetwous:contact-intro-seen'
const SETTLE = 1400

function introSeen() {
  if (WARMING) return true
  if (INTROS_EVERY_TIME) return false
  try {
    return sessionStorage.getItem(INTRO_SEEN) === '1'
  } catch {
    return false
  }
}

function ContactIntro({ titleTarget, subTarget, onDone }) {
  const titleRef = useRef(null)
  const subRef = useRef(null)
  const still = prefersReducedMotion()
  const [step, setStep] = useState('showing')
  // Clicks do nothing until the line has been written.
  const [ready, setReady] = useState(still)

  useEffect(() => {
    try {
      sessionStorage.setItem(INTRO_SEEN, '1')
    } catch {
      // Private browsing: it simply shows again next time.
    }
  }, [])

  // The page underneath stays put until the landing is gone.
  useLayoutEffect(() => {
    const root = document.documentElement
    root.style.overflow = 'hidden'
    window.scrollTo(0, 0)
    return () => {
      root.style.overflow = ''
    }
  }, [])

  const advance = useCallback(() => {
    if (!ready || step !== 'showing') return
    if (still) {
      onDone()
      return
    }
    // Each from where it is to where it sits on the page.
    const move = (element, target) => {
      const from = element.getBoundingClientRect()
      const to = target.getBoundingClientRect()
      const dx = to.left + to.width / 2 - (from.left + from.width / 2)
      const dy = to.top + to.height / 2 - (from.top + from.height / 2)
      element.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${(to.width / from.width).toFixed(4)})`
    }
    move(titleRef.current, titleTarget.current)
    move(subRef.current, subTarget.current)
    setStep('leaving')
    setTimeout(onDone, SETTLE + 50)
  }, [ready, step, still, onDone, titleTarget, subTarget])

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

  return (
    <div
      className={['contact-intro', `step-${step}`, ready && 'ready'].filter(Boolean).join(' ')}
      onClick={advance}
      role="button"
      tabIndex={-1}
      aria-label="Who We Are: Ironically, there is only one (for now). Click or press Enter to continue."
    >
      <div className="contact-intro-film" aria-hidden="true">
        <video src={still ? undefined : reel} poster={reelStill} autoPlay={!still} muted loop playsInline />
      </div>
      <div className="contact-intro-words" aria-hidden="true">
        <p className="contact-title" ref={titleRef}>
          <WhoWeAre done={still} />
        </p>
        <Sub
          className={still ? 'written' : ''}
          subRef={subRef}
          onAnimationEnd={(event) => {
            if (event.animationName === 'pen-write') setReady(true)
          }}
        />
      </div>
    </div>
  )
}

// The rest of Neil's photos: rehearsal, on set and on stage.
// Each with its size, so its place is kept while it loads (the page
// doesn't change height under the scroll).
const GALLERY = [
  [studio, 1200, 1600, 'Neil rehearsing the company in a studio lit blue'],
  [bow, 1600, 1067, 'The company taking a bow on stage'],
  [behindTheCamera, 1067, 1600, 'Neil behind the camera on set, in black and white'],
  [containers, 1600, 1067, 'Dancers lifting a stack of boxes in front of green shipping containers, an audience watching'],
  [field, 1052, 1600, 'Filming in a field under a cloudy sky, in black and white'],
  [nateAndNeil, 1004, 1506, 'Nathan and Neil embracing on stage'],
  [theLine, 1600, 1066, 'Dancers in a line across a blue-lit stage'],
  [embrace, 1067, 1600, 'Two dancers holding each other in blue light'],
  [shortAndSweet, 1600, 1067, 'Neil dancing on a wooden box on a dark stage'],
  [headshot, 1200, 1600, 'Neil, smiling, in a red shirt'],
]

// Who We Are: laid out like the other pages, but plain (black on white, one
// typeface). "Who I am" holds the first screen and stays behind, blurred,
// while the lines scroll past; it settles, small, over the closing screen
// (Neil's photo, with his name tag stuck on it), and a plain sheet below
// has his biography, links and photos.
function Contact() {
  const pageRef = useRef(null)
  const titleRef = useRef(null)
  const subRef = useRef(null)
  const lastStopRef = useRef(null)
  const closingRef = useRef(null)
  const slotRef = useRef(null)
  const sheetRef = useRef(null)
  const [intro, setIntro] = useState(() => !introSeen())
  const endIntro = useCallback(() => setIntro(false), [])
  const closingShown = useShownOnce(closingRef)
  useParallax(pageRef)
  useLogoGlide({ logoRef: titleRef, slotRef, lastStopRef, sectionRef: closingRef })
  useFreeScrollOnPaper(sheetRef)

  // Hidden while the landing's own are on their way here.
  const waiting = intro ? { visibility: 'hidden' } : undefined

  return (
    <main className="company contact-page" ref={pageRef}>
      <PageFonts path="/contact" />
      {intro && <ContactIntro titleTarget={titleRef} subTarget={subRef} onDone={endIntro} />}
      <div className="company-snap-top" aria-hidden="true" />
      {/* "Who I am" stays put (sticky) while the line under it scrolls away
          with the page, so each is laid out twice, invisibly in the other's
          layer, to keep the two layers lined up exactly. */}
      <section className="company-hero">
        <div className="company-hero-inner">
          <h1 className="contact-title" ref={titleRef} style={waiting}>
            <WhoWeAre done />
          </h1>
          <OpeningLines hidden />
        </div>
      </section>
      <section className="company-first">
        <div className="company-hero-inner" style={waiting}>
          <p className="contact-title" aria-hidden="true" style={{ visibility: 'hidden' }}>
            <WhoWeAre done />
          </p>
          <OpeningLines subRef={subRef} />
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
          {/* "Who I am" lands here as the section comes in (or simply shows
              here, without motion). */}
          <p
            className="contact-title contact-slot"
            ref={slotRef}
            aria-hidden="true"
            style={prefersReducedMotion() ? undefined : { visibility: 'hidden' }}
          >
            <WhoWeAre done />
          </p>
        </div>
        {/* Meet Neil: his photo, with a "Hello, my name is" sticker stuck
            on its corner, filled in by hand. */}
        <div className="contact-meet-card">
          <ZoomImage
            className="contact-photo"
            src={neil}
            width={1000}
            height={1500}
            alt="Neil walking across a field with a camera, in black and white"
          />
          <h2 className="contact-meet name-tag">
            <span className="visually-hidden">Meet Neil, Founder and Artistic Director of OneTwoUs.</span>
            <span className="name-tag-head" aria-hidden="true">
              <span className="name-tag-hello">Hello</span>
              <span className="name-tag-my">my name is</span>
            </span>
            <span className="name-tag-body" aria-hidden="true">
              <span className="name-tag-name">Neil</span>
              <span className="name-tag-role">Founder and Artistic Director of OneTwoUs.</span>
            </span>
          </h2>
        </div>
      </section>

      {/* The rest, on a plain sheet that slides up from the foot of the
          closing screen. */}
      <section className="company-paper contact-sheet" ref={sheetRef} aria-labelledby="contact-bio">
        <div className="contact-sheet-inner">
          <h2 id="contact-bio" className="contact-heading">
            Biography
          </h2>
          <p className="contact-bio">
            Neil Lordson is a Filipino-Canadian artist based in Toronto, Canada. As a dancer, choreographer, and
            creative director: Neil continues to tell stories through dance, film, and stage, continually evolving his
            craft and voice through choreography and expanding his dance by exploring various genres of movement. He
            hopes to inspire others by sharing his hopes and dreams, his love of music, and the heart and feelings that
            come through everyday life, all the things he believes drive us to create good things.
          </p>

          <dl className="contact-details">
            <div>
              <dt>Portfolio</dt>
              <dd>
                <a href={PORTFOLIO_URL} target="_blank" rel="noreferrer">
                  {PORTFOLIO_URL.replace(/^https?:\/\//, '')}
                </a>
              </dd>
            </div>
            {NEIL_INSTAGRAM_URL && (
              <div>
                <dt>Instagram</dt>
                <dd>
                  <a href={NEIL_INSTAGRAM_URL} target="_blank" rel="noreferrer">
                    @{NEIL_INSTAGRAM_URL.replace(/\/+$/, '').split('/').pop()}
                  </a>
                </dd>
              </div>
            )}
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${NEIL_EMAIL}`}>{NEIL_EMAIL}</a>
              </dd>
            </div>
          </dl>
        </div>

        <section className="contact-gallery" aria-labelledby="contact-photos">
          <h2 id="contact-photos" className="contact-heading">
            In the Studio, on Set and on Stage
          </h2>
          <ul>
            {GALLERY.map(([src, width, height, alt]) => (
              <li key={src}>
                <ZoomImage src={src} width={width} height={height} alt={alt} loading="lazy" />
              </li>
            ))}
          </ul>
        </section>
        <SiteFooter />
      </section>
    </main>
  )
}

export default Contact
