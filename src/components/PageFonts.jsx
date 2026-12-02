import { pageFonts } from '../fonts.js'

// A page's own typefaces (see fonts.js). React puts the link in the head,
// once, however often it's rendered.
function PageFonts({ path }) {
  return <link rel="stylesheet" href={pageFonts[path]} precedence="fonts" />
}

export default PageFonts
