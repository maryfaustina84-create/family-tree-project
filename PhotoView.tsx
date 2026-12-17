import { createContext, useContext, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react"
import { createPortal } from "react-dom"

export type PhotoShot = { src: string; name: string }

const PhotoContext = createContext<(shot: PhotoShot) => void>(() => {})

export function usePhoto() {
  return useContext(PhotoContext)
}

export function PhotoProvider({ children }: { children: ReactNode }) {
  const [shot, setShot] = useState<PhotoShot | null>(null)

  useEffect(() => {
    if (!shot) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShot(null)
    }
    window.addEventListener("keydown", onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = previous
    }
  }, [shot])

  return (
    <PhotoContext.Provider value={setShot}>
      {children}
      {shot &&
        createPortal(
          <div className="photo-pop" role="dialog" aria-modal="true" aria-label={shot.name} onClick={() => setShot(null)}>
            <PhotoStage key={shot.src} shot={shot} onClose={() => setShot(null)} />
          </div>,
          document.body,
        )}
    </PhotoContext.Provider>
  )
}

function clampScale(value: number) {
  return Math.min(4, Math.max(1, value))
}

function PhotoStage({ shot, onClose }: { shot: PhotoShot; onClose: () => void }) {
  const stageRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const pinch = useRef<{ distance: number; scale: number } | null>(null)

  useEffect(() => {
    const node = stageRef.current
    if (!node) return
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      setScale((current) => {
        const next = clampScale(current * (event.deltaY < 0 ? 1.12 : 0.88))
        if (next === 1) setOffset({ x: 0, y: 0 })
        return next
      })
    }
    node.addEventListener("wheel", onWheel, { passive: false })
    return () => node.removeEventListener("wheel", onWheel)
  }, [])

  function zoomBy(factor: number) {
    setScale((current) => {
      const next = clampScale(current * factor)
      if (next === 1) setOffset({ x: 0, y: 0 })
      return next
    })
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId)
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    if (pointers.current.size === 1) {
      drag.current = { x: event.clientX, y: event.clientY, ox: offset.x, oy: offset.y }
      pinch.current = null
    }
    if (pointers.current.size === 2) {
      const [first, second] = [...pointers.current.values()]
      pinch.current = {
        distance: Math.hypot(first.x - second.x, first.y - second.y) || 1,
        scale,
      }
      drag.current = null
    }
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!pointers.current.has(event.pointerId)) return
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    if (pointers.current.size === 2 && pinch.current) {
      const [first, second] = [...pointers.current.values()]
      const distance = Math.hypot(first.x - second.x, first.y - second.y) || 1
      const next = clampScale(pinch.current.scale * (distance / pinch.current.distance))
      setScale(next)
      if (next === 1) setOffset({ x: 0, y: 0 })
      return
    }
    if (!drag.current || scale <= 1) return
    setOffset({
      x: drag.current.ox + event.clientX - drag.current.x,
      y: drag.current.oy + event.clientY - drag.current.y,
    })
  }

  function onPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    pointers.current.delete(event.pointerId)
    if (pointers.current.size < 2) pinch.current = null
    if (pointers.current.size === 0) drag.current = null
  }

  return (
    <figure onClick={(event) => event.stopPropagation()}>
      <div
        className="photo-stage"
        ref={stageRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={() => zoomBy(scale > 1 ? 1 / scale : 2)}
      >
        <img
          src={shot.src}
          alt={shot.name}
          draggable={false}
          style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})` }}
        />
      </div>
      <figcaption>{shot.name}</figcaption>
      <div className="photo-zoom">
        <button type="button" onClick={() => zoomBy(0.8)} disabled={scale <= 1}>Zoom out</button>
        <button type="button" onClick={() => zoomBy(1.25)} disabled={scale >= 4}>Zoom in</button>
        <button type="button" onClick={onClose}>Close</button>
      </div>
    </figure>
  )
}

export function RoundPhoto({ src }: { src: string }) {
  return (
    <span className="face">
      <img src={src} alt="" />
    </span>
  )
}
