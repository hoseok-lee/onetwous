// What the site says about itself: its address, its email, and each page's
// title and summary. The browser tab shows the title; the build
// (scripts/pages.mjs) also writes both into each page's own copy of
// index.html, which is what search engines and link previews (Instagram,
// iMessage, WhatsApp...) read. Plain JavaScript, so the build can load it.

export const SITE_URL = 'https://onetwous.co'
export const SITE_NAME = 'OneTwoUs'
export const EMAIL = 'neil@onetwous.co'

// The Instagram link in every footer: a full https://www.instagram.com/...
// address, or null to leave it out until there is one.
export const INSTAGRAM_URL = null

// Neil's own links, on Who We Are. His Instagram is left out while null.
export const NEIL_EMAIL = EMAIL
export const PORTFOLIO_URL = 'https://neiltangcuangco.wixsite.com/my-site'
export const NEIL_INSTAGRAM_URL = 'https://www.instagram.com/neillordson/'

// Cloudflare Web Analytics (visitor counts; no cookies, so no cookie
// banner): the token from Cloudflare's dashboard (Analytics & Logs > Web
// Analytics > Add a site), or null for none. The build adds its script.
export const CF_ANALYTICS_TOKEN = null

// "Register your interest" (the home page and The Company) opens an email,
// its subject and a few prompts filled in. (Swap in a sign-up form's link
// here if one is set up.)
export const REGISTER_HREF = `mailto:${EMAIL}?${new URLSearchParams({
  subject: 'Registering interest: OneTwoUs, The Company',
  body: 'Name:\nInstagram (optional):\nDance background:\n\nAnything else you would like us to know:\n',
})
  .toString()
  .replace(/\+/g, '%20')}`

// Beyond Us, the prologue film series: its release (local midnight).
// Productions says "premieres December 8, 2026" until then, and "out now"
// from that day.
export const BEYOND_US_RELEASE = new Date(2026, 11, 8)

// Whole days until a date (0 on the day itself, negative after it).
export function daysUntil(date, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.round((date - today) / 86400000)
}

export const pages = {
  '/': {
    title: 'OneTwoUs',
    description:
      'OneTwoUs: a dance company, a moving storybook, dance films and exhibitions. Based in Toronto, Canada.',
  },
  '/home': {
    title: 'Home · OneTwoUs',
    description:
      'OneTwoUs: a dance company, a moving storybook, dance films and exhibitions. Based in Toronto, Canada.',
  },
  '/company': {
    title: 'The Company · OneTwoUs',
    description:
      'A dedicated dance company in Toronto, artistically directed by Neil Lordson. Applications open December 18, 2026; in-person auditions Sunday, January 31, 2027.',
  },
  '/moving-storybook': {
    title: 'The Moving Storybook · OneTwoUs',
    description:
      'A creative movement and performance program, alongside a series of creative workshops. Chapter 1 coming Spring 2027.',
  },
  '/productions': {
    title: 'Productions · OneTwoUs',
    description:
      'OneTwoUs Productions brings dance film to the forefront as a genre. Our first film, The World Is Flat, is coming Spring 2027.',
  },
  '/exhibition': {
    title: 'Exhibition · OneTwoUs',
    description:
      'A moving gallery, set within the most stunning, interesting and unconventional spaces. Our first exhibition is coming in 2027.',
  },
  '/contact': {
    title: 'Who We Are · OneTwoUs',
    description: 'Meet Neil, Founder and Artistic Director of OneTwoUs.',
  },
}

const notFound = {
  title: 'Page not found · OneTwoUs',
  description: pages['/'].description,
}

// The details for a path (any address the site doesn't have gets "Page not
// found").
export function pageMeta(pathname) {
  return pages[pathname.replace(/\/+$/, '') || '/'] ?? notFound
}

// True in the hidden copy of a page that Safari draws ahead of time (see
// warmPages.js): no landing, nothing marked as seen.
export const WARMING = typeof window !== 'undefined' && window.name === 'onetwous-warm'

// DEBUG: while the intros are being worked on, The Company's,
// Productions' and Who We Are's play on every visit, not once a session. Set back to false
// before launch.
export const INTROS_EVERY_TIME = false
