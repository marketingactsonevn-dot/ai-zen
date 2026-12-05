import { h, s } from '../../core/dom'
import { onMotionPreference } from '../../core/prefs'
import { createLoop } from '../../core/loop'
import type { SceneCtx } from '../../stations/types'
import { blob, clamp, onSize, rng, stoneArt, type Pt } from './ink'
import { hills, mist, moon, pine, toro, wash } from './paint'
import './part2.css'
import './depth.css'

/**
 * Lightweight, full-bleed 2D layered ink diorama (zero heavy CSS 3D `preserve-3d` GPU layer bombs).
 * Projects horizon, foreshortened Karesansui raked gravel, and props cleanly in crisp 2D with
 * silky-60fps damped parallax transforms (`translate3d`), freezing cleanly under reduced motion.
 */

export interface DioGeo {
  w: number
  h: number
  horizon: number
  seed: number
}
export interface FloorGeo {
  w: number
  d: number
  seed: number
  at(x: number, z: number): Pt
}
export interface DioProp {
  x: number
  z: number
  w: number
  h: number
  art: (w: number, h: number) => SVGElement | SVGElement[]
  shadow?: number
  ring?: boolean
}
export interface DioramaOpts {
  label?: string
  seed?: number
  layers?: { depth: number; art: (g: DioGeo) => SVGElement | SVGElement[] }[]
  floor?: { art?: (g: FloorGeo) => SVGElement | SVGElement[]; stones?: number } | false
  props?: DioProp[]
  gyro?: boolean
  strength?: number
}
export interface Diorama {
  el: HTMLElement
  props: HTMLElement[]
  set(x: number, y: number): void
  dispose(): void
}

const f1 = (n: number) => (Math.round(n * 10) / 10).toString()
const list = (x: SVGElement | SVGElement[]) => (Array.isArray(x) ? x : [x])

export function diorama(ctx: SceneCtx, host: HTMLElement, o: DioramaOpts): Diorama {
  const seed = o.seed ?? 1
  const S = o.strength ?? 2.6
  const el = h('div', o.label ? { class: 'p2d', role: 'img', 'aria-label': o.label } : { class: 'p2d' })
  const world = h('div', { class: 'p2d-world' })
  el.append(world)
  host.append(el)
  const props = (o.props ?? []).map(() => h('div', { class: 'p2d-prop' }))

  function layout() {
    const W = el.clientWidth, H = el.clientHeight
    if (!W || !H) return
    const horizon = Math.round(H * 0.48)
    const groundH = Math.max(1, H - horizon)
    const g: DioGeo = { w: W, h: H, horizon, seed }

    // 2D perspective mapping: x ∈ [0..1], z ∈ [0 near .. 1 far] → screen (px, py)
    const project = (x: number, z: number): { u: number; v: number; sc: number } => {
      const sc = 1 / (1 + z * 1.15)
      const u = W * 0.5 + (x - 0.5) * W * (0.45 + 0.55 * sc)
      const v = horizon + groundH * Math.pow(1 - z * 0.88, 1.32)
      return { u, v, sc }
    }
    const at = (x: number, z: number): Pt => {
      const p = project(x, z)
      return [p.u, p.v]
    }

    world.replaceChildren()

    // Backdrop ink-wash layers (pure crisp 2D, no GPU blur filters)
    for (const l of [...(o.layers ?? [])].sort((a, b) => b.depth - a.depth)) {
      world.append(
        s('svg', {
          class: 'p2d-layer',
          viewBox: `0 0 ${W} ${H}`,
          width: W,
          height: H,
          style: `opacity:${(1 - l.depth * 0.35).toFixed(2)}`,
        }, ...list(l.art(g))),
      )
    }

    // Soft horizon mist band
    world.append(
      s('svg', { class: 'p2d-layer p2d-mistwall', viewBox: `0 0 ${W} ${H}`, width: W, height: H },
        mist(W * 0.5, horizon, W * 0.9, H * 0.08),
        mist(W * 0.15, horizon + H * 0.015, W * 0.45, H * 0.05),
        mist(W * 0.85, horizon + H * 0.01, W * 0.45, H * 0.06),
      ),
    )

    if (o.floor === false) return
    const fl = o.floor ?? {}
    const fg: FloorGeo = { w: W, d: H, seed, at }
    const r = rng(seed + 11)

    // Perspective-foreshortened Karesansui sand rows rendered directly in crisp 2D screen space
    let rows = ''
    const rowCount = 22
    for (let j = 1; j <= rowCount; j++) {
      const t = j / rowCount
      const y = horizon + Math.pow(t, 1.42) * groundH
      const amp = 1.2 + t * 2.2
      const pts: Pt[] = []
      for (let i = 0; i <= 18; i++) {
        pts.push([(W * i) / 18, y + Math.sin(i * 0.85 + j * 0.25) * amp])
      }
      rows += `M${pts.map((p) => `${f1(p[0])} ${f1(p[1])}`).join('L')}`
    }

    const kids: SVGElement[] = [
      s('rect', { class: 'p2d-sand', x: 0, y: horizon, width: W, height: groundH + 4 }),
      s('path', { class: 'p2d-rake', d: rows }),
      s('path', { class: 'p2d-rake-hi', d: rows, transform: 'translate(0 1.4)' }),
    ]

    ;(o.props ?? []).forEach((p, i) => {
      const { u, v, sc } = project(p.x, p.z)
      const pw = p.w * H * sc * 0.88
      if (p.ring !== false) {
        kids.push(s('ellipse', { class: 'p2d-sand', cx: f1(u), cy: f1(v), rx: f1(pw * 0.56 + 24 * sc), ry: f1((pw * 0.2 + 8 * sc)) }))
        let d = ''
        for (let k = 0; k < 3; k++) {
          d += blob(u, v, pw * 0.52 + (6 + k * 8) * sc, pw * 0.18 + (2.5 + k * 3.2) * sc, seed + i, 0.025, 24)
        }
        kids.push(s('path', { class: 'p2d-ring', d }))
      }
      kids.push(s('ellipse', { class: 'p2d-foot', cx: f1(u), cy: f1(v + 2), rx: f1(pw * 0.44), ry: f1(pw * 0.12) }))
    })

    const n = fl.stones ?? 6
    const rs = clamp(W * 0.038, 16, 46)
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? i / (n - 1) : 0
      const { u: cx, v: cy, sc } = project(0.32 + 0.18 * t + Math.sin(t * Math.PI) * 0.1 + (r() - 0.5) * 0.03, 0.08 + t * 0.68)
      const rx = rs * sc * (0.85 + r() * 0.3), ry = rx * 0.36
      kids.push(wash(blob(cx + rx * 0.25, cy + 2, rx * 1.05, ry, seed + i, 0.12), 0.22, 'p2p-wash p2d-shadow'))
      kids.push(s('path', { class: 'p2d-face', d: blob(cx, cy, rx, ry, seed + i, 0.1, 16) }))
      if (r() < 0.5) kids.push(s('path', { class: 'p2d-moss', d: blob(cx + rx * 0.2, cy + ry * 0.15, rx * 0.28, ry * 0.25, seed + i * 3, 0.25) }))
    }

    if (fl.art) kids.push(...list(fl.art(fg)))

    const floor = h('div', { class: 'p2d-floor' },
      s('svg', { class: 'p2d-floor-art', viewBox: `0 0 ${W} ${H}`, width: W, height: H }, ...kids),
    )
    world.append(floor)

    // Append props sorted far-to-near so nearer props naturally layer cleanly in front
    const order = (o.props ?? []).map((p, i) => ({ p, i })).sort((a, b) => b.p.z - a.p.z)
    for (const { p, i } of order) {
      const { u, v, sc } = project(p.x, p.z)
      const pw = Math.round(p.w * H * sc * 0.88)
      const ph = Math.round(p.h * H * sc * 0.88)
      const elProp = props[i]
      elProp.style.cssText = `left:${f1(u - pw / 2)}px;top:${f1(v - ph)}px;width:${pw}px;height:${ph}px;opacity:${(1 - p.z * 0.28).toFixed(2)}`
      elProp.replaceChildren(s('svg', { viewBox: `${-pw / 2} ${-ph} ${pw} ${ph}`, width: pw, height: ph }, ...list(p.art(pw, ph))))
      floor.append(elProp)
    }
  }
  const offSize = onSize(el, layout)

  // Silky 2D compositor-only parallax (zero 3D perspective re-rasterization!)
  const tgt = { x: 0, y: 0 }, cur = { x: 0, y: 0 }
  const maxShift = Math.max(4, S * 4.5)
  const apply = () => void (world.style.transform = `translate3d(${(-cur.x * maxShift).toFixed(2)}px, ${(-cur.y * maxShift * 0.45).toFixed(2)}px, 0px)`)
  const loop = createLoop(el, (_t, dt) => {
    const f = dt > 0 ? 1 - Math.exp(-dt * 5.5) : 1
    cur.x += (tgt.x - cur.x) * f
    cur.y += (tgt.y - cur.y) * f
    apply()
    return Math.abs(tgt.x - cur.x) + Math.abs(tgt.y - cur.y) > 0.002
  })
  const set = (x: number, y: number) => {
    tgt.x = clamp(x, -1, 1)
    tgt.y = clamp(y, -1, 1)
    if (ctx.reduced) (cur.x = tgt.x), (cur.y = tgt.y), apply()
    else loop.start()
  }
  let rect: DOMRect | null = null
  let drag: { id: number; x: number; y: number; bx: number; by: number } | null = null
  const g0 = { x: NaN, y: NaN }
  const onEnter = () => void (rect = el.getBoundingClientRect())
  const onMove = (e: PointerEvent) => {
    if (drag && e.pointerId === drag.id) return set(drag.bx + ((e.clientX - drag.x) / (rect!.width * 0.35)), drag.by + ((e.clientY - drag.y) / (rect!.height * 0.35)))
    if (e.pointerType !== 'mouse') return
    rect ??= el.getBoundingClientRect()
    set(((e.clientX - rect.left) / rect.width) * 2 - 1, ((e.clientY - rect.top) / rect.height) * 2 - 1)
  }
  const onDown = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') return
    rect = el.getBoundingClientRect()
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, bx: tgt.x, by: tgt.y }
  }
  const onUp = (e: PointerEvent) => {
    if (drag && e.pointerId !== drag.id) return
    drag = null
    set(0, 0)
  }
  const onTilt = (e: DeviceOrientationEvent) => {
    if (e.gamma == null || e.beta == null || drag) return
    if (Number.isNaN(g0.x)) (g0.x = e.gamma), (g0.y = e.beta)
    set((e.gamma - g0.x) / 20, (e.beta - g0.y) / 20)
  }
  let inputs: AbortController | undefined
  function syncMotion() {
    inputs?.abort()
    drag = null
    rect = null
    g0.x = g0.y = NaN
    if (ctx.reduced) {
      loop.stop()
      set(0, 0)
      return
    }
    inputs = new AbortController()
    const options = { signal: inputs.signal }
    el.addEventListener('pointerenter', onEnter, options)
    el.addEventListener('pointermove', onMove, options)
    el.addEventListener('pointerdown', onDown, options)
    el.addEventListener('pointerup', onUp, options)
    el.addEventListener('pointercancel', onUp, options)
    el.addEventListener('pointerleave', onUp, options)
    if (o.gyro) addEventListener('deviceorientation', onTilt, options)
  }
  syncMotion()
  const offMotion = onMotionPreference(syncMotion)
  apply()

  let disposed = false
  const dispose = () => {
    if (disposed) return
    disposed = true
    offSize()
    loop.dispose()
    offMotion()
    inputs?.abort()
    el.remove()
  }
  ctx.onCleanup(dispose)
  return { el, props, set, dispose }
}

/** A ready moonlit garden fallback in crisp lightweight 2D. */
export function nightGarden(): DioramaOpts {
  return {
    seed: 4,
    layers: [
      { depth: 1, art: (g) => moon(g.w * 0.72, g.h * 0.16, Math.min(g.w, g.h) * 0.055, 2) },
      { depth: 0.75, art: (g) => hills(-g.w * 0.2, g.w * 1.2, g.horizon, g.h * 0.28, 21, 0.85, 4) },
      { depth: 0.4, art: (g) => [hills(-g.w * 0.25, g.w * 0.7, g.horizon, g.h * 0.2, 7, 0.45, 2), hills(g.w * 0.5, g.w * 1.25, g.horizon, g.h * 0.15, 9, 0.5, 2)] },
    ],
    props: [
      { x: 0.14, z: 0.12, w: 0.18, h: 0.12, art: (w, h) => stoneArt(w, h, 3) },
      { x: 0.76, z: 0.34, w: 0.11, h: 0.26, art: (_w, h) => toro(0, 0, h, true) },
      { x: 0.56, z: 0.62, w: 0.1, h: 0.06, art: (w, h) => stoneArt(w, h, 7) },
      { x: 0.92, z: 0.48, w: 0.22, h: 0.46, art: (_w, h) => pine(0, 0, h, 9, -1), ring: false },
    ],
  }
}
