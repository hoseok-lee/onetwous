import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import ZoomImage from '../components/ZoomImage.jsx'
import SiteFooter from '../components/SiteFooter.jsx'
import PageFonts from '../components/PageFonts.jsx'
import logoImage from '../assets/productions/logo.png'
import landingVideo from '../assets/productions/landing.mp4'
import landingStill from '../assets/productions/landing.jpg'
import filmPoster from '../assets/productions/world-is-flat-poster.jpg'
import trailer from '../assets/productions/world-is-flat-trailer.mp4'
import trailerStill from '../assets/productions/world-is-flat-trailer.jpg'
import { prefersReducedMotion, useFreeScrollOnPaper, useParallax } from '../scrollStory.js'
import { BEYOND_US_RELEASE, INTROS_EVERY_TIME, NEIL_INSTAGRAM_URL, WARMING, daysUntil } from '../site.js'

// Beyond Us's release: the date and how long to go, then "out now".
function ReleaseLine() {
  const days = daysUntil(BEYOND_US_RELEASE)
  if (days <= 0) {
    return (
      <p className="film-release">
        Full film <strong>out now</strong>
      </p>
    )
  }
  return (
    <p className="film-release">
      Premieres{' '}
      <strong>
        {BEYOND_US_RELEASE.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
      </strong>
      <span className="film-countdown">{days === 1 ? 'Tomorrow' : `In ${days} days`}</span>
    </p>
  )
}

// The first screen's lines, under the logo (as on The Company's page).
function OpeningLines({ hidden = false }) {
  return (
    <div
      className="company-hero-text"
      aria-hidden={hidden || undefined}
      style={hidden ? { visibility: 'hidden' } : undefined}
      data-fade={hidden ? undefined : 'top'}
    >
      <p className="company-lead">
        OneTwoUs Productions is on a mission to bring dance film to the forefront as a genre, celebrating the
        boldness and beauty of dance and its artistry, while intertwining movement with emotionally resonant
        storytelling and pushing the boundaries of what is possible.
      </p>
    </div>
  )
}

// The World Is Flat's credits. Handles are Instagram's.
const FLAT_CAST = [
  ['Angela Je-won Son', 'aangelason'],
  ['Bithanya Lemma', 'bithanyal'],
  ['Brianna Elizabeth Tam', 'briannaetam'],
  ['Jeffrey James Lapira', 'jeffreyjameslapira'],
  ['Nathan Parian', 'mynameis_nathan'],
  ['Sampada Shah', 'sampada_shahh'],
  ['Tieyea Reid', 'uak.tyx8'],
]
const NEIL = ['Neil Lordson Tangcuangco']
const FARIANNY = ['Farianny Gonzalez-Sanchez', 'fariannysnchz']
const FLAT_CREW = [
  ['Director & Choreographer', [NEIL]],
  ['Producers', [['Brianna Elizabeth Tam', 'briannaetam'], ['Nathan Parian', 'mynameis_nathan'], NEIL]],
  ['Assistant Director', [FARIANNY]],
  ['Director of Photography', [NEIL]],
  ['Cinematography by', [FARIANNY]],
  ['Rehearsal Director / Dance Captain', [['Nathan Parian', 'mynameis_nathan']]],
  ['Lead Stylist', [['Carlo Macha', 'machacarlo']]],
  ['Lead Hair & Makeup / Assistant Stylist', [['Macy Hatcher', 'macyhatcher']]],
  ['1st AC', [['Addi San Juan', 'addi_sanjuan'], ['Chester Espino', 'cspno']]],
  ['Gaffer', [FARIANNY]],
  [
    'Production Assistants',
    [['Addi San Juan'], ['Chester Espino'], ['Emma Powell', 'empow1'], ['Macy Hatcher'], ['Matthew Soesito']],
  ],
  ['Photography & BTS', [['Matthew Soesito', 'sitosoe']]],
  ['Edit & Colour', [NEIL]],
  ['Music by', [['Leon Bridges & Sampha']]],
]

// Anyone credited more than once shows their handle every time, wherever
// it was given. (Neil's comes from NEIL_INSTAGRAM_URL, once it's set.)
const HANDLES = new Map(
  [...FLAT_CAST, ...FLAT_CREW.flatMap(([, people]) => people)].filter(([, handle]) => handle),
)
if (NEIL_INSTAGRAM_URL) HANDLES.set(NEIL[0], NEIL_INSTAGRAM_URL.replace(/\/+$/, '').split('/').pop())

function Credit([name]) {
  const handle = HANDLES.get(name)
  return (
    <li key={name}>
      <span className="film-credit-name">{name}</span>
      {handle && (
        <a className="film-credit-handle" href={`https://www.instagram.com/${handle}/`} target="_blank" rel="noreferrer">
          @{handle}
        </a>
      )}
    </li>
  )
}

// Set like a film's end credits: the cast first, then the crew, role over
// names.
function FlatCredits() {
  return (
    <section className="film-credits" aria-labelledby="flat-credits">
      <h3 id="flat-credits" className="film-heading">
        Credits
      </h3>
      <div className="film-credits-cast">
        <p className="film-credit-role">Cast</p>
        <ul>{FLAT_CAST.map(Credit)}</ul>
      </div>
      <dl className="film-credits-crew">
        {FLAT_CREW.map(([role, people]) => (
          <div key={role}>
            <dt className="film-credit-role">{role}</dt>
            <dd>
              <ul>{people.map(Credit)}</ul>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

// Productions' own landing, laid over the page on the first visit of a
// session: a reel of the films playing behind the logo, in white. Once the
// logo is in, a click (or Enter) brings the page up: the film fades, and
// the logo moves into its place on the page, turning to black ink as it goes.
const INTRO_SEEN = 'onetwous:productions-intro-seen'
// How long the logo takes to settle (ms); matches the CSS.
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

function ProductionsIntro({ targetRef, onDone }) {
  const logoRef = useRef(null)
  const still = prefersReducedMotion()
  const [step, setStep] = useState('showing')
  // Clicks do nothing until the logo has come in.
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
    // From where the logo is to where it sits on the page.
    const logo = logoRef.current
    const from = logo.getBoundingClientRect()
    const to = targetRef.current.getBoundingClientRect()
    const dx = to.left + to.width / 2 - (from.left + from.width / 2)
    const dy = to.top + to.height / 2 - (from.top + from.height / 2)
    logo.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${(to.width / from.width).toFixed(4)})`
    setStep('leaving')
    setTimeout(onDone, SETTLE + 50)
  }, [ready, step, still, onDone, targetRef])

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
      className={['productions-intro', `step-${step}`, ready && 'ready'].filter(Boolean).join(' ')}
      onClick={advance}
      role="button"
      tabIndex={-1}
      aria-label="OneTwoUs Productions. Click or press Enter to continue."
    >
      <div className="productions-intro-film" aria-hidden="true">
        <video src={still ? undefined : landingVideo} poster={landingStill} autoPlay={!still} muted loop playsInline />
      </div>
      <img
        ref={logoRef}
        className="productions-intro-logo"
        src={logoImage}
        alt=""
        onAnimationEnd={() => setReady(true)}
      />
    </div>
  )
}

// The Productions page, in the look of its logo (11.png): black ink and red
// pencil on white. The logo holds the first screen and stays behind,
// blurred, while the lines scroll past. Then the lights go down for the films
// (the page fades to black), and it ends on a page of a screenplay.
function Productions() {
  const pageRef = useRef(null)
  const logoRef = useRef(null)
  const darkRef = useRef(null)
  const paperRef = useRef(null)
  const [intro, setIntro] = useState(() => !introSeen())
  const endIntro = useCallback(() => setIntro(false), [])
  useParallax(pageRef)
  useFreeScrollOnPaper(paperRef)

  // Once the page scrolls, the logo stays behind everything, blurred and
  // dimmed. As the films come up, the lights go down: the page behind fades
  // to black and the logo with it. The header turns light while it's over
  // the films.
  useEffect(() => {
    const root = document.documentElement
    const page = pageRef.current
    const logo = logoRef.current
    const dark = darkRef.current
    const motion = !prefersReducedMotion()
    let frame = 0
    const update = () => {
      frame = 0
      const height = window.innerHeight
      const box = dark.getBoundingClientRect()
      const lights = Math.min(1, Math.max(0, 1 - box.top / height))
      page.style.setProperty('--lights', lights.toFixed(3))
      root.classList.toggle('lights-down', box.top <= 32 && box.bottom > 32)
      if (motion) {
        const away = Math.min(1, window.scrollY / (height * 0.6))
        logo.style.filter = `blur(${(away * 8).toFixed(2)}px)`
        logo.style.opacity = ((1 - away * 0.78) * (1 - lights)).toFixed(3)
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
      root.classList.remove('lights-down')
    }
  }, [])

  return (
    <main className="company productions aligned-wordmark" ref={pageRef}>
      <PageFonts path="/productions" />
      {intro && <ProductionsIntro targetRef={logoRef} onDone={endIntro} />}
      <div className="company-snap-top" aria-hidden="true" />
      {/* The first screen: the logo, on blank paper for now, with the
          opening lines under it. The logo stays put (sticky) while the lines
          scroll away with the page, so each is laid out twice, invisibly in
          the other's layer, to keep the two lined up. The logo's hidden
          while the landing's own is on its way here. */}
      <section className="company-hero">
        <div className="company-hero-inner">
          <img
            className="company-wordmark"
            ref={logoRef}
            src={logoImage}
            alt="OneTwoUs Productions"
            style={intro ? { visibility: 'hidden' } : undefined}
          />
          <OpeningLines hidden />
        </div>
      </section>
      <section className="company-first">
        <div className="company-hero-inner">
          <img className="company-wordmark" src={logoImage} alt="" style={{ visibility: 'hidden' }} />
          <OpeningLines />
        </div>
      </section>

      <section className="company-blurb">
        <div className="company-stop">
          <p className="company-motto productions-motto" data-speed="0.1" data-fade>
            Dance <span>+</span> Story <span>+</span> Film
          </p>
        </div>
        <div className="company-stop">
          <p className="productions-long" data-speed="0.12" data-fade>
            An independent creative space within the filmmaking process, where artistic visions and the wildest of
            ideas are encouraged to come to life. A space for dancers to become characters, explore stories and bring
            creative visions to the screen, sharing them with audiences within the dance community and beyond.
          </p>
        </div>
      </section>

      {/* Lights down: the films. */}
      <div className="productions-dark" ref={darkRef}>
        <section className="film-premiere" aria-labelledby="first-film">
          <p className="film-kicker">Our First Film</p>
          <h2 id="first-film" className="film-title">
            The World Is Flat
          </h2>
          <p className="film-presents">A OneTwoUs Film</p>
          <p className="film-date">Coming Spring 2027</p>

          <div className="film-media">
            <ZoomImage
              className="film-poster"
              src={filmPoster}
              alt="The World Is Flat film poster: seven dancers sit on stools in a field under a stormy sky"
              loading="lazy"
            />
            <figure className="film-trailer">
              <video src={trailer} poster={trailerStill} controls playsInline preload="none" aria-label="The World Is Flat, trailer" />
              <figcaption>Official Trailer</figcaption>
            </figure>
          </div>
          <FlatCredits />
          {/* Stills, and the synopsis, come in here as they're ready. */}
        </section>

        <section className="film-recent" aria-labelledby="beyond-us">
          <p className="film-kicker">Our Recent Work</p>
          <h2 id="beyond-us" className="film-title">
            Beyond Us
          </h2>
          <p className="film-logline">
            A three-episode prologue film series introducing the vision and story behind OneTwoUs, leading up to the
            company&rsquo;s official launch.
          </p>
          <ReleaseLine />

          <ol className="film-episodes">
            {[
              ['One', 'Beyond Us'],
              ['Two', 'Two of Us'],
              ['Three', 'One of Us'],
            ].map(([n, title]) => (
              <li key={n}>
                <p className="film-episode-number">Episode {n}</p>
                <p className="film-episode-title">{title}</p>
              </li>
            ))}
          </ol>

          {/* Neil's thanks to everyone who made it, typed up as a note. */}
          <section className="film-note" aria-labelledby="beyond-us-credits">
            <h3 id="beyond-us-credits" className="film-heading">
              Credits
            </h3>
            <p>
              To everyone involved, there is no better feeling than watching this dream come to life through the
              talent, hard work and grace you have all shared.
            </p>
            <p>
              I am deeply grateful to each of you for teaching me, supporting me and helping foster a process that
              remained grounded throughout.
            </p>
            <p>
              Every rehearsal and every film shoot has been everything I could have hoped for, and so much of what I
              hope to continue learning from and evolving through.
            </p>
            <p>Thank you for being a part of it.</p>
            <p className="film-note-signoff">&ndash;Neil</p>
          </section>
        </section>
      </div>

      {/* The end: a page of a screenplay, torn off along its perforation and
          held with brass brads. */}
      <section className="company-paper script" ref={paperRef} aria-labelledby="productions-hopes">
        <div className="paper-sheet">
          <span className="script-brad" aria-hidden="true" />
          <span className="script-brad" aria-hidden="true" />
          <span className="script-brad" aria-hidden="true" />
          <div className="paper-page">
            {/* A small section of its own, after the landing's "Hopes and
                dreams" line. */}
            <section className="script-motif">
              <h2 id="productions-hopes" className="script-heading">
                Hopes and Dreams
              </h2>
              <p className="coming-soon">A vlog from Neil, coming soon.</p>
            </section>
          </div>
          <SiteFooter name="OneTwoUs Productions" />
        </div>
      </section>
    </main>
  )
}

export default Productions
