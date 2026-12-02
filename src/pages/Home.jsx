import { Link } from 'react-router'
import homeBackground from '../assets/home_background.mp4'
import homePoster from '../assets/home_poster.jpg'
import wordmark from '../assets/home/wordmark.png'
import hand from '../assets/company/hand.png'
import { BEYOND_US_RELEASE, REGISTER_HREF, daysUntil } from '../site.js'
import { prefersReducedMotion } from '../scrollStory.js'

// The home page: dance highlights playing behind the menu bar, with the name,
// a line, what's coming up and the way in. (With reduced motion the video
// holds on its first frame.)
function Home() {
  const motion = !prefersReducedMotion()
  return (
    <main className="home">
      <video
        className="home-video"
        src={homeBackground}
        poster={homePoster}
        autoPlay={motion}
        muted
        loop
        playsInline
        preload={motion ? 'auto' : 'none'}
        aria-hidden="true"
      />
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
