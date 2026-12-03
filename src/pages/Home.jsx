import { Link, useLocation } from 'react-router'
import wordmark from '../assets/home/wordmark.png'
import hand from '../assets/company/hand.png'
import { BEYOND_US_RELEASE, REGISTER_HREF, daysUntil } from '../site.js'

// The home page: dance highlights playing behind the menu bar (the video is
// in App.jsx), with the name, a line, what's coming up and the way in.
function Home() {
  // Arriving from the landing, the hand, the name and the line are already on screen
  // (they glide over from there), so only the rest fades in.
  const fromLanding = useLocation().state?.fromLanding
  return (
    <main className={fromLanding ? 'home from-landing' : 'home'}>
      <div className="home-content">
        {/* The hand, fingers crossed: the original drawing, in white. */}
        <img className="home-hand" src={hand} alt="" />
        <h1 className="home-wordmark">
          <img src={wordmark} alt="OneTwoUs" />
        </h1>
        <p className="home-line">Imagine how far we can go together, us on three.</p>
        <p className="home-dates">
          <span>Applications open December 2026</span>
          <span>Auditions Sunday, January&nbsp;24,&nbsp;2027, Toronto</span>
        </p>
        <div className="home-actions">
          <a className="home-button" href={REGISTER_HREF}>
            Register your interest
          </a>
          <Link className="home-link" to="/company" viewTransition>
            Discover The Company
          </Link>
        </div>
        {/* The film series: coming, then out. */}
        <Link className="home-premiere" to="/productions" viewTransition>
          <span>Beyond Us</span>
          {daysUntil(BEYOND_US_RELEASE) > 0 ? 'Premieres December 10' : 'Out now'}
          <span aria-hidden="true">&rarr;</span>
        </Link>
      </div>
    </main>
  )
}

export default Home
