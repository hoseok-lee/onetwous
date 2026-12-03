import { useRef } from 'react'

// An image that opens full size when clicked: the whole picture, uncropped,
// over a dark screen. A click anywhere (or Escape) closes it. className and
// the rest go on the image itself, so it keeps its place and look.
function ZoomImage({ alt, className, ...img }) {
  const dialogRef = useRef(null)
  return (
    <>
      <button
        type="button"
        className="zoom-trigger"
        onClick={() => dialogRef.current.showModal()}
        aria-label={`Enlarge: ${alt}`}
      >
        <img className={className} alt={alt} {...img} />
      </button>
      <dialog ref={dialogRef} className="zoom-dialog" onClick={() => dialogRef.current.close()}>
        <img src={img.src} alt={alt} loading="lazy" />
        <button type="button" className="zoom-close" aria-label="Close">
          &times;
        </button>
      </dialog>
    </>
  )
}

export default ZoomImage
