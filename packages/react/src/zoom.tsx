import { useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import type { Engine } from './engine'
import { Viewer } from './viewer'
import { bring, free, type Insets, kept, panBy, room, type Viewpoint, zoomAt } from './viewpoint'

/**
 * Injected with the code that uses it: a board the reader zooms keeps its own shape, the SVG filling it whatever part of
 * the scene it shows; a canvas fills its container, the legend and the buttons floating clear of what the page floats
 * over it; the hand and the zoom buttons.
 */
const ZOOM_CSS = `
.lm-board[data-zoom] svg { position: absolute; inset: 0; height: 100%; }
.lm-wrap[data-canvas] { display: block; height: 100%; }
.lm-wrap[data-canvas] > .lm-board { height: 100%; border: 0; border-radius: 0; }
.lm-board[data-zoom] { cursor: grab; user-select: none; -webkit-user-select: none; }
.lm-board[data-zoom] [role="button"] { cursor: pointer; }
.lm-board[data-panning], .lm-board[data-panning] [role="button"] { cursor: grabbing; }
.lm-board[data-zoom]:focus-visible { outline: 2px solid var(--lm-accent); outline-offset: -2px; }
.lm-zoom { position: absolute; right: 8px; bottom: 8px; z-index: 2; display: flex; gap: 2px; padding: 3px; background: var(--lm-surface); border: 1px solid var(--lm-line); border-radius: 8px; box-shadow: 0 2px 10px rgb(0 0 0 / .12); cursor: auto; }
.lm-zoom .lm-btn { padding: 4px 10px; border-color: transparent; font-variant-numeric: tabular-nums; }
.lm-zoom .lm-btn:nth-child(2) { min-width: 4.4em; }
.lm-zoom [aria-disabled="true"] { opacity: .4; cursor: default; }
@media (pointer: coarse) { .lm-zoom .lm-btn { min-width: 44px; min-height: 44px; } }
.lm-crumbs { position: absolute; left: 8px; top: 8px; z-index: 2; display: flex; flex-wrap: wrap; align-items: center; gap: 2px; max-width: calc(100% - 16px); padding: 3px 6px; font-size: 12px; background: var(--lm-surface); border: 1px solid var(--lm-line); border-radius: 8px; box-shadow: 0 2px 10px rgb(0 0 0 / .12); cursor: auto; }
.lm-crumbs button { font: inherit; color: var(--lm-accent); background: none; border: 0; padding: 2px 4px; border-radius: 4px; cursor: pointer; }
.lm-crumbs button:hover { text-decoration: underline; }
.lm-crumbs [aria-current] { font-weight: 600; color: var(--lm-fg); }
.lm-crumbs span { color: var(--lm-muted); }
@media (pointer: coarse) { .lm-crumbs button { min-height: 44px; } }
.lm-wrap[data-canvas] .lm-crumbs { left: calc(var(--lm-inset-left) + 12px); top: calc(var(--lm-inset-top) + 12px); }
.lm-wrap[data-canvas] .lm-zoom { right: calc(var(--lm-inset-right) + 12px); bottom: calc(var(--lm-inset-bottom) + 12px); }
.lm-wrap[data-canvas] > .lm-bar { position: absolute; left: calc(var(--lm-inset-left) + 12px); bottom: calc(var(--lm-inset-bottom) + 12px); z-index: 2; max-width: calc(100% - var(--lm-inset-left) - var(--lm-inset-right) - 260px); padding: 4px 8px; border-radius: 6px; background: color-mix(in srgb, var(--lm-surface) 88%, transparent); pointer-events: none; }
`

function injectZoomStyles(doc: Document): void {
  if (doc.getElementById('loadmap-zoom-css')) return
  const el = doc.createElement('style')
  el.id = 'loadmap-zoom-css'
  el.textContent = ZOOM_CSS
  doc.head.appendChild(el)
}

/** Pixels a press may move and still be a click: a finger wobbles more than a mouse. */
const SLOP = { mouse: 4, other: 8 }
/** What a button or a key zooms by. */
export const ZOOM_STEP = 1.25
/** Pixels an arrow key pans, and with Shift. */
const ARROW = { step: 40, shift: 200 }
/** Milliseconds between two wheel events of one gesture: a trackpad's momentum comes faster. */
const GESTURE = 250
const same = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b))

/** Zooms by `factor` about the middle of the free part of the board. */
export function zoomBy(viewer: Viewer, factor: number): void {
  const v = viewer.shownView()
  const vp = viewer.viewport
  const r = viewer.zoomRange()
  if (!v || !vp || !r) return
  const f = free(vp)
  const k = Math.min(r.max, Math.max(r.min, v.k * factor))
  viewer.go(zoomAt(v, vp, f.x + f.w / 2, f.y + f.h / 2, k / v.k), true)
}

/** The scene at one board pixel a scene unit, about the middle of the free part. */
export function actualSize(viewer: Viewer): void {
  const v = viewer.shownView()
  if (v) zoomBy(viewer, 1 / v.k)
}

/**
 * The reader's hands on the board: a drag pans (a press that hardly moves is still a click), a pinch zooms about its
 * middle, and the keys + − 0 and the arrows work while the board or a box has the focus. The wheel (two fingers on a
 * trackpad) pans `always` (a board that fills the page), else only once the board has the focus, so a page that
 * scrolls keeps its wheel; with Ctrl or ⌘ held, or a trackpad's pinch, it zooms about the pointer anywhere. On a
 * canvas in such a page (`page`) one finger scrolls the page too, zoomed or not. Returns a function that lets go.
 */
export function attachZoom(
  board: HTMLElement,
  viewer: Viewer,
  o: { always: boolean | (() => boolean); page?: () => boolean },
): (() => void) & { hands(): void } {
  const always = () => (typeof o.always === 'function' ? o.always() : o.always)
  // a canvas in a page that scrolls: one finger is the page's for good, two are the board's
  const paged = () => !!o.page?.()
  // the board and the boxes take the keys that pan and zoom
  board.tabIndex = 0
  board.setAttribute('role', 'group')
  board.setAttribute('aria-label', 'Diagram: drag to pan; + and − zoom, 0 fits')
  const points = new Map<number, { x: number; y: number }>()
  let start: { x: number; y: number } | null = null
  let panning = false
  // the click a drag ends with, which comes right after it, is no click on a box
  let swallowUntil = -1
  // a page scroll that brings the board under the pointer, momentum and all, goes on scrolling the page
  let paging = Number.NEGATIVE_INFINITY
  const at = (e: { clientX: number; clientY: number }) => {
    const r = board.getBoundingClientRect()
    return { x: e.clientX - r.left - board.clientLeft, y: e.clientY - r.top - board.clientTop }
  }
  // a drag keeps its pointer when it leaves the board; a pointer the browser no longer knows is let go
  const capture = (id: number) => {
    try {
      board.setPointerCapture(id)
    } catch {}
  }
  const move = (to: Viewpoint) => {
    viewer.land()
    viewer.setView(to)
  }
  // one finger scrolls a page until the reader has moved the view (a zoom, a drag, the wheel once clicked into it):
  // then it pans, as it always does on a board of its own. Two fingers pinch the board, never the page
  const touch = () => {
    const action = paged() ? 'pan-x pan-y' : always() || viewer.readerView ? 'none' : 'pan-x pan-y'
    if (board.style.touchAction !== action) board.style.touchAction = action
  }

  const down = (e: PointerEvent) => {
    // for the next press: the canvas may have left its page for a full screen, or come back
    touch()
    // a press on the board ends any page scroll that went on over it
    paging = Number.NEGATIVE_INFINITY
    if ((e.button !== 0 && e.button !== 1) || (e.target as Element).closest('.lm-zoom, .lm-crumbs')) return
    if (!viewer.shownView()) return
    points.set(e.pointerId, at(e))
    if (points.size === 1) {
      start = at(e)
      panning = false
    }
    // the middle button pans rather than scrolling the page
    if (e.button === 1) e.preventDefault()
  }
  const drag = (e: PointerEvent) => {
    const was = points.get(e.pointerId)
    const v = viewer.shownView()
    const vp = viewer.viewport
    if (!was || !v || !vp) return
    const p = at(e)
    if (points.size >= 2) {
      // a pinch: the scene under the fingers' middle follows it, and grows as they part
      const [a, b] = [...points.values()]
      const mid0 = { x: (a!.x + b!.x) / 2, y: (a!.y + b!.y) / 2 }
      const d0 = Math.hypot(a!.x - b!.x, a!.y - b!.y)
      points.set(e.pointerId, p)
      const [c, d] = [...points.values()]
      const mid1 = { x: (c!.x + d!.x) / 2, y: (c!.y + d!.y) / 2 }
      const d1 = Math.hypot(c!.x - d!.x, c!.y - d!.y)
      if (!panning) {
        panning = true
        for (const id of points.keys()) capture(id)
      }
      if (d0 > 0) move(panBy(zoomAt(v, vp, mid0.x, mid0.y, d1 / d0), mid1.x - mid0.x, mid1.y - mid0.y))
      return
    }
    points.set(e.pointerId, p)
    // one finger scrolls the page
    if (!panning && e.pointerType !== 'mouse' && paged()) return
    if (!panning) {
      const slop = e.pointerType === 'mouse' ? SLOP.mouse : SLOP.other
      if (!start || Math.hypot(p.x - start.x, p.y - start.y) < slop) return
      panning = true
      capture(e.pointerId)
      board.setAttribute('data-panning', '')
      move(panBy(v, p.x - start.x, p.y - start.y))
      return
    }
    move(panBy(v, p.x - was.x, p.y - was.y))
  }
  const up = (e: PointerEvent) => {
    if (!points.delete(e.pointerId)) return
    if (points.size) {
      // a pinch over on a canvas in a page: the finger that stays is the page's again
      if (paged()) {
        panning = false
        start = null
      }
      return
    }
    if (panning) swallowUntil = e.timeStamp + 300
    panning = false
    start = null
    board.removeAttribute('data-panning')
  }
  const click = (e: MouseEvent) => {
    if (e.timeStamp > swallowUntil) return
    swallowUntil = -1
    e.stopPropagation()
    e.preventDefault()
  }
  const doc = board.ownerDocument
  // a board in a page that scrolls takes the plain wheel once the reader has clicked or tabbed into it, until the focus
  // leaves it (for the host page around a frame too): a reader scrolling past is never caught
  const active = () => doc.hasFocus() && board.contains(doc.activeElement)
  const elsewhere = (e: WheelEvent) => {
    if (!board.contains(e.target as Node)) paging = e.timeStamp
  }
  // macOS turns Shift and a mouse's wheel into a sideways scroll itself: Shift with an upright delta is a trackpad
  const mac = /Mac|iP(hone|ad|od)/.test(doc.defaultView?.navigator.platform ?? '')
  const wheel = (e: WheelEvent) => {
    // a trackpad's pinch comes as the wheel with Ctrl held: Ctrl or ⌘ zooms the diagram anywhere, the browser's own
    // zoom stays off the board
    const zoom = e.ctrlKey || e.metaKey
    if (!zoom && !always()) {
      if (!active()) return
      if (e.timeStamp - paging < GESTURE) {
        paging = e.timeStamp
        return
      }
    }
    const v = viewer.shownView()
    const vp = viewer.viewport
    if (!v || !vp) return
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? vp.h : 1
    let to: Viewpoint
    if (!zoom) {
      // two fingers on a trackpad, or a mouse's wheel, move the diagram as they scroll a page; a mouse's wheel with
      // Shift held and no sideways delta (Firefox, Windows, Linux) moves it sideways
      const sideways = e.shiftKey && e.deltaX === 0 && !mac
      const dx = (sideways ? e.deltaY : e.deltaX) * unit
      const dy = sideways ? 0 : e.deltaY * unit
      to = panBy(v, -dx, -dy)
    } else {
      const dy = e.deltaY * unit
      // a pinch sends many small steps in pixels; a mouse wheel's notch (a hundred pixels, or lines, Ctrl held or not)
      // zooms about 1.2×
      const pinch = e.ctrlKey && e.deltaMode === 0 && Math.abs(dy) < 50
      const p = at(e)
      to = zoomAt(v, vp, p.x, p.y, Math.exp(pinch ? -dy * 0.01 : -Math.max(-100, Math.min(100, dy)) * 0.002))
    }
    const kept = viewer.kept(to)
    const still = !kept || (same(kept.x, v.x) && same(kept.y, v.y) && same(kept.k, v.k))
    // a view at its edge leaves a page that scrolls its wheel; a board that is the page keeps it (no swipe back)
    if (zoom || always() || !still) e.preventDefault()
    // nothing moves: a fitted diagram stays fitted, a flight or a story goes on
    if (!still) move(kept)
  }
  const key = (e: KeyboardEvent) => {
    // the board holds boxes and these buttons, never a field to type in
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const v = viewer.shownView()
    if (!v) return
    const step = e.shiftKey ? ARROW.shift : ARROW.step
    const pan = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.key]
    if (e.key === '+' || e.key === '=') zoomBy(viewer, ZOOM_STEP)
    else if (e.key === '-' || e.key === '_') zoomBy(viewer, 1 / ZOOM_STEP)
    else if (e.key === '0') viewer.go(null, true)
    else if (pan) viewer.go(panBy(v, pan[0]!, pan[1]!), false)
    else return
    e.preventDefault()
  }
  // a box the keyboard reaches outside the view comes into it; one a press focuses stays where the reader sees it
  const focus = (e: FocusEvent) => {
    const t = e.target as Element
    if (!t.matches?.(':focus-visible')) return
    const id = t.closest?.('[data-node]')?.getAttribute('data-node')
    const n = id != null && viewer.engine.frame?.nodes.find((x) => x.id === id)
    const v = viewer.shownView()
    if (!n || !v || !viewer.viewport || viewer.engine.playing) return
    const to = bring(v, viewer.viewport, n)
    if (to) viewer.go(to, true)
  }

  // two fingers on a canvas in a page are the board's: the page does not scroll under a pinch
  const fingers = (e: TouchEvent) => {
    if (paged() && e.touches.length >= 2 && e.cancelable) e.preventDefault()
  }
  touch()
  const off = viewer.engine.subscribe(touch)
  // only a board that can lie in a page waits on these: any other scrolls without asking
  if (o.page) {
    board.addEventListener('touchstart', fingers, { passive: false })
    board.addEventListener('touchmove', fingers, { passive: false })
  }
  board.addEventListener('pointerdown', down)
  board.addEventListener('pointermove', drag)
  board.addEventListener('pointerup', up)
  board.addEventListener('pointercancel', up)
  board.addEventListener('click', click, true)
  board.addEventListener('wheel', wheel, { passive: false })
  doc.addEventListener('wheel', elsewhere, { capture: true, passive: true })
  board.addEventListener('keydown', key)
  board.addEventListener('focusin', focus)
  const letGo = () => {
    viewer.land()
    off()
    for (const a of ['tabindex', 'role', 'aria-label']) board.removeAttribute(a)
    board.style.removeProperty('touch-action')
    board.removeAttribute('data-panning')
    board.removeEventListener('touchstart', fingers)
    board.removeEventListener('touchmove', fingers)
    board.removeEventListener('pointerdown', down)
    board.removeEventListener('pointermove', drag)
    board.removeEventListener('pointerup', up)
    board.removeEventListener('pointercancel', up)
    board.removeEventListener('click', click, true)
    board.removeEventListener('wheel', wheel)
    doc.removeEventListener('wheel', elsewhere, { capture: true })
    board.removeEventListener('keydown', key)
    board.removeEventListener('focusin', focus)
  } // `hands` reads again whose the wheel and one finger are (the canvas left its page, or the host said otherwise)
  return Object.assign(letGo, { hands: touch })
}

const SIDES = ['top', 'right', 'bottom', 'left'] as const

/**
 * Makes a board pan and zoom: its size in pixels with what floats over it (`shape`, read again on each measure), the
 * reader's view on the engine, and the hands. A canvas leaves the diagram room to breathe and takes the wheel alone.
 * `measure` reads the board again (new insets); `off` lets go, and the board shows what the camera frames.
 */
export function mountZoom(
  board: HTMLElement,
  engine: Engine,
  shape: () => { canvas: boolean; inset: Insets; reserve?: Insets | null; scrolls?: boolean },
): { measure(): void; off(): void } {
  injectZoomStyles(board.ownerDocument)
  let off: ((() => void) & { hands(): void }) | undefined
  const wrap = board.parentElement
  const measure = () => {
    const { canvas, inset, reserve } = shape()
    // the legend and the buttons stay clear of what floats over a canvas
    if (canvas) for (const s of SIDES) wrap?.style.setProperty(`--lm-inset-${s}`, `${inset[s]}px`)
    // to the fraction of a pixel, as the SVG fills it
    const r = board.getBoundingClientRect()
    const w = r.width - 2 * board.clientLeft
    const h = r.height - 2 * board.clientTop
    if (!(w > 0 && h > 0)) {
      // a board hidden at first (a tab) has no room yet: the diagram is laid out by its shape until it shows
      if (canvas) engine.expectRoom(false)
      return
    }
    const vp = {
      w,
      h,
      inset,
      margin: canvas ? (w < 640 ? 16 : 24) : 0,
      fitMax: canvas ? 1.5 : Number.POSITIVE_INFINITY,
    }
    // the hands come with the first size the board has: a board hidden at first (a tab) gets them when it shows
    if (!engine.viewer) {
      engine.viewer = new Viewer(engine, vp)
      // read at each press: a canvas in a page that scrolls leaves the page its one finger, and its wheel until clicked
      off = attachZoom(board, engine.viewer, {
        always: () => shape().canvas && !shape().scrolls,
        page: () => !!shape().scrolls,
      })
    }
    engine.viewer.setViewport(vp)
    off?.hands()
    // a canvas's room is what Fit has, or what is left by the part of its insets that is always there: a panel that
    // opens then moves the view alone. A board on a page takes its height from the diagram, and tells its own
    if (canvas) engine.setRoom(reserve ? kept(vp, reserve) : room(vp))
  }
  measure()
  const ro = new ResizeObserver(measure)
  ro.observe(board)
  // the buttons, in a root of their own: the page's render never waits for them
  const corner = board.ownerDocument.createElement('div')
  board.appendChild(corner)
  const buttons = createRoot(corner)
  buttons.render(
    <>
      <Crumbs engine={engine} />
      <ZoomControls engine={engine} />
    </>,
  )
  return {
    measure,
    off: () => {
      ro.disconnect()
      off?.()
      // not while the page's own root commits the change that let go
      queueMicrotask(() => {
        buttons.unmount()
        corner.remove()
      })
      for (const s of SIDES) wrap?.style.removeProperty(`--lm-inset-${s}`)
      engine.viewer = null
      engine.applyCamera()
      engine.draw()
    },
  }
}

/**
 * Where the view is, as the path down the subsystems to it, over the top corner of the board while it shows only a
 * part: the whole diagram, then each frame the view stands in, each a button that flies there. The frame the view last
 * flew in to ends it while the view stays there; else the frames around the middle of the view. Not while a story
 * plays: its camera and its title have the board.
 */
function Crumbs({ engine }: { engine: Engine }) {
  useSyncExternalStore(engine.subscribe, () => engine.viewId)
  const viewer = engine.viewer
  const r = viewer?.box()
  const f = engine.frame
  const near = (a: number, b: number) => Math.abs(a - b) < 1e-3 * Math.max(1, Math.abs(b))
  // the whole diagram shows (a fitted view holds it all, and more on a board of another shape): nothing to say
  if (!viewer || !r || !f?.subsystems.length || engine.camera) return null
  if (r.x <= 1 && r.y <= 1 && r.x + r.w >= f.width - 1 && r.y + r.h >= f.height - 1) return null
  const frames = f.subsystems.filter((s) => (s.fade ?? 1) === 1)
  const v = viewer.readerView
  const e = viewer.entered
  const at = e && v && near(v.x, e.at.x) && near(v.y, e.at.y) && near(v.k, e.at.k) ? e.id : undefined
  const [cx, cy] = [r.x + r.w / 2, r.y + r.h / 2]
  let s =
    at != null
      ? frames.find((x) => x.id === at)
      : frames.findLast((x) => cx >= x.x && cx <= x.x + x.w && cy >= x.y && cy <= x.y + x.h)
  const path: typeof frames = []
  for (; s; s = frames.find((x) => x.id === s?.in)) path.unshift(s)
  return (
    <nav className="lm-crumbs" aria-label="Where the view is">
      <button type="button" onClick={() => viewer.go(null, true)}>
        Whole diagram
      </button>
      {path.map((x, i) => [
        <span key={`${x.id}>`} aria-hidden="true">
          ›
        </span>,
        <button
          key={x.id}
          type="button"
          aria-current={i === path.length - 1 ? 'location' : undefined}
          onClick={() => viewer.enter(x, x.id)}
        >
          {x.label}
        </button>,
      ])}
    </nav>
  )
}

/** − · the zoom · + · Fit, over a corner of the board. The zoom shown is a button too: one pixel a scene unit. */
function ZoomControls({ engine }: { engine: Engine }) {
  useSyncExternalStore(engine.subscribe, () => engine.viewId)
  const viewer = engine.viewer
  const v = viewer?.shownView()
  const r = viewer?.zoomRange()
  if (!viewer || !v || !r) return null
  const furthest = v.k <= r.min * 1.001
  const closest = v.k >= r.max * 0.999
  return (
    <div className="lm-zoom" role="toolbar" aria-label="Zoom">
      <button
        type="button"
        className="lm-btn"
        aria-label="Zoom out"
        aria-keyshortcuts="-"
        aria-disabled={furthest}
        onClick={() => !furthest && zoomBy(viewer, 1 / ZOOM_STEP)}
      >
        −
      </button>
      <button type="button" className="lm-btn" aria-label="Zoom to 100 %" onClick={() => actualSize(viewer)}>
        {Math.round(v.k * 100)} %
      </button>
      <button
        type="button"
        className="lm-btn"
        aria-label="Zoom in"
        aria-keyshortcuts="+"
        aria-disabled={closest}
        onClick={() => !closest && zoomBy(viewer, ZOOM_STEP)}
      >
        +
      </button>
      <button type="button" className="lm-btn" aria-keyshortcuts="0" onClick={() => viewer.go(null, true)}>
        Fit
      </button>
    </div>
  )
}
