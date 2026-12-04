import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { sections } from '../sections.js'
import hand from '../assets/company/hand.png'

function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [tucked, setTucked] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  // The bar tucks away while scrolling down and comes back on the way up.
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 0)
      if (Math.abs(y - last) < 6) return
      setTucked(y > last && y > 80)
      last = y
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // A new page starts with the bar showing and the menu closed.
  const [shownPath, setShownPath] = useState(location.pathname)
  if (shownPath !== location.pathname) {
    setShownPath(location.pathname)
    setTucked(false)
    setMenuOpen(false)
  }

  return (
    <header
      className={[
        'site-header',
        scrolled && 'scrolled',
        tucked && !menuOpen && 'tucked',
        menuOpen && 'menu-open',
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
