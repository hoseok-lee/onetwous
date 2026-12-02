// The typefaces each page needs beyond the shared ones (Montserrat, Cinzel
// and Cormorant Garamond, which index.html loads for every page), so a page
// only downloads its own. A page renders <PageFonts path="/..." />; the
// build (scripts/pages.mjs) also puts the same link in that page's copy of
// index.html, so a visit straight to it starts on them at once.
// Plain JavaScript, so the build can load it.

const googleFonts = (...families) =>
  `https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&')}&display=swap`

export const pageFonts = {
  '/company': googleFonts('Caveat:wght@400;600', 'Caveat+Brush', 'Special+Elite'),
  '/moving-storybook': googleFonts('Architects+Daughter', 'Bowlby+One'),
  '/productions': googleFonts('Courier+Prime:ital,wght@0,400;0,700;1,400', 'Caveat:wght@400;600'),
  '/exhibition': googleFonts('Instrument+Serif:ital@0;1', 'Syne:wght@400;500;600'),
  // "I Am", written in over "We Are".
  '/contact': googleFonts('Caveat:wght@500'),
}
