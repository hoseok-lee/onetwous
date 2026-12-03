import { useEffect, useRef } from 'react'
import ZoomImage from '../components/ZoomImage.jsx'
import SiteFooter from '../components/SiteFooter.jsx'
import PageFonts from '../components/PageFonts.jsx'
import poster from '../assets/productions/poster.jpg'
import filmPoster from '../assets/productions/world-is-flat-poster.jpg'
import trailer from '../assets/productions/world-is-flat-trailer.mp4'
import trailerStill from '../assets/productions/world-is-flat-trailer.jpg'
import { prefersReducedMotion, useFreeScrollOnPaper, useParallax } from '../scrollStory.js'
import { BEYOND_US_RELEASE, daysUntil } from '../site.js'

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
      Premieres <strong>December 10, 2026</strong>
      <span className="film-countdown">{days === 1 ? 'Tomorrow' : `In ${days} days`}</span>
    </p>
  )
}

// The Productions page, in the look of its logo (11.png): black ink and red
// pencil on white. The poster fills the first screen and stays behind,
// blurred, while the lines scroll past. Then the lights go down for the films
// (the page fades to black), and it ends on a page of a screenplay.
function Productions() {
  const pageRef = useRef(null)
  const logoRef = useRef(null)
  const darkRef = useRef(null)
  const paperRef = useRef(null)
  useParallax(pageRef)
  useFreeScrollOnPaper(paperRef)

  // Once the page scrolls, the poster stays behind everything, blurred and
  // dimmed. As the films come up, the lights go down: the page behind fades
  // to black and the poster with it. The header turns light while it's over
  // the films.
  useEffect(() => {
    const root = document.documentElement
    const page = pageRef.current
    const logo = logoRef.current
    const dark = darkRef.current
    const paper = paperRef.current
    const motion = !prefersReducedMotion()
    let frame = 0
    const update = () => {
      frame = 0
      const height = window.innerHeight
      const box = dark.getBoundingClientRect()
      const lights = Math.min(1, Math.max(0, 1 - box.top / height))
      page.style.setProperty('--lights', lights.toFixed(3))
      root.classList.toggle('lights-down', box.top <= 32 && box.bottom > 32)
      // Through the films (taller than the screen) snapping only settles
      // near a stop, so they scroll freely; the screenplay page's own effect
      // takes over from its top.
      root.classList.toggle(
        'company-loose',
        box.top < -2 && paper.getBoundingClientRect().top >= -2,
      )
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
      root.classList.remove('lights-down', 'company-loose')
    }
  }, [])

  return (
    <main className="company productions aligned-wordmark" ref={pageRef}>
      <PageFonts path="/productions" />
      <div className="company-snap-top" aria-hidden="true" />
      {/* The poster alone on the first screen. It stays put (sticky) behind
          the page; the copy underneath holds the first screen's place. */}
      <section className="company-hero">
        <div className="company-hero-inner">
          <img className="company-wordmark" ref={logoRef} src={poster} alt="OneTwoUs Productions" />
        </div>
      </section>
      <section className="company-first">
        <div className="company-hero-inner">
          <img className="company-wordmark" src={poster} alt="" style={{ visibility: 'hidden' }} />
        </div>
      </section>

      <section className="company-blurb">
        <div className="company-stop">
          <p className="productions-long" data-speed="0.08" data-fade>
            OneTwoUs Productions is on a mission to bring dance film to the forefront as a genre, celebrating the
            boldness and beauty of dance and its artistry, while intertwining movement with emotionally resonant
            storytelling and pushing the boundaries of what is possible.
          </p>
        </div>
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
          {/* Stills, and the synopsis and credits, come in here as they're
              ready. */}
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
        </section>
      </div>

      {/* The end: a page of a screenplay, torn off along its perforation and
          held with brass brads. */}
      <section className="company-paper script" ref={paperRef} aria-labelledby="script-credits">
        <div className="paper-sheet">
          <span className="script-brad" aria-hidden="true" />
          <span className="script-brad" aria-hidden="true" />
          <span className="script-brad" aria-hidden="true" />
          <div className="paper-page">
            <h2 id="script-credits" className="script-heading">
              Credits
            </h2>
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
            <p className="script-signoff">&ndash;Neil</p>

            {/* A small section of its own, after the landing's "Hopes and
                dreams" line. */}
            <section className="script-motif" aria-labelledby="productions-hopes">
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
