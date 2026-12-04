import { Link } from 'react-router'
import hand from '../assets/company/hand.png'

// Any address the site doesn't have.
function NotFound() {
  return (
    <main className="not-found">
      <span className="not-found-hand" style={{ '--hand': `url(${hand})` }} aria-hidden="true" />
      <h1>This page has danced off somewhere.</h1>
      <p>The address may be mistyped, or the page may have moved.</p>
      <Link className="company-button" to="/home" viewTransition>
        Back to the home page
      </Link>
    </main>
  )
}

export default NotFound
