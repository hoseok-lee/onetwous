import { useLayoutEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import Header from './Header.jsx'

function Layout() {
  const { pathname } = useLocation()

  // Every page opens at its top. (The browser keeps the scroll position when
  // the page changes within the site, which would drop a new page partway
  // down.)
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <Header />
      <Outlet />
    </>
  )
}

export default Layout
