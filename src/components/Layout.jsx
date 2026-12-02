import { useLayoutEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import Header from './Header.jsx'
import { pageMeta } from '../site.js'

function Layout() {
  const { pathname } = useLocation()

  // Every page opens at its top. (The browser keeps the scroll position when
  // the page changes within the site, which would drop a new page partway
  // down.)
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  // The browser tab names the page.
  useLayoutEffect(() => {
    document.title = pageMeta(pathname).title
  }, [pathname])

  return (
    <>
      <Header />
      {/* How far down the page you are: a hairline across the top. */}
      <div className="scroll-progress" aria-hidden="true" />
      <Outlet />
    </>
  )
}

export default Layout
