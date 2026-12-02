import { Navigate, createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import Contact from './pages/Contact.jsx'
import NotFound from './pages/NotFound.jsx'
import { sections } from './sections.js'

// A data router (rather than <BrowserRouter>) is needed for links to run
// view transitions.
// The site opens on the home page (the dance highlights video, with the menu
// bar at the top). The paper-and-dream intro (pages/Landing.jsx) is out of
// the flow for now.
const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      // The home page's old address.
      { path: '/home', element: <Navigate to="/" replace /> },
      ...sections.map(({ path, Page }) => ({ path, element: <Page /> })),
      { path: '/contact', element: <Contact /> },
      { path: '*', element: <NotFound /> },
    ],
  },
], { basename: import.meta.env.BASE_URL })

function App() {
  return <RouterProvider router={router} />
}

export default App
