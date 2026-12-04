import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { sections } from '../sections.js'
import hand from '../assets/company/hand.png'

function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const { pathname } = location

  // The bar tucks away while scrolling down and comes back on the way up.
  // Tucked away on a page, that is: it's the page it was tucked on that's
  // kept, so a new page starts with it showing, with nothing to reset.
  const [tuckedOn, setTuckedOn] = useState(null)
  const pathRef = useRef(pathname)
  useLayoutEffect(() => {
    pathRef.current = pathname
  }, [pathname])
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 0)
      if (Math.abs(y - last) < 6) return
      setTuckedOn(y > last && y > 80 ? pathRef.current : null)
      last = y
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const tucked = tuckedOn === pathname

  // On a new page it's simply there, not sliding back in: the page change
  // (a view transition) already carries it from where it was, and the two
  // at once would make it jump. Its slide comes back a moment later.
  const [settledOn, setSettledOn] = useState(pathname)
  const instant = settledOn !== pathname
  useEffect(() => {
    if (!instant) return
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setSettledOn(pathname))
    })
    return () => cancelAnimationFrame(frame)
  }, [instant, pathname])

  // And with the menu closed.
  const [shownPath, setShownPath] = useState(pathname)
  if (shownPath !== pathname) {
    setShownPath(pathname)
    setMenuOpen(false)
  }

  return (
    <header
      className={[
        'site-header',
        scrolled && 'scrolled',
        tucked && !menuOpen && 'tucked',
        menuOpen && 'menu-open',
        instant && 'instant',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <Link className="logo" to="/home" aria-label="OneTwoUs, home" viewTransition>
        {/* The hand logo itself, used as a stencil so it takes the bar's
            text colour. */}
        <span className="logo-hand" style={{ '--hand': `url(${hand})` }} aria-hidden="true" />
      </Link>
      {/* Small screens: the links fold behind this button. */}
      <button
        type="button"
        className="menu-toggle"
        aria-expanded={menuOpen}
        aria-controls="site-nav"
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? 'Close' : 'Menu'}
      </button>
      <nav id="site-nav">
        {sections.map(({ path, title }) => (
          <NavLink key={path} to={path} viewTransition>
            {title}
          </NavLink>
        ))}
      </nav>
      <Link className="contact-link" to="/contact" aria-label="Contact" viewTransition>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </svg>
      </Link>
    </header>
  )
}

export default Header
