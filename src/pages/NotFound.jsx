import { Link } from 'react-router'
import HandIcon from '../components/HandIcon.jsx'

// Any address the site doesn't have.
function NotFound() {
  return (
    <main className="not-found">
      <HandIcon className="not-found-hand" />
      <h1>This page has danced off somewhere.</h1>
      <p>The address may be mistyped, or the page may have moved.</p>
      <Link className="company-button" to="/home" viewTransition>
        Back to the home page
      </Link>
    </main>
  )
}

export default NotFound
