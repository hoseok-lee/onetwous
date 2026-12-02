import { NavLink } from 'react-router'
import { sections } from '../sections.js'
import { EMAIL, INSTAGRAM_URL } from '../site.js'

const YEAR = new Date().getFullYear()

// The foot of every page: all the pages, then who and where, how to reach
// us, and the copyright. Each page dresses it in its own look (see
// .company-footer in the stylesheet). Instagram appears once INSTAGRAM_URL
// is set in site.js.
function SiteFooter({ name = 'OneTwoUs' }) {
  return (
    <footer className="company-footer">
      <nav className="footer-pages" aria-label="All pages">
        {sections.map(({ path, title }) => (
          <NavLink key={path} to={path} viewTransition>
            {title}
          </NavLink>
        ))}
        <NavLink to="/contact" viewTransition>
          Who We Are
        </NavLink>
      </nav>
      <div className="footer-info">
        <span>{name}</span>
        <span>Toronto, Canada</span>
        <a href={`mailto:${EMAIL}`}>Email</a>
        {INSTAGRAM_URL && (
          <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer">
            Instagram
          </a>
        )}
        <span>&copy; {YEAR} OneTwoUs</span>
      </div>
    </footer>
  )
}

export default SiteFooter
