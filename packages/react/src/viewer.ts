import type { Scene } from '@loadmap/layout'
import type { Rect } from './camera'
import type { Engine } from './engine'
import {
  anchorOf,
  cameraOf,
  clamp,
  frame,
  placement,
  range,
  seen,
  shot,
  shown,
  towards,
  type Viewpoint,
  type Viewport,
} from './viewpoint'

// the whole scene, as camera.ts has it: written here, so this chunk takes nothing from the page's first load
const whole = (s: { width: number; height: number }): Rect => ({ x: 0, y: 0, w: s.width, h: s.height })
/** Seconds a jump from a button, a key or `show` takes; reduced motion cuts. */
const FLIGHT = 0.2
/** Room `show` leaves around the boxes, in scene units: a limit's tag sits above its box. */
const ROOM = 30

/**
 * The reader's view of a board that pans and zooms: the board in pixels with what floats over it, and where the reader
 * has moved. It comes with the code that pans and zooms, so a page that never zooms does not load it; the engine asks
 * it what part of the scene to show.
 */
export class Viewer {
  readonly engine: Engine
  viewport: Viewport
  /** The reader's view; null keeps the diagram fitted as the board changes. */
  #view: Viewpoint | null = null
  /** The box the view keeps still while the diagram moves to a new structure, and the view's centre from it. */
  #anchor: { id: string; dx: number; dy: number } | null = null
  /** The frame a flight asked for next: a new move of the reader's takes over from it. */
  #flight = 0

  constructor(engine: Engine, viewport: Viewport) {
    this.engine = engine
    this.viewport = viewport
  }

  /** The board changed size or what floats over it; a reader's view stays, kept in sight. */
  setViewport(vp: Viewport): void {
    this.viewport = vp
    const fit = this.fit()
    if (this.#view && fit) this.#view = clamp(this.#view, vp, whole(this.engine.frame!), range(fit))
    this.#show()
  }

  /** The view Fit gives: the whole diagram in the free part of the board. Null while nothing is drawn. */
  fit(): Viewpoint | null {
    const f = this.engine.frame
    return f && frame(whole(f), this.viewport)
  }

  /** The reader's own view; null while the diagram stays fitted. */
  get readerView(): Viewpoint | null {
    return this.#view
  }

  /** What the board shows now, the story's camera included. */
  shownView(): Viewpoint | null {
    const fit = this.fit()
    const c = this.engine.camera
    if (!fit) return null
    return c ? shot(c, this.engine.frame!, fit, this.viewport) : (this.#on(this.engine.frame!, fit) ?? fit)
  }

  /** The reader's view on frame `f`: where the box it holds is in it, when it holds one. */
  #on(f: Scene, fit: Viewpoint): Viewpoint | null {
    const a = this.#anchor
    const v = this.#view
    const n = a && v && f.nodes.find((x) => x.id === a.id)
    return n
      ? clamp({ x: n.x + n.w / 2 + a.dx, y: n.y + n.h / 2 + a.dy, k: v.k }, this.viewport, whole(f), range(fit))
      : v
  }

  /**
   * The engine moves from frame `from` to a new structure (a phase, the text edited): the reader's view holds on to
   * the box nearest its middle, keeping it where it is on the board at the same zoom each frame of the move, so what
   * the reader looked at stays under their eyes while the rest moves around it.
   */
  hold(from: Scene | null, to: Scene): void {
    const fit = this.fit()
    if (from && fit) this.#view = this.#on(from, fit)
    this.#anchor = this.#view && from && anchorOf(this.#view, this.viewport, from, to)
  }

  /** The zoom's range, in board pixels a scene unit. */
  zoomRange(): { min: number; max: number } | null {
    const fit = this.fit()
    return fit && range(fit)
  }

  /** `v` as `setView` keeps it: in the zoom's range and with the diagram in sight. Null before the first layout. */
  kept(v: Viewpoint): Viewpoint | null {
    const fit = this.fit()
    return fit && clamp(v, this.viewport, whole(this.engine.frame!), range(fit))
  }

  /**
   * The reader's view, kept in the zoom's range and with the diagram in sight; null fits it again, and keeps it fitted
   * as the board changes. A story playing stops where it is: the reader took the view.
   */
  setView(v: Viewpoint | null): void {
    const fit = this.fit()
    if (!fit) return
    if (this.engine.story) this.engine.stopStory({ cut: true })
    const { frame: f, scene } = this.engine
    this.#view = v && clamp(v, this.viewport, whole(f!), range(fit))
    // during a move, from the box nearest its middle where it is now: the move goes on carrying the view with it
    this.#anchor = this.#view && scene && f !== scene ? anchorOf(this.#view, this.viewport, f!, scene) : null
    this.#show()
  }

  /**
   * Moves the view to `to` (null: fitted). With `fly` it flies there, on the wall clock (a reader's view is never in a
   * recording); without, and with reduced motion, it is there at once.
   */
  go(to: Viewpoint | null, fly: boolean): void {
    this.land()
    const { engine } = this
    const from = this.shownView()
    const target = to ?? this.fit()
    if (!fly || engine.reducedMotion || !from || !target) {
      this.setView(to)
      return
    }
    // the reader takes the view from a story playing now; one that starts during the flight takes it back
    if (engine.playing) this.setView(from)
    const t0 = performance.now()
    const frame = (now: number) => {
      const t = (now - t0) / 1000 / FLIGHT
      if (engine.playing) return
      this.setView(t >= 1 ? to : towards(from, target, t))
      if (t < 1) this.#flight = requestAnimationFrame(frame)
    }
    this.#flight = requestAnimationFrame(frame)
  }

  /** Ends a flight where it is. */
  land(): void {
    cancelAnimationFrame(this.#flight)
  }

  /**
   * Brings these boxes into view, flying there: at the same zoom, further out only as far as it takes to show them
   * all. Nothing when they show already: a view the reader never moved shows the whole diagram.
   */
  show(ids: readonly string[]): void {
    const v = this.#view && !this.engine.camera && this.shownView()
    const ns = this.engine.frame?.nodes.filter((n) => ids.includes(n.id))
    if (!v || !ns?.length) return
    const x = Math.min(...ns.map((n) => n.x)) - ROOM
    const y = Math.min(...ns.map((n) => n.y)) - ROOM
    const r = {
      x,
      y,
      w: Math.max(...ns.map((n) => n.x + n.w)) + ROOM - x,
      h: Math.max(...ns.map((n) => n.y + n.h)) + ROOM - y,
    }
    if (!seen(v, this.viewport, r)) this.go(frame(r, this.viewport, v.k), true)
  }

  /**
   * Flies in to this part of the scene, as close as it fits the board: a subsystem's frame, from a click on it or on
   * the path over the board. `id` names it: while the view stays where the flight ends, the path ends there.
   */
  enter(r: Rect, id?: string): void {
    const to = frame({ x: r.x - ROOM, y: r.y - ROOM, w: r.w + 2 * ROOM, h: r.h + 2 * ROOM }, this.viewport)
    this.go(to, true)
    // where the flight ends: the view as `setView` keeps it, in the zoom's range
    const fit = this.fit()
    const at = fit && clamp(to, this.viewport, whole(this.engine.frame!), range(fit))
    this.entered = id == null || !at ? null : { id, at }
  }

  /** The frame the view last flew in to, and where it went. */
  entered: { id: string; at: Viewpoint } | null = null

  /** The part of the scene the board shows now: its viewBox. */
  box(): Rect | null {
    const v = this.shownView()
    return v && shown(v, this.viewport)
  }

  /** Where the board draws the scene now, in its pixels: its scale and offset. */
  placement(): { k: number; dx: number; dy: number } | null {
    const b = this.box()
    return b && placement(b, this.viewport.w, this.viewport.h)
  }

  /** Play starts: the camera the first shot flies from, where the reader had moved; the view is the story's now. */
  lead(): Rect | undefined {
    const v = this.#view && this.shownView()
    const fit = this.fit()
    this.#view = null
    this.#anchor = null
    return v && fit && !this.engine.reducedMotion ? cameraOf(v, this.engine.frame!, fit, this.viewport) : undefined
  }

  /** Paints the dots on the board's canvas where the SVG draws their places: in the board's pixels, then the canvas's. */
  paint(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement): void {
    const p = this.placement()
    if (!p) return
    const sx = canvas.width / this.viewport.w
    const sy = canvas.height / this.viewport.h
    ctx.setTransform(p.k * sx, 0, 0, p.k * sy, p.dx * sx, p.dy * sy)
    this.engine.paintDots(ctx)
    ctx.setTransform(1, 0, 0, 1, 0, 0)
  }

  #show(): void {
    this.engine.applyCamera()
    this.engine.draw()
    // the zoom shown follows a board that changes size even where what it shows does not
    this.engine.changed()
  }
}
