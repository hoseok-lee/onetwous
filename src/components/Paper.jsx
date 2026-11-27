import { tornOutline } from '../scrollStory.js'

// A photo (or a clip) taped to the paper. For now each holds a placeholder,
// labelled with what goes there.
export function Photo({ tilt, label = 'Team photo', caption, wide = false, video = false }) {
  return (
    <figure className={['paper-photo', wide && 'wide'].filter(Boolean).join(' ')} style={{ '--tilt': tilt }}>
      <span className="paper-tape" aria-hidden="true" />
      <div className={video ? 'paper-photo-slot video' : 'paper-photo-slot'}>{label}</div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

// A sheet of paper to finish a page on, its top edge showing at the foot of
// the screen above it. Snapping stops once it has been turned to, so it reads
// straight through to the bottom; scrolling back above its top brings it back.
//   torn    roughly torn across, with a white fringe of fibres
//   spiral  torn out of a spiral notebook along its row of holes (the edge
//           is a mask, set in the stylesheet)
export function PaperSheet({ paperRef, labelledBy, children, footer, edge = 'torn' }) {
  if (edge === 'spiral') {
    return (
      <section className="company-paper spiral" ref={paperRef} aria-labelledby={labelledBy}>
        <div className="paper-sheet">
          <div className="paper-page">{children}</div>
          {footer}
        </div>
      </section>
    )
  }
  return (
    <section className="company-paper" ref={paperRef} aria-labelledby={labelledBy}>
      <div className="paper-shadow" aria-hidden="true">
        <span style={{ clipPath: tornOutline() }} />
      </div>
      <div className="paper-fibers" aria-hidden="true" style={{ clipPath: tornOutline(true) }} />
      <div className="paper-sheet" style={{ clipPath: tornOutline() }}>
        <div className="paper-page">{children}</div>
        {footer}
      </div>
    </section>
  )
}
