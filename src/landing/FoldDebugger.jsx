import { useEffect, useState } from 'react'
import { FOLD_DURATION as duration, PHASES } from './paperPlane.js'

const FRAME = 1000 / 60
const RATES = [0.1, 0.25, 0.5, 1]

// A timeline scrubber for the paper-plane fold, shown with `?debug` in the
// URL. `controllerRef` points at the running fold's controller (or null).
function FoldDebugger({ controllerRef, onReplay, onRate, onContinue }) {
  const [time, setTime] = useState(0)
  const [paused, setPaused] = useState(true)
  const [rate, setRate] = useState(1)
  const [active, setActive] = useState(false)

  // Follow the animation's clock every frame.
  useEffect(() => {
    let frame = requestAnimationFrame(function tick() {
      const ctrl = controllerRef.current
      setActive(Boolean(ctrl))
      if (ctrl) {
        setTime(ctrl.time ?? 0)
        setPaused(ctrl.paused)
      }
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [controllerRef])

  const ctrl = () => controllerRef.current
  const seek = (ms) => ctrl()?.seek(ms)
  const step = (frames) => {
    ctrl()?.pause()
    seek(time + frames * FRAME)
  }
  const changeRate = (value) => {
    setRate(value)
    onRate(value)
    ctrl()?.setRate(value)
  }

  // While the panel is up, its own keys: , . step a frame, k plays / pauses.
  useEffect(() => {
    const onKey = (event) => {
      const c = controllerRef.current
      if (!c) return
      if (event.key === ',' || event.key === '.') {
        c.pause()
        c.seek(c.time + (event.key === '.' ? FRAME : -FRAME))
      } else if (event.key === 'k') {
        if (c.paused) c.play()
        else c.pause()
      } else return
      event.preventDefault()
      event.stopImmediatePropagation()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [controllerRef])

  const phase = PHASES.findLast((p) => time >= p.start)?.name ?? '—'

  return (
    // Clicks here must not reach the landing page, which advances on click.
    <div className="fold-debugger" onClick={(event) => event.stopPropagation()}>
      <div className="fold-debugger-row">
        <button type="button" onClick={() => onReplay(rate)}>
          Replay
        </button>
        <button type="button" disabled={!active} onClick={() => (paused ? ctrl()?.play() : ctrl()?.pause())}>
          {paused ? 'Play' : 'Pause'}
        </button>
        <button type="button" disabled={!active} onClick={() => step(-1)} aria-label="Back one frame">
          ‹
        </button>
        <button type="button" disabled={!active} onClick={() => step(1)} aria-label="Forward one frame">
          ›
        </button>
        <label>
          Speed{' '}
          <select value={rate} onChange={(event) => changeRate(Number(event.target.value))}>
            {RATES.map((r) => (
              <option key={r} value={r}>
                {r}×
              </option>
            ))}
          </select>
        </label>
        <button type="button" disabled={!active} onClick={onContinue}>
          Continue
        </button>
      </div>

      <div className="fold-debugger-track">
        {PHASES.map((p) => (
          <button
            type="button"
            key={p.name}
            className="fold-debugger-phase"
            style={{ left: `${(p.start / duration) * 100}%`, width: `${(p.dur / duration) * 100}%` }}
            disabled={!active}
            onClick={() => seek(p.start)}
            title={`Jump to ${p.name}`}
          >
            {p.name}
          </button>
        ))}
      </div>
      <input
        type="range"
        min="0"
        max={duration}
        step="1"
        value={Math.round(time)}
        disabled={!active}
        onChange={(event) => {
          ctrl()?.pause()
          seek(Number(event.target.value))
        }}
        aria-label="Fold timeline"
      />
      <div className="fold-debugger-row fold-debugger-readout">
        <span>
          {(time / 1000).toFixed(3)}s / {(duration / 1000).toFixed(2)}s
        </span>
        <span>{active ? phase : 'Click the page or Replay to start the fold'}</span>
        <span>, . frame · k play</span>
      </div>
    </div>
  )
}

export default FoldDebugger
