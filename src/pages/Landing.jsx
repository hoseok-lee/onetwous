import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router'

const DREAM =
  'Hopes and dreams, our guts and hearts. Our song and dance, the stories we create, are what drives us to create good things'

// Each letter is written after the one before it.
const LETTER_DELAY = 32
const LETTER_DURATION = 700
const WORDS = (() => {
  let i = 0
  return DREAM.split(' ').map((word) => [...word].map((letter) => ({ letter, i: i++ })))
})()
const LAST_LETTER = WORDS.flat().length - 1

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// The landing sequence, one click per step:
//   intro    "To infinity and beyond..." on a sheet of paper
//   dream    the sheet fades away and the dream text is written out
//   three    "Us on three", which leads to the home page
//
// The paper-plane fold (src/landing/paperPlane.js) is parked for now; the
// intro simply fades to the dream text.
function Landing() {
  const navigate = useNavigate()
  const [step, setStep] = useState('intro')
  const [written, setWritten] = useState(false)

  const advance = useCallback(() => {
    if (step === 'intro') {
      // Without motion, skip straight to the finished text.
      if (prefersReducedMotion()) setWritten(true)
      setStep('dream')
    } else if (step === 'dream' && !written) setWritten(true)
    else if (step === 'dream') setStep('three')
    else if (step === 'three') navigate('/home', { state: { fromLanding: true }, viewTransition: true })
  }, [step, written, navigate])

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
    <main className={`landing step-${step}`} onClick={advance}>
      <p
        className={['landing-dream', step !== 'intro' && 'writing', written && 'written'].filter(Boolean).join(' ')}
        aria-label={DREAM}
        style={{ '--letter-delay': `${LETTER_DELAY}ms`, '--letter-duration': `${LETTER_DURATION}ms` }}
        // Done once the last letter has been written (follows the animation's
        // own clock, so it stays in step on slow devices and when recording).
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

      <h1 className="landing-three">Us on three</h1>

      <div className="landing-page" aria-hidden="true" />
      <div className="landing-card paper">
        <h1>To infinity and beyond...</h1>
      </div>
    </main>
  )
}

export default Landing
