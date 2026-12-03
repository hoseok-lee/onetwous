import { Outlet, createBrowserRouter, useLocation } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import Layout from './components/Layout.jsx'
import BackgroundVideo from './components/BackgroundVideo.jsx'
import Home from './pages/Home.jsx'
import Welcome from './pages/Welcome.jsx'
import Contact from './pages/Contact.jsx'
import NotFound from './pages/NotFound.jsx'
import { sections } from './sections.js'

// The dance highlights play behind the landing and the home page. They sit
// out here, above both, so going from one to the other keeps the very same
// video playing rather than starting a new one.
function Shell() {
  const { pathname } = useLocation()
  const withVideo = pathname === '/' || pathname.replace(/\/+$/, '') === '/home'
  return (
    <>
      {withVideo && <BackgroundVideo />}
      <Outlet />
    </>
  )
}

// A data router (rather than <BrowserRouter>) is needed for links to run
// view transitions.
// The site opens on the landing (the dance highlights video, the hand and
// the name, nothing else); a click goes on to the home page, at /home, with
// the menu bar at the top.
const router = createBrowserRouter(
  [
    {
      element: <Shell />,
      children: [
        { path: '/', element: <Welcome /> },
        {
          element: <Layout />,
          children: [
            { path: '/home', element: <Home /> },
            ...sections.map(({ path, Page }) => ({ path, element: <Page /> })),
            { path: '/contact', element: <Contact /> },
            { path: '*', element: <NotFound /> },
          ],
        },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL },
)

function App() {
  return <RouterProvider router={router} />
}

export default App
