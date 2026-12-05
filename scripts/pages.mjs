// After the build: GitHub Pages serves files, so each of the site's pages
// gets its own copy of index.html (dist/company/index.html, ...). A visit or
// refresh straight to onetwous.co/company then loads normally, with a proper
// "found" status that search engines will index. Each copy carries its own
// page's title, summary and address (from src/site.js), for search results
// and link previews, which read the file without running the site.
// 404.html catches any other address and shows the site, which shows its own
// page for it.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { CF_ANALYTICS_TOKEN, SITE_URL, pages } from '../src/site.js'
import { pageFonts } from '../src/fonts.js'

const escape = (text) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

let template = readFileSync('dist/index.html', 'utf8')

// Cloudflare Web Analytics, once there's a token (see src/site.js). It
// follows the page changes within the site too (spa). Not in the hidden
// copies of pages Safari draws ahead of time (warmPages.js), which aren't
// visits.
if (CF_ANALYTICS_TOKEN) {
  const beacon = JSON.stringify({ token: CF_ANALYTICS_TOKEN, spa: true })
  template = template.replace(
    '</body>',
    `  <script>
    if (window.name !== 'onetwous-warm') {
      const s = document.createElement('script')
      s.defer = true
      s.src = 'https://static.cloudflareinsights.com/beacon.min.js'
      s.dataset.cfBeacon = ${JSON.stringify(beacon)}
      document.body.append(s)
    }
  </script>\n  </body>`,
  )
}

// index.html carries the home page's details; swap in another page's.
function withMeta(path) {
  const { title, description } = pages[path]
  const url = SITE_URL + (path === '/' ? '/' : `${path}/`)
  const swap = (html, pattern, value) => {
    if (!pattern.test(html)) throw new Error(`index.html is missing ${pattern}`)
    return html.replace(pattern, (_, before, after) => before + escape(value) + after)
  }
  let html = template
  html = swap(html, /(<title>)[^<]*(<\/title>)/, title)
  html = swap(html, /(<meta name="description" content=")[^"]*(")/, description)
  html = swap(html, /(<meta property="og:title" content=")[^"]*(")/, title)
  html = swap(html, /(<meta property="og:description" content=")[^"]*(")/, description)
  html = swap(html, /(<meta property="og:url" content=")[^"]*(")/, url)
  html = swap(html, /(<link rel="canonical" href=")[^"]*(")/, url)
  // The page's own typefaces, as React would add them (see src/fonts.js).
  if (pageFonts[path]) {
    html = html.replace(
      '</head>',
      `  <link rel="stylesheet" href="${escape(pageFonts[path])}" data-precedence="fonts" />\n  </head>`,
    )
  }
  return html
}

for (const path of Object.keys(pages)) {
  const file = path === '/' ? 'dist/index.html' : `dist${path}/index.html`
  mkdirSync(file.slice(0, file.lastIndexOf('/')), { recursive: true })
  writeFileSync(file, withMeta(path))
}
writeFileSync('dist/404.html', template)
