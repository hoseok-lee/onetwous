import { Outlet, createBrowserRouter, useLocation } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import Layout from './components/Layout.jsx'
import BackgroundVideo from './components/BackgroundVideo.jsx'
import Home from './pages/Home.jsx'
import Welcome from './pages/Welcome.jsx'
import Contact from './pages/Contact.jsx'
import NotFound from './pages/NotFound.jsx'
import { sections } from './sections.js'

// The dance highlights play behind the home page. They sit out here, above
// it and the landing, so that the video loads (unseen) while the landing
// plays, and is ready to go when the home page comes up.
function Shell() {
  const { pathname } = useLocation()
  const landing = pathname === '/'
  const home = pathname.replace(/\/+$/, '') === '/home'
  return (
    <>
      {(landing || home) && <BackgroundVideo hidden={landing} />}
      <Outlet />
    </>
  )
}

// A data router (rather than <BrowserRouter>) is needed for links to run
// view transitions.
// The site opens on the landing (the paper plane, then the dream); a click
// goes on to the home page, at /home, with the menu bar at the top.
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
