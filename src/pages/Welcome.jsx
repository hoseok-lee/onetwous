import { useLayoutEffect, useState } from 'react'
import { Link } from 'react-router'
import wordmark from '../assets/home/wordmark.png'
import hand from '../assets/company/hand.png'
import { pageMeta } from '../site.js'
import { prefersReducedMotion } from '../scrollStory.js'

// The landing: the dance highlights, the hand and the name, and then,
// slowly, the line.
// A click (or tap, or Enter) anywhere goes on to the home page: the hand,
// the name and the line glide up into their places there, and the rest fades in
// around them. (The video, in App.jsx, plays on throughout.)
function Welcome() {
  // The way in opens once the line has fully faded in (straight away with
  // reduced motion, where it doesn't fade).
  const [ready, setReady] = useState(prefersReducedMotion)
  useLayoutEffect(() => {
    document.title = pageMeta('/').title
  }, [])

  return (
    <main className="welcome">
      <Link
        className={ready ? 'welcome-enter ready' : 'welcome-enter'}
        to="/home"
        onClick={(event) => {
          if (!ready) event.preventDefault()
        }}
        onAnimationEnd={(event) => {
          if (event.animationName === 'welcome-line') setReady(true)
        }}
        aria-disabled={!ready}
        state={{ fromLanding: true }}
        aria-label="Enter OneTwoUs"
        viewTransition
      >
        <img className="home-hand" src={hand} alt="" />
        <img className="welcome-wordmark" src={wordmark} alt="" />
        <p className="home-line">Imagine how far we can go together, us on three.</p>
      </Link>
    </main>
  )
}

export default Welcome
