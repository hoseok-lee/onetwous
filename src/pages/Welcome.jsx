import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import paperPlane from '../assets/landing/paper-plane.mp4'
import paperPlaneFirst from '../assets/landing/paper-plane-first.jpg'
import flicker from '../assets/landing/flicker.mp4'
import flickerFirst from '../assets/landing/flicker.jpg'
import { pageMeta } from '../site.js'
import { prefersReducedMotion } from '../scrollStory.js'

const DREAM =
  'Hopes and dreams, our giant hearts. Our song and dance, and the stories we create, are what drive us to create good things.'

// Each letter is written after the one before it.
const LETTER_DELAY = 28
const LETTER_DURATION = 700
const WORDS = (() => {
  let i = 0
  return DREAM.split(' ').map((word) => [...word].map((letter) => ({ letter, i: i++ })))
})()
const LAST_LETTER = WORDS.flat().length - 1

// If the flight stalls (a slow connection), the dream comes anyway.
const STALL_LIMIT = 20000

// The landing:
//   flight  "To infinity and beyond", while the paper folds into a plane and
//           flies off. Nothing to click yet.
//   dream   the moment the film cuts to the dark flicker of the stars, the
//           line gives way to the dream, written out a letter at a time, and
//           the flicker loops (a separate clip, played forwards then
//           backwards so it loops without a jump).
// Once the dream is written, a click goes on to the home page.
function Welcome() {
  const navigate = useNavigate()
  const flightRef = useRef(null)
  const flickerRef = useRef(null)
  const glowRef = useRef(null)
  const still = prefersReducedMotion()
  // With reduced motion nothing plays: the dream is there, written.
  const [step, setStep] = useState(still ? 'dream' : 'flight')
  const [written, setWritten] = useState(still)

  useLayoutEffect(() => {
    document.title = pageMeta('/').title
  }, [])

  // On to the dream, and the flicker underneath.
  const toDream = useCallback(() => {
    setStep('dream')
    flickerRef.current.play().catch(() => {})
  }, [])

  // Plays the flight once. If the browser won't play it (iPhone's Low
  // Power Mode, for one), the dream comes straight away.
  useEffect(() => {
    if (still) return
    flightRef.current.play().catch(toDream)
    const timer = setTimeout(toDream, STALL_LIMIT)
    return () => clearTimeout(timer)
  }, [still, toDream])

  // On a tall phone screen the whole (wide) frame shows across the middle,
  // and the space above and below is filled with the same film, enlarged
  // and blurred: drawn from whichever video is showing into a tiny canvas,
  // which the browser stretches soft. Cheap, and always in step.
  useEffect(() => {
    const tall = window.matchMedia('(max-aspect-ratio: 4 / 5)')
    const canvas = glowRef.current
    const context = canvas.getContext('2d')
    let frame = 0
    const draw = () => {
      frame = requestAnimationFrame(draw)
      const flight = flightRef.current
      const video = getComputedStyle(flight).visibility === 'hidden' ? flickerRef.current : flight
      if (video.readyState < 2) return
      try {
        context.drawImage(video, 0, 0, canvas.width, canvas.height)
      } catch {
        // Nothing to draw yet; the poster behind it shows.
      }
    }
    const update = () => {
      cancelAnimationFrame(frame)
      if (tall.matches) draw()
    }
    update()
    tall.addEventListener('change', update)
    return () => {
      cancelAnimationFrame(frame)
      tall.removeEventListener('change', update)
    }
  }, [])

  const enter = useCallback(() => {
    if (step !== 'dream' || !written) return
    // A slower, softer fade into the home page than between other pages.
    const root = document.documentElement
    root.dataset.transition = 'landing'
    setTimeout(() => delete root.dataset.transition, 2500)
    navigate('/home', { viewTransition: true })
  }, [step, written, navigate])

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowRight') {
        event.preventDefault()
        enter()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [enter])

  return (
    <main
      className={['welcome', `step-${step}`, written && 'written'].filter(Boolean).join(' ')}
      onClick={enter}
      aria-label="OneTwoUs. Click or press Enter to continue."
    >
      <canvas
        ref={glowRef}
        className="welcome-glow"
        width="32"
        height="18"
        style={{ '--poster': `url(${still ? flickerFirst : paperPlaneFirst})` }}
        aria-hidden="true"
      />
      <video
        ref={flickerRef}
        className="welcome-video"
        src={still ? undefined : flicker}
        poster={flickerFirst}
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
      />
      <video
        ref={flightRef}
        className="welcome-video welcome-flight"
        src={still ? undefined : paperPlane}
        poster={paperPlaneFirst}
        muted
        playsInline
        preload="auto"
        onEnded={toDream}
        aria-hidden="true"
      />

      <h1 className="welcome-line">To infinity and beyond</h1>

      <p
        className="welcome-dream"
        aria-label={DREAM}
        style={{ '--letter-delay': `${LETTER_DELAY}ms`, '--letter-duration': `${LETTER_DURATION}ms` }}
        // Done once the last letter has been written (follows the animation's
        // own clock, so it stays in step on slow devices).
        onAnimationEnd={(event) => {
          if (event.target.dataset.last !== undefined) setWritten(true)
        }}
      >
        {WORDS.map((word, w) => (
          <span className="word" key={w} aria-hidden="true">
            {word.map(({ letter, i }) => (
              <span className="ink" key={i} style={{ '--i': i }} data-last={i === LAST_LETTER ? '' : undefined}>
                {letter}
              </span>
            ))}
          </span>
        ))}
      </p>
    </main>
  )
}

export default Welcome
