import './enso.css'
import { fill, h, s } from '../../core/dom'
import { progress } from '../../core/progress'
import { createLoop } from '../../core/loop'
import { sliced } from '../../core/chunk'
import { onPrefs } from '../../core/prefs'
import { ALL_STATIONS, displayNo } from '../../core/content'
import { blob, clamp, onSize, rng, rock, stableHeight, stoneArt, stroke, type Pt } from '../../ui/part2/ink'
import { guide, type Mark } from '../../ui/part2/guide'
import type { SceneCtx } from '../types'
import { C } from './shell'
import { D2R, clip, dark, dawnSky, f1, f2, g39Defs, grain, idle, mossBed, polyD, readTok, rgba, smoothD, type Tok } from './g39'

const K = C.scenes.enso
const PART2 = Array.from({ length: 21 }, (_, i) => 19 + i)
/** the crane: from a few centimetres above the sand (82°) to almost straight down (12°), in 3 s */
const TH0 = 82, TH1 = 12, CRANE = 3
/** how much of the circle one stroke closes: an ensō stays open */
const SWEEP = 330
/** how far the hand has to turn to close it (audit 39-5: a tilted ellipse turns less than a circle; ~300° is enough) */
const GESTURE = 300

type Lay = { W: number; H: number; R: number; wB: number; U: number; Vf: number; Vn: number; P: number; oy: number; hz0: number; s0: number; yc0: number; yc1: number; gap: number; wide: boolean; ax: number; ay: number }
/** a station's place in the ring (n = its number in the Moon Garden), or one of the garden's own big rocks (n = 0) */
type Spot = { id: number; n: number; u: number; v: number; w: number; seed: number; on: boolean }

/**
 * ★ Scene 5 — the ensō (CRANE, CSS 3D). Dawn over a raked sand garden seen from just above the sand: one stroke of the
 * visitor's own hand (any drag that turns ~330°, or the brush) lays a wet-cored, dry-edged ensō on the sand canvas; the
 * sun flares and the view cranes up to above the garden while a stone rises for every Moon Garden station walked
 * (the rest are raked hollows, an invitation), and the paper counting them is stamped. The ways on (the exam, the
 * toolkit) are left to the station's closing ensō, so the station ends once (audit 39-5). The sand is a canvas baked once in slices (grazing sun: every ridge throws a shadow); the plane, the stones
 * and the camera are transforms only, one createLoop that runs while drawing / craning / turning.
 */
export function ensoScene(ctx: SceneCtx) {
  g39Defs()
  const low = ctx.quality === 'low'
  const still = ctx.reduced || low
  const stable = stableHeight(ctx, [K.insight])
  const nVisited = PART2.filter((id) => progress.isVisited(id)).length
  const nAll = Array.from({ length: 39 }, (_, i) => i + 1).filter((id) => progress.isVisited(id)).length

  const sky = s('svg', { class: 't39e-sky', 'aria-hidden': 'true' })
  // the sand: four canvases in bands down the plane (each one a modest texture to hand over, one after another)
  const tiles = [0, 1, 2, 3].map(() => h('canvas', { class: 't39e-sand', 'aria-hidden': 'true' }))
  const ink = h('canvas', { class: 't39e-ink', 'aria-hidden': 'true' })
  const warm = h('div', { class: 't39e-warm', 'aria-hidden': 'true' })
  const garden = h('div', { class: 't39e-garden', 'aria-hidden': 'true' })
  const stamp = s('svg', { class: 't39e-stamp', viewBox: '-12 -12 24 24', 'aria-hidden': 'true' })
  const paper = h('div', { class: 't39e-paper' }, stamp,
    h('p', null, fill(K.visited, { n: nVisited })), h('p', null, fill(K.visitedAll, { n: nAll })))
  // the stone touched last: its station's number and name, cut in a strip of paper laid beside it
  const tag = h('p', { class: 't39e-tag g39-say', 'aria-live': 'polite' })
  const hits = h('div', { class: 't39e-hits' })
  const exits = h('div', { class: 't39e-exits' }, paper, tag)
  // H2: a faint dotted ring on the sand to brush along (the start's vermilion dot is a guide mark, upright on screen)
  const trace = s('svg', { class: 't39e-trace', 'aria-hidden': 'true' })
  const hint = s('path', { class: 't39e-hint' })
  const plane = h('div', { class: 't39e-plane' }, ...tiles, warm, ink, trace, garden, exits, hits)
  const view = h('div', { class: 't39e-view' }, plane)
  const brush = h('button', { class: 't39e-brush', type: 'button', 'aria-label': K.drawAria, onClick: () => auto() }, brushArt(), h('span', { class: 't39e-brush-say g39-say' }, K.draw))
  const fore = s('svg', { class: 't39e-fore', 'aria-hidden': 'true', preserveAspectRatio: 'none' })
  // morning mist lying on the sand at the horizon, drifting a little (CSS, quality=high only, pauses when idle)
  const mist = h('div', { class: 't39e-mist', 'aria-hidden': 'true' }, h('i'), h('i'))
  // what an ensō is, said once (audit 39-5)
  const legend = h('p', { class: 't39e-legend' }, K.legend)
  const root = h('div', { class: `t39e${still ? ' is-still is-risen is-top' : ''}` }, h('p', { class: 'visually-hidden' }, K.art), sky, mist, view, fore, brush, legend)
  stamp.append(s('rect', { x: -10, y: -10, width: 20, height: 20, rx: 1.5, class: 't39e-stamp-ink', filter: 'url(#ink-rough)' }),
    s('path', { class: 't39e-stamp-cut', d: stroke([[-6, -5], [6, -5]], 1.8, 0.1, 0.1, 0.4) + stroke([[0, -5], [0, 6]], 1.8, 0.1, 0.1, 0.4) + stroke([[-6, 6], [6, 6]], 1.8, 0.1, 0.1, 0.4) }))
  ctx.art.append(root)
  idle(ctx, root)
  ctx.prompt(K.prompt)
  const gd = guide(ctx)
  let startDot: Mark | null = null, moreDot: Mark | null = null

  let L: Lay | null = null
  let T: Tok = readTok()
  let spots: Spot[] = []
  // camera: θ (rotateX), scale and the ring's screen y follow one eased t from the low view (0) to the high one (1)
  let camT = still ? 1 : 0
  let rz = 0, rzT = 0
  let phase: 'idle' | 'draw' | 'auto' | 'crane' | 'done' = 'idle'
  let told = false

  // ── the brush stroke (plane px, origin = the ring's centre) ────────────────────────────────────────────────────────
  // The stroke is kept as its samples along the circle ([progress, dryness]) and redrawn whole each frame it grows: one
  // filled outline for the wet body (smooth edges, no overlapping caps), dry streaks cut along it as long runs, a few
  // bristle lines inside. Never per-segment dabs (they stack into a dotted, stair-stepped edge).
  let sign = 0
  let painted = 0
  let strokes: [number, number][] = [] // [p, dryness] — replayed on theme change
  const g2 = ink.getContext('2d')!
  let kI = 1

  const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)
  function spine(p: number): Pt {
    const { R, gap } = L!
    const a = gap + sign * (15 + p * SWEEP) * D2R
    const rr = R * (1 + 0.012 * Math.sin(p * 7 + 1) + 0.006 * Math.sin(p * 19)) + (p > 0.85 ? (p - 0.85) * R * 0.09 : 0)
    return [Math.cos(a) * rr, Math.sin(a) * rr]
  }
  // the brush presses in, swells, runs out of ink toward the lift (as the shared brushed ensō does)
  const swell = (p: number) => (p < 0.05 ? 0.7 + (p / 0.05) * 0.5 : 1.2 - 0.3 * p) * (p > 0.74 ? Math.max(0.1, 1 - ((p - 0.74) / 0.26) * 0.9) : 1)
  function render() {
    clearInk()
    const n = strokes.length
    if (!L || n < 2) return
    const { wB } = L
    const X: number[] = [], Y: number[] = [], NX: number[] = [], NY: number[] = [], Wd: number[] = [], D: number[] = []
    for (const [p, dry] of strokes) {
      const [x, y] = spine(p)
      X.push(x)
      Y.push(y)
      const a = Math.atan2(y, x)
      NX.push(Math.cos(a))
      NY.push(Math.sin(a))
      const d = Math.max(dry, p > 0.68 ? (p - 0.68) / 0.32 : 0)
      D.push(d)
      // a slow wobble on the half-width: a hand, not a compass
      Wd.push((wB * swell(p) * (1 - 0.3 * dry) * (1 - 0.45 * d) * (1 + 0.05 * Math.sin(p * 31 + 1.3) + 0.03 * Math.sin(p * 77))) / 2)
    }
    const outline = (k: number) => {
      g2.beginPath()
      for (let i = 0; i < n; i++) g2.lineTo(X[i] + NX[i] * Wd[i] * k, Y[i] + NY[i] * Wd[i] * k)
      for (let i = n - 1; i >= 0; i--) g2.lineTo(X[i] - NX[i] * Wd[i] * k * 0.94, Y[i] - NY[i] * Wd[i] * k * 0.94)
      g2.closePath()
    }
    // sumi is black in both themes (the night theme's --ink is the pale ink of its letters, not of a brush)
    const dk = dark()
    g2.fillStyle = dk ? T.wash : T.ink
    // a faint bleed into the sand round the wet body
    if (!low) {
      g2.globalAlpha = 0.08
      outline(1.25)
      g2.fill()
    }
    g2.globalAlpha = 0.93
    outline(1)
    g2.fill()
    // the press at the start: the brush set down, round
    g2.beginPath()
    g2.arc(X[0], Y[0], Wd[0] * 0.98, 0, Math.PI * 2)
    g2.fill()
    g2.globalAlpha = 1
    // flying white: long dry streaks running along the stroke where the brush ran out, each one bristle's gap
    g2.globalCompositeOperation = 'destination-out'
    g2.lineCap = 'round'
    g2.lineJoin = 'round'
    const N = low ? 6 : 11
    for (let k = 0; k < N; k++) {
      const o = (k + 0.5) / N - 0.5
      const load = ((k * 0.618) % 1) * 0.8 + 0.1
      g2.lineWidth = Math.max(0.8, (wB / N) * (0.55 + load * 0.5))
      g2.globalAlpha = 0.75 + load * 0.25
      g2.beginPath()
      let on = false
      for (let i = 0; i < n; i++) {
        const dry = D[i] * 1.05 + 0.2 * Math.sin(strokes[i][0] * (7 + k * 1.7) + k * 2.3) - 0.2
        const gap = dry > load
        const x = X[i] + NX[i] * Wd[i] * 2 * o, y = Y[i] + NY[i] * Wd[i] * 2 * o
        if (gap && !on) g2.moveTo(x, y)
        if (gap) g2.lineTo(x, y)
        on = gap
      }
      g2.stroke()
    }
    g2.globalCompositeOperation = 'source-atop'
    // the hairs: a few lighter lines inside the wet body
    g2.strokeStyle = dk ? T.moon : T.paper
    g2.lineWidth = Math.max(0.6, wB * 0.03)
    for (let k = 0; k < (low ? 2 : 5); k++) {
      const o = (k / 4 - 0.5) * 1.3
      g2.globalAlpha = 0.1 + (k % 2) * 0.06
      g2.beginPath()
      for (let i = 0; i < n; i++) g2.lineTo(X[i] + NX[i] * Wd[i] * o, Y[i] + NY[i] * Wd[i] * o)
      g2.stroke()
    }
    // the wet core still shining where the ink lies thick (the dawn caught on it, sunward side)
    g2.strokeStyle = T.lantern
    g2.lineWidth = Math.max(0.8, wB * 0.07)
    g2.globalAlpha = dk ? 0.28 : 0.18
    g2.beginPath()
    let on = false
    for (let i = 0; i < n; i++) {
      const x = X[i] - NX[i] * Wd[i] * 0.35, y = Y[i] - NY[i] * Wd[i] * 0.35
      if (D[i] < 0.3) (on ? g2.lineTo(x, y) : g2.moveTo(x, y)), (on = true)
      else on = false
    }
    g2.stroke()
    g2.globalCompositeOperation = 'source-over'
    // H4: the stroke is the progress; its head shines while the brush is still on the way
    if (strokes[n - 1][0] < 1) {
      g2.fillStyle = T.lantern
      g2.globalAlpha = 0.9
      g2.beginPath()
      g2.arc(X[n - 1], Y[n - 1], Math.max(3, Wd[n - 1] * 0.42), 0, Math.PI * 2)
      g2.fill()
    }
    g2.globalAlpha = 1
  }
  function paintTo(target: number, dry: number) {
    target = Math.min(1, target)
    if (painted >= target - 1e-6) return
    if (!strokes.length) strokes.push([0, dry])
    while (painted < target - 1e-6) {
      painted = Math.min(target, painted + 1.2 / SWEEP)
      strokes.push([painted, dry])
    }
    render()
    if (painted >= 1 - 1e-6 && (phase === 'draw' || phase === 'auto')) finish()
  }
  function clearInk() {
    g2.setTransform(1, 0, 0, 1, 0, 0)
    g2.clearRect(0, 0, ink.width, ink.height)
    inkOrigin()
  }
  function inkOrigin() {
    const side = ink.width / kI
    g2.setTransform(kI, 0, 0, kI, (side / 2) * kI, (side / 2) * kI)
  }
  const replay = render

  // ── gesture: the total turning of the hand's path is the ensō's progress, wherever and however large it is drawn ──
  let turn = 0, lastDir = NaN, lx = 0, ly = 0, lt = 0
  let dragX = 0, rz0 = 0
  root.addEventListener('pointerdown', (e) => {
    if (e.button || (e.target as Element).closest('a, button')) return
    if (phase === 'done') {
      dragX = e.clientX
      rz0 = rzT
      root.setPointerCapture(e.pointerId)
      root.classList.add('is-turning')
      return
    }
    if (phase !== 'idle' || !L) return
    phase = 'draw'
    // a stroke lifted half way goes on from where it stopped (audit 39-5: lifting the finger never wipes the sand)
    turn = painted > 0 && sign ? sign * painted * GESTURE * D2R : 0
    if (!turn) sign = 0
    else ctx.prompt(K.prompt)
    moreDot?.done()
    moreDot = null
    lastDir = NaN
    lx = e.clientX
    ly = e.clientY
    lt = e.timeStamp
    root.setPointerCapture(e.pointerId)
    root.classList.add('is-drawing')
  })
  root.addEventListener('pointermove', (e) => {
    if (root.classList.contains('is-turning')) {
      rzT = clamp(rz0 + (e.clientX - dragX) * 0.12, -20, 20)
      // reduced motion: the garden turns with the hand, no easing after it
      if (ctx.reduced) (rz = rzT), apply()
      else loop.start()
      return
    }
    if (phase !== 'draw') return
    const dx = e.clientX - lx, dy = e.clientY - ly
    const d = Math.hypot(dx, dy)
    if (d < 5) return
    const dir = Math.atan2(dy, dx)
    if (!Number.isNaN(lastDir)) {
      let dd = dir - lastDir
      if (dd > Math.PI) dd -= Math.PI * 2
      if (dd < -Math.PI) dd += Math.PI * 2
      turn += dd
    }
    const speed = d / Math.max(4, e.timeStamp - lt) // px per ms
    lastDir = dir
    lx = e.clientX
    ly = e.clientY
    lt = e.timeStamp
    if (!sign && Math.abs(turn) > 0.3) (sign = Math.sign(turn)), startDot?.done(), (startDot = null)
    if (sign) paintTo(Math.max(painted, (sign * turn) / (GESTURE * D2R)), clamp((speed - 0.7) / 2.6, 0, 0.75))
  })
  const up = () => {
    root.classList.remove('is-drawing', 'is-turning')
    if (phase !== 'draw') return
    phase = 'idle' // half a stroke stays on the sand; the next touch goes on from its end (H6: say so, and mark the end)
    if (painted > 0.02) {
      ctx.prompt(K.more, 'wrong')
      const end = () => toArt(project(...spine(painted)))
      if (moreDot) moreDot.at(end)
      else moreDot = gd.dot(end, { dir: [-sign, 0.3] })
    }
  }
  root.addEventListener('pointerup', up)
  root.addEventListener('pointercancel', up)

  // H7: left alone 6 s, the brush leans in and a faint 10° of ink shows where the stroke goes next, then fades
  let nudgeT = 0
  const nudge = () => {
    if (phase !== 'idle' || !L || still) return
    const was = sign
    sign ||= 1 // before the first stroke the brush goes the way the dot points
    const pts = Array.from({ length: 6 }, (_, i) => spine(painted + (i / 5) * (10 / SWEEP)))
    sign = was
    hint.setAttribute('d', stroke(pts, L.wB * 0.7, 0.3, 0.4, 0.2))
    root.classList.remove('is-nudge')
    void root.offsetWidth
    root.classList.add('is-nudge')
    clearTimeout(nudgeT)
    nudgeT = window.setTimeout(() => root.classList.remove('is-nudge'), 2600)
  }
  ctx.el.addEventListener('p2:idle', nudge)
  ctx.onCleanup(() => (ctx.el.removeEventListener('p2:idle', nudge), clearTimeout(nudgeT)))

  let autoT = 0
  function auto() {
    if (phase !== 'idle' || !L) return
    strokes = []
    painted = 0
    clearInk()
    sign = 1
    startDot?.done()
    moreDot?.done()
    startDot = moreDot = null
    if (ctx.reduced) {
      phase = 'auto'
      paintTo(1, 0.15)
      return
    }
    phase = 'auto'
    autoT = 0
    loop.start()
  }

  function finish() {
    phase = 'crane'
    root.classList.add('is-drawn')
    startDot?.done()
    moreDot?.done()
    startDot = moreDot = null
    // the brush stays on its rest in the near sand; the rising camera leaves it below the frame
    brush.disabled = true
    brush.setAttribute('aria-hidden', 'true')
    ctx.chime('soft')
    if (still) return (brush.hidden = true), done()
    root.classList.add('is-risen')
    loop.start()
  }
  function done() {
    phase = 'done'
    camT = 1
    apply()
    root.classList.add('is-done')
    paper.classList.add('is-stamped')
    // the stones can be touched now: each says which station it is
    for (const b of hits.children) (b as HTMLButtonElement).tabIndex = 0
    if (!told) {
      told = true
      ctx.insight(K.insight)
      ctx.chime('ok')
    }
  }

  const loop = createLoop(root, (_t, dt) => {
    let busy = false
    if (phase === 'auto') {
      // a calligrapher's pace: a slow press, a quick middle, an unhurried lift
      autoT += dt
      const u = Math.min(1, autoT / 2)
      paintTo(u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2, clamp(Math.sin(u * Math.PI) * 0.7 - 0.1, 0, 1))
      busy = phase === 'auto' || phase === 'crane'
    }
    if (phase === 'crane') {
      camT = Math.min(1, camT + dt / CRANE)
      if (camT >= 1) done()
      else busy = true
    }
    if (phase === 'done' && rz !== rzT) {
      const d = rzT - rz
      rz = Math.abs(d) < 0.02 ? rzT : rz + d * (1 - Math.exp(-dt * 9))
      busy = rz !== rzT
    }
    apply()
    return busy
  })
  ctx.onCleanup(() => loop.dispose())

  // ── camera ────────────────────────────────────────────────────────────────────────────────────────────────────────
  function apply() {
    if (!L) return
    const { P, oy, hz0, s0, yc0, yc1, H } = L
    const e = ease(camT)
    const th = TH0 + (TH1 - TH0) * e
    const sc = s0 + (1 - s0) * e
    const yc = yc0 + (yc1 - yc0) * e
    plane.style.transform = `translate3d(0px,${f2((yc - oy) / sc)}px,${f2(P * (1 - 1 / sc))}px) rotateX(${f2(th)}deg) rotateZ(${f2(rz)}deg)`
    const hz = oy - P / Math.tan(th * D2R)
    sky.style.transform = `translateY(${f1(hz - hz0)}px)`
    mist.style.transform = `translateY(${f1(hz - hz0)}px)`
    if (th < 50 !== root.classList.contains('is-top')) root.classList.toggle('is-top', th < 50)
    if (!still) {
      fore.style.transform = brush.style.transform = `translateY(${f1(e * H * 0.45)}px)`
      fore.style.opacity = brush.style.opacity = f2(clamp(1 - e * 1.6, 0, 1))
    }
  }
  /** where a point of the sand (plane px from the ring's centre) is on screen now (root px) */
  function project(u: number, v: number, t = camT, z = rz): Pt {
    const { P, oy, s0, yc0, yc1, W } = L!
    const e = ease(t)
    const th = (TH0 + (TH1 - TH0) * e) * D2R, sc = s0 + (1 - s0) * e, yc = yc0 + (yc1 - yc0) * e
    const c = Math.cos(z * D2R), sz = Math.sin(z * D2R)
    const x = u * c - v * sz, y = u * sz + v * c
    const k = P / (P - (P * (1 - 1 / sc) + y * Math.sin(th)))
    return [W / 2 + x * k, oy + (y * Math.cos(th) + (yc - oy) / sc) * k]
  }
  const toArt = ([x, y]: Pt): Pt => [x - L!.ax, y - L!.ay]

  // ── layout, sprites, the baked sand ─────────────────────────────────────────────────────────────────────────────
  let job: { cancel(): void } | null = null
  let first = true
  let paintSky = () => {}
  function layout() {
    // the scene runs full-bleed: out to the screen's sides and up under the header (the sky continues there)
    const Ha = stable(ctx.art.clientHeight)
    if (ctx.art.clientWidth < 60 || Ha < 60) return
    // the root runs full-bleed: out to the screen's sides, up under the header, a little down behind the foot
    const W = root.clientWidth, H = root.clientHeight, T0 = H - ctx.art.clientHeight - 24
    const wide = W > Ha * 1.1
    const R = Math.round(Math.min(Ha * (wide ? 0.36 : 0.27), W * (wide ? 0.4 : 0.33)))
    const wB = Math.max(13, R * 0.15)
    const hz0 = T0 + Ha * (wide ? 0.34 : 0.3)
    // the low view: the camera down near the sand and close, the ring half the frame's width (a phone: all of it) in its
    // lower third; the high view: the ring round the frame's middle
    const yc1 = T0 + Ha * (wide ? 0.47 : 0.41), yc0 = T0 + Ha * (wide ? 0.72 : 0.6)
    const s0 = clamp((W * (wide ? 0.44 : 0.8)) / (2 * R), 0.4, 2.2)
    const U = Math.round((W / 2) * 1.12 + 40 + (wide ? 0 : 60)), Vf = Math.round(Math.max(R * 2.8, yc1 + 80))
    let Vn = Math.round(Math.max(H - yc1 + 70, R * 1.5))
    // a lens long enough that the near sand reaches the frame's foot before it reaches the lens
    const sn = Math.sin(TH0 * D2R), cs = Math.cos(TH0 * D2R)
    let P = clamp(Math.max(W, H) * 0.6, 600, 900), oy = 0
    for (let k = 0; k < 40; k++, P *= 1.08) {
      oy = hz0 + P / Math.tan(TH0 * D2R)
      const tz = P * (1 - 1 / s0), ty = (yc0 - oy) / s0
      let v = 0
      for (; v < 6000; v += 8) {
        const Z = tz + v * sn
        if (Z > P - 80) { v = -1; break }
        if (oy + (ty + v * cs) * (P / (P - Z)) > H + 16) break
      }
      if (v > 0 && v < 6000) {
        Vn = Math.max(Vn, Math.round(v + 24))
        break
      }
    }
    L = { W, H, R, wB, U, Vf, Vn, P, oy, hz0, s0, yc0, yc1, gap: (wide ? -35 : 70) * D2R, wide, ax: (W - ctx.art.clientWidth) / 2, ay: T0 }
    Object.assign(view.style, { perspective: `${f1(P)}px`, perspectiveOrigin: `50% ${f1(oy)}px` })
    Object.assign(plane.style, { left: `${f1(W / 2 - U)}px`, top: `${f1(oy - Vf)}px`, width: `${2 * U}px`, height: `${Vf + Vn}px`, transformOrigin: `${U}px ${Vf}px` })
    const r = rng(3990)
    const Rin = R - wB * 0.9 - R * 0.1
    spots = PART2.map((id, i) => {
      const a = i * 2.39996 + 0.9, rr = Rin * Math.sqrt((i + 0.7) / 21.7)
      return { id, n: i + 1, u: Math.cos(a) * rr, v: Math.sin(a) * rr * (1 + (r() - 0.5) * 0.08), w: R * (0.13 + r() * 0.08), seed: id * 13, on: progress.isVisited(id) }
    })
    // the garden's own rocks outside the ring, a group on the left (the paper lies on the right): a counterweight
    const gx = wide ? -1 : 0.47, gy = wide ? -0.35 : -1.62
    spots.push(...([[0, 0, 0.5, 71], [0.36, 0.3, 0.3, 72], [-0.3, 0.38, 0.2, 73]] as const).map(([du, dv, k, seed]) => (
      { id: -seed, n: 0, u: R * (gx * 1.72 + du * (wide ? 1 : 0.8)), v: R * (gy + dv), w: R * k * (wide ? 1 : 0.8), seed: seed * 53, on: true })))
    // the brush on its rest: in the near sand just off the ring's right front (a phone: under the ring)
    const bw = wide ? 230 : clamp(W * .38, 110, 190)
    const a0 = L.gap + 15 * D2R
    const sy = project(Math.cos(a0) * R, Math.sin(a0) * R, 0, 0)[1]
    let [bx, by] = project(wide ? R * 1.05 : R * 0.22, wide ? R * 0.75 : R * 1.5, 0, 0)
    // never over the start dot: the first touch there must land on the sand, not on the brush
    if (!wide) by = Math.max(by, sy + 52 + bw * 0.3)
    const brushTop = Math.min(by - bw * .3, T0 + Ha - bw * .45 - 24)
    Object.assign(brush.style, { left: `${f1(bx - bw * .5)}px`, top: `${f1(brushTop)}px`, width: `${bw}px` })
    Object.assign(mist.style, { top: `${f1(hz0 - Ha * 0.08)}px`, height: `${f1(Ha * 0.16)}px` })
    sky.setAttribute('viewBox', `0 0 ${f1(W)} ${f1(H)}`)
    Object.assign(sky.style, { width: `${W}px`, height: `${H}px` })
    paintSky = () => {
    const hh = Math.min(Ha * 0.15, 120)
    sky.replaceChildren(...dawnSky(W, H, hz0, W * 0.62, 3946, { moon: wide ? [W * 0.16, T0 + Math.max(24, (hz0 - T0) * 0.32)] : [W * 0.12, T0 + (hz0 - T0) * 0.62], hillH: hh, sunY: hz0 - hh * 0.42 }), ...ground(W, H, hz0))
    if (!still) {
      fore.setAttribute('viewBox', `0 0 ${f1(W)} ${f1(H)}`)
      const sw = clamp(W * 0.26, 140, 380)
      // two rocks close to the lens, against the low sun: granite with moss on their crowns, the sun along their tops
      const near = (x: number, y: number, w: number, hh: number, seed: number) => {
        const { top, d } = rock(w, hh, seed)
        const [cid, cp] = clip(d)
        const n = top.length
        return s('g', { transform: `translate(${f1(x)} ${f1(y)})` },
          cp,
          stoneArt(w, hh, seed, 'p2-stone t39e-near'),
          s('path', { class: 't39e-near-veil', d }),
          s('path', { class: 't39e-moss', d: blob(-w * 0.12, -hh * 0.9, w * 0.3, hh * 0.16, seed, 0.3, 14) + blob(w * 0.12, -hh * 0.8, w * 0.16, hh * 0.1, seed + 1, 0.35, 10), 'clip-path': `url(#${cid})` }),
          s('path', { class: 't39e-fore-rim', d: stroke(top.slice(Math.floor(n * 0.3), n - 3), Math.max(2, w * 0.014), 0.2, 0.3, 0.2) }))
      }
      fore.replaceChildren(
        near(sw * 0.18, H + sw * 0.1, sw * 1.05, sw * 0.5, 3997),
        mossBed(sw * 0.5, H - sw * 0.06, sw * 0.4, sw * 0.07, 3998),
        near(W - sw * 0.1, H + sw * 0.14, sw * 0.74, sw * 0.4, 3999))
    }
    }
    placeExits()
    // canvases: the sand over the whole plane, the ink over the ring only (sharper)
    const kS = low ? 0.7 : Math.min(devicePixelRatio || 1, 1.25)
    const bandH = (Vf + Vn) / tiles.length
    tiles.forEach((cv, i) => {
      cv.width = Math.round(2 * U * kS)
      cv.height = Math.ceil(bandH * kS)
      Object.assign(cv.style, { width: `${2 * U}px`, height: `${f1(bandH + 0.5)}px`, top: `${f1(i * bandH)}px` })
    })
    const side = Math.ceil(2 * (R + wB * 1.6))
    kI = low ? 1 : Math.min(devicePixelRatio || 1, 2)
    ink.width = ink.height = Math.round(side * kI)
    Object.assign(ink.style, { width: `${side}px`, height: `${side}px`, left: `${U - side / 2}px`, top: `${Vf - side / 2}px` })
    // the dotted ring to follow and the dot where the stroke starts (clockwise from the ensō's mouth, as the brush does)
    trace.setAttribute('viewBox', `${f1(-side / 2)} ${f1(-side / 2)} ${side} ${side}`)
    Object.assign(trace.style, { width: `${side}px`, height: `${side}px`, left: `${U - side / 2}px`, top: `${Vf - side / 2}px` })
    trace.replaceChildren(
      s('circle', { class: 't39e-trace-ring', r: f1(R), 'stroke-width': f1(Math.max(2, wB * 0.18)), 'stroke-dasharray': `${f1(wB * 0.25)} ${f1(wB * 0.9)}` }), hint)
    // H1: the vermilion dot (upright on screen, not lying flat in the sand) where the stroke starts
    const start = () => toArt(project(Math.cos(a0) * R, Math.sin(a0) * R))
    if (phase === 'idle' && !painted) startDot ? startDot.at(start) : (startDot = gd.dot(start, { dir: [-1, 0.25] }))
    else if (moreDot) moreDot.at(() => toArt(project(...spine(painted))))
    inkOrigin()
    replay()
    job?.cancel()
    const steps = build(kS)
    job = sliced(steps, { sync: ctx.reduced || !first })
    first = false
    apply()
  }

  function* build(kS: number): Generator {
    paintSky()
    yield
    // standing cut-outs one by one (each rises on its own); the stones from above and their shadows share two flat layers
    const sprites: HTMLElement[] = []
    const shades: SVGElement[] = [], tops: SVGElement[] = []
    const btns: HTMLButtonElement[] = []
    let order = 0
    const nOn = spots.filter((p) => p.on && p.n).length || 1
    for (const p of spots) {
      if (!p.on) continue
      // the garden's own rocks stand from the start; a station's stone rises as the camera climbs
      const d = p.n ? `--d:${(0.25 + (order++ / nOn) * CRANE * 0.72).toFixed(2)}s` : ''
      sprites.push(standing(p, d))
      const [sh, st] = lying(p)
      shades.push(sh)
      tops.push(st)
      if (p.n) btns.push(hit(p))
      if (order % 6 === 0) yield
    }
    const { U, Vf, Vn } = L!
    const flat = (cls: string, kids: SVGElement[]) => s('svg', { class: cls, viewBox: `${-U} ${-Vf} ${2 * U} ${Vf + Vn}`, style: `width:${2 * U}px;height:${Vf + Vn}px`, 'aria-hidden': 'true' }, ...kids)
    garden.replaceChildren(flat('t39e-shades', shades), flat('t39e-tops', tops), ...sprites)
    hits.replaceChildren(...btns)
    yield
    yield* bake(kS)
  }

  // the visited stations: a cut-out standing on the sand (the low view), a stone seen from above and its long shadow
  function standing(p: Spot, d: string) {
    const bw = p.w, bh = p.w * (0.62 + ((p.seed * 0.37) % 0.3))
    const { top, d: rd } = rock(bw, bh, p.seed)
    const [cid, cp] = clip(rd)
    const n = top.length
    const moss = !p.n || p.id % 3 === 0
    const art = s('svg', { viewBox: `${f1(-bw * 0.7)} ${f1(-bh * 1.25)} ${f1(bw * 1.4)} ${f1(bh * 1.25)}`, 'aria-hidden': 'true' },
      cp, stoneArt(bw, bh, p.seed),
      moss ? s('path', { class: 't39e-moss', d: blob(-bw * 0.08, -bh * 0.95, bw * 0.32, bh * 0.16, p.seed, 0.3, 12), 'clip-path': `url(#${cid})` }) : null,
      s('path', { class: 't39e-sunrim', d: stroke(top.slice(Math.floor(n * 0.25), Math.floor(n * 0.85)), Math.max(1.2, bw * 0.04), 0.3, 0.3, 0.1) }))
    return h('div', { class: `t39e-up${p.n ? '' : ' is-rock'}`, style: `${d};left:${f1(L!.U + p.u - bw * 0.7)}px;top:${f1(L!.Vf + p.v - bh * 1.25)}px;width:${f1(bw * 1.4)}px;height:${f1(bh * 1.25)}px` }, art)
  }
  function lying(p: Spot): [SVGElement, SVGElement] {
    const w = p.w, q = rng(p.seed)
    // granite from above, each its own: a long or a squat block, a few broken corners or worn round (never an oval)
    const nC = 6 + Math.floor(q() * 4)
    const a0 = q() * Math.PI, long = 0.66 + q() * 0.34, turn = q() * Math.PI
    const pts: Pt[] = Array.from({ length: nC }, (_, i) => {
      const a = a0 + (i / nC) * Math.PI * 2 + (q() - 0.5) * 0.5
      const rr = w * 0.5 * (0.74 + q() * 0.34)
      const x = Math.cos(a) * rr, y = Math.sin(a) * rr * long
      return [x * Math.cos(turn) - y * Math.sin(turn), (x * Math.sin(turn) + y * Math.cos(turn)) * 0.9]
    })
    const worn = p.seed % 3 === 0
    const shape = (ps: Pt[]) => (worn ? smoothD(ps) : polyD(ps) + 'Z')
    const outline = shape(pts)
    // the top face: the outline drawn in toward the sun (far, a little right), a shade of the flank left showing
    const face = shape(pts.map(([x, y]) => [x * 0.8 + w * 0.03, y * 0.76 - w * 0.06] as Pt))
    let speck = ''
    for (let i = 0; i < 9; i++) speck += blob((q() - 0.5) * w * 0.6, (q() - 0.6) * w * 0.5, 0.6 + q() * 1.2, 0.5 + q(), p.seed + i, 0.3, 6)
    const at = `translate(${f1(p.u)} ${f1(p.v)})`
    // its long shadow raked across the sand away from the low sun: the outline swept toward the viewer, a little left
    const [sx, sy] = [-w * 0.95, w * 2.3]
    const sweep = [0, 0.2, 0.4, 0.6, 0.8, 1].map((k) => polyD(pts.map(([x, y]) => [x + sx * k, y + sy * k] as Pt)) + 'Z').join('')
    const sid = `t39e-sh${p.id}`
    const shadow = s('g', { transform: at },
      s('defs', null, s('linearGradient', { id: sid, gradientUnits: 'userSpaceOnUse', x1: 0, y1: 0, x2: f1(sx), y2: f1(sy) },
        s('stop', { offset: 0, style: 'stop-color:var(--umbra);stop-opacity:.5' }),
        s('stop', { offset: 0.5, style: 'stop-color:var(--umbra);stop-opacity:.2' }),
        s('stop', { offset: 1, style: 'stop-color:var(--umbra);stop-opacity:0' }))),
      s('path', { d: sweep, fill: `url(#${sid})` }))
    // the edges that face the sun catch it (warm, thin); the rest stays matte
    let lit = ''
    for (let i = 0; i < nC; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % nC]
      const nx = y1 - y0, ny = -(x1 - x0)
      if ((nx * 0.4 - ny * 0.92) / (Math.hypot(nx, ny) || 1) > 0.3) lit += stroke([[x0, y0], [x1, y1]], Math.max(0.9, w * 0.035), 0.15, 0.15, 0.3)
    }
    const moss = !p.n || p.id % 3 === 0
    const mx = (q() - 0.5) * w * 0.3 - w * 0.08, my = (q() - 0.2) * w * 0.2
    // the station's number cut small into the face: a dark cut with the sunlit lip below it
    const num = p.n ? String(p.n).padStart(2, '0') : ''
    const fs = f1(Math.max(9, w * 0.26))
    const stone = s('g', { transform: at, class: `t39e-st t39e-tone${p.seed % 3}` },
      s('path', { class: 't39e-top-side', d: outline, filter: 'url(#ink-rough)' }),
      s('path', { class: 't39e-top-face', d: face }),
      s('path', { class: 't39e-top-speck', d: speck }),
      s('path', { class: 't39e-top-lit', d: lit }),
      moss ? s('path', { class: 't39e-moss', d: blob(mx, my, w * 0.2, w * 0.13, p.seed + 1, 0.35, 12) + blob(mx + w * 0.12, my + w * 0.06, w * 0.08, w * 0.06, p.seed + 2, 0.4, 9) }) : null,
      num ? s('text', { class: 't39e-num-lip', x: f1(w * 0.04), y: f1(-w * 0.02 + 0.8), 'font-size': fs }, num) : null,
      num ? s('text', { class: 't39e-num', x: f1(w * 0.04), y: f1(-w * 0.02), 'font-size': fs }, num) : null)
    return [shadow, stone]
  }

  /** a station's stone answers a touch (≥ 44 px): its number and name on a strip of paper beside it */
  function hit(p: Spot) {
    const st = ALL_STATIONS.find((x) => x.id === p.id)
    const say = `${displayNo(p.id)} · ${st?.title ?? ''}`
    const sz = Math.max(44, p.w * 1.1)
    const show = () => {
      tag.textContent = say
      const { R } = L!
      // beside the stone on the side away from the ring's edge, so the strip stays inside the ring
      const right = p.u < 0
      Object.assign(tag.style, { left: `${f1(L!.U + p.u + (right ? p.w * 0.62 : -p.w * 0.62))}px`, top: `${f1(L!.Vf + p.v)}px`, translate: right ? '0 -50%' : '-100% -50%', maxWidth: `${f1(R * 0.9)}px` })
      tag.classList.remove('on')
      void tag.offsetWidth
      tag.classList.add('on')
      for (const b of hits.children) b.setAttribute('aria-pressed', String(b === btn))
    }
    const btn = h('button', { class: 't39e-hit', type: 'button', tabindex: '-1', 'aria-label': say, 'aria-pressed': 'false', onClick: show,
      style: `left:${f1(L!.U + p.u - sz / 2)}px;top:${f1(L!.Vf + p.v - sz / 2)}px;width:${f1(sz)}px;height:${f1(sz)}px` }) as HTMLButtonElement
    return btn
  }

  // the paper counting the stations, just outside the ensō's mouth
  function placeExits() {
    const { R, wB, wide, W } = L!
    // outside the ring: on the sand to its right (a phone: below it, by the ensō's open mouth), never over the stroke
    const pw = Math.round(wide ? clamp(R * 1.1, 250, 290) : Math.min(W - 140, 214))
    paper.style.width = `${pw}px`
    const [px, py] = wide ? [R + wB * 1.4 + 56, -R * 0.44] : [-pw / 2 + 30, R + wB * 1.3 + 16]
    Object.assign(paper.style, { left: `${f1(L!.U + px)}px`, top: `${f1(L!.Vf + py)}px` })
  }

  /** the sun's road on the lake: broken ripples of light under the sun, widening and fading toward the viewer, three
   *  bands of falling strength (never brighter than the disc) */
  function glitter(x: number, hz: number, depth: number, W: number): SVGElement[] {
    const r = rng(3947)
    const d = ['', '', '']
    const N = 22
    for (let i = 0; i < N; i++) {
      const k = i / N, y = hz + 3 + depth * k ** 1.25
      const spread = W * (0.01 + 0.045 * k)
      for (let j = 0; j < 2 + Math.round(k * 4); j++) {
        const cx = x + (r() - 0.5) * 2 * spread * (0.3 + r() * 0.7), L = 3 + r() * (6 + k * 18)
        d[Math.min(2, Math.floor(k * 3))] += stroke([[cx - L / 2, y], [cx, y + (r() - 0.5) * 0.8], [cx + L / 2, y]], 0.8 + r() * (1 + k), 0.3, 0.3, 0.2)
      }
    }
    return d.map((dd, i) => s('path', { class: `t39e-glint t39e-glint${i}`, d: dd }))
  }

  /** the far sand under the sky (the plane covers the near part): sand, receding rake lines, the sun's path on it */
  function ground(W: number, H: number, hz: number): SVGElement[] {
    // between the horizon and the near sand: only morning haze thinning toward the viewer (no ruled lines)
    return [
      s('rect', { class: 't39e-ground', x: -2, y: f1(hz), width: f1(W + 4), height: f1(H * 4) }),
      s('defs', null, s('linearGradient', { id: 't39e-hazeg', x1: 0, y1: 0, x2: 0, y2: 1 },
        s('stop', { offset: 0, style: 'stop-color:var(--mist);stop-opacity:var(--mist-a)' }),
        s('stop', { offset: 0.5, style: 'stop-color:var(--mist);stop-opacity:calc(var(--mist-a) * 0.35)' }),
        s('stop', { offset: 1, style: 'stop-color:var(--mist);stop-opacity:0' }))),
      s('rect', { class: 't39e-haze', x: -2, y: f1(hz - 4), width: f1(W + 4), height: f1((H - hz) * 0.7), fill: 'url(#t39e-hazeg)' }),
      ...glitter(W * 0.62, hz, (H - hz) * 0.18, W),
      s('rect', { class: 't39e-horizon', x: -2, y: f1(hz - 3), width: f1(W + 4), height: 8, fill: 'url(#g39-fog)' }),
    ]
  }

  // the raked sand under a grazing sun (from the far side): every groove a shadowed ridge, rings round the garden and
  // its stones, hollows where a station waits; the plane's edges fade into the paper
  function* bake(k: number): Generator {
    const { U, Vf, Vn, R, wB } = L!
    const dk = dark()
    const gap = clamp(R * 0.045, 6, 11)
    const Rz = R + wB * 1.1
    // the grooves go into a few paths (bands of rows, the rings, the spots' rings) so each stroke pass stays a short slice
    const paths: Path2D[] = []
    let path = new Path2D()
    let count = 0
    const poly = (pts: Pt[]) => {
      if (pts.length < 2) return
      path.moveTo(pts[0][0], pts[0][1])
      for (let i = 1; i < pts.length; i++) path.lineTo(pts[i][0], pts[i][1])
      count += pts.length
      if (count > 2600) (paths.push(path), (path = new Path2D()), (count = 0))
    }
    // straight rows outside the garden, stopping at its circle
    const holes = [[0, 0, Rz], ...spots.filter((p) => !p.n).map((p) => [p.u, p.v, p.w * 0.5 + gap * 0.8])]
    let n = 0
    for (let v = -Vf + gap; v < Vn; v += gap) {
      // a hand rake: the rows breathe a little
      const wob = (x: number) => v + Math.sin(x * 0.009 + v * 0.07) * 1.8 + Math.sin(x * 0.023 + v * 0.31) * 0.7
      const row = (x0: number, x1: number) => {
        const pts: Pt[] = []
        for (let x = x0; x <= x1; x += 36) pts.push([x, wob(x)])
        pts.push([x1, wob(x1)])
        poly(pts)
      }
      // the rows part round the ring and round each rock outside it (their own rings close the gap)
      let x0 = -U
      const cut = holes.filter(([, cv, cr]) => Math.abs(v - cv) < cr).map(([cu, cv, cr]) => {
        const dx = Math.sqrt(cr * cr - (v - cv) ** 2)
        return [cu - dx, cu + dx]
      }).sort((a, b) => a[0] - b[0])
      for (const [a, b] of cut) {
        if (a > x0) row(x0, a)
        x0 = Math.max(x0, b)
      }
      if (x0 < U) row(x0, U)
      if (++n % 40 === 0) yield
    }
    yield
    // concentric rings inside, broken round each spot; small rings round the spots
    const near = spots.map((p) => [p.u, p.v, (p.w * 0.5 + gap * 2.3) ** 2])
    const away = (x: number, y: number) => {
      for (const [u, v, r2] of near) if ((x - u) ** 2 + (y - v) ** 2 < r2) return false
      return true
    }
    for (let rr = Rz - gap * 0.5; rr > gap * 1.5; rr -= gap) {
      const N = Math.max(24, Math.round((rr * Math.PI * 2) / 7))
      let run: Pt[] = []
      for (let i = 0; i <= N; i++) {
        const a = (i / N) * Math.PI * 2
        const x = Math.cos(a) * rr, y = Math.sin(a) * rr
        if (away(x, y)) run.push([x, y])
        else (poly(run), (run = []))
      }
      poly(run)
      if (++n % 6 === 0) yield
    }
    paths.push(path)
    // the rings raked round each stone: their own, deeper grooves
    const rings = new Path2D()
    for (const p of spots) {
      const gapTo = Math.min(...spots.map((q) => (q === p ? 1e9 : Math.hypot(q.u - p.u, q.v - p.v) - q.w * 0.5)))
      for (const m of !p.n ? [0.8, 1.8, 2.8] : gapTo > p.w * 0.5 + gap * 3.6 ? [0.75, 1.75] : [0.75]) {
        const rr = p.w * 0.5 + gap * m
        const N = Math.max(16, Math.round((rr * Math.PI * 2) / 6))
        for (let i = 0; i <= N; i++) {
          const x = p.u + Math.cos((i / N) * Math.PI * 2) * rr, y = p.v + Math.sin((i / N) * Math.PI * 2) * rr * 0.98
          if (i) rings.lineTo(x, y)
          else rings.moveTo(x, y)
        }
      }
    }
    yield
    // each tile is painted (and so handed to the compositor) in its own slices
    const bandH = (Vf + Vn) / tiles.length
    for (const [ti, cv] of tiles.entries()) {
      const g = cv.getContext('2d')!
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.globalCompositeOperation = 'source-over'
      g.globalAlpha = 1
      g.clearRect(0, 0, cv.width, cv.height)
      g.setTransform(k, 0, 0, k, U * k, (Vf - ti * bandH) * k)
      g.fillStyle = T.paper2
      g.fillRect(-U, -Vf, 2 * U, Vf + Vn)
      const lit = g.createLinearGradient(0, -Vf, 0, Vn)
      lit.addColorStop(0, rgba(T.dawn, dk ? 0.9 : 0.85))
      lit.addColorStop(0.55, rgba(T.dawn, dk ? 0.35 : 0.25))
      lit.addColorStop(1, rgba(T.dawn, 0))
      g.fillStyle = lit
      g.fillRect(-U, -Vf, 2 * U, Vf + Vn)
      g.globalAlpha = dk ? 0.08 : 0.06
      g.fillStyle = g.createPattern(grain(), 'repeat')!
      g.fillRect(-U, -Vf, 2 * U, Vf + Vn)
      g.globalAlpha = 1
      // the grooves: a long soft shadow toward the viewer, a sunlit lip toward the sun, the groove itself
      g.lineJoin = 'round'
      g.lineCap = 'round'
      const pass = (dy: number, color: string | CanvasGradient, alpha: number, w: number) => {
        g.save()
        g.translate(0, dy)
        g.strokeStyle = color
        g.globalAlpha = alpha
        g.lineWidth = w
        return (p: Path2D) => g.stroke(p)
      }
      // the low sun from the far right: every crest catches it, brighter toward the sun (nắng sượt), its groove's
      // shadow long toward the viewer
      const crest = g.createLinearGradient(-U, 0, U, 0)
      crest.addColorStop(0, rgba(dk ? T.lantern : '#ffffff', dk ? 0.05 : 0.3))
      crest.addColorStop(0.6, rgba(dk ? T.lantern : '#ffffff', dk ? 0.22 : 0.7))
      crest.addColorStop(1, rgba(dk ? T.lantern : '#ffffff', dk ? 0.34 : 0.9))
      for (const p of paths) {
        pass(gap * 0.34, T.umbra, dk ? 0.4 : 0.13, gap * 0.5)(p)
        g.restore()
        yield
        pass(-gap * 0.2, crest, 1, gap * 0.2)(p)
        g.restore()
        pass(0, T.rake, dk ? 0.7 : 0.55, gap * 0.14)(p)
        g.restore()
        yield
      }
      // the rings round the stones, cut deeper: a wider shadow, a brighter lip, a darker groove
      pass(gap * 0.32, T.umbra, dk ? 0.6 : 0.24, gap * 0.55)(rings)
      g.restore()
      pass(-gap * 0.24, dk ? T.moon : '#fff', dk ? 0.16 : 0.9, gap * 0.26)(rings)
      g.restore()
      pass(0, T.rake, dk ? 0.85 : 0.8, gap * 0.2)(rings)
      g.restore()
      g.globalAlpha = 1
      // hollows where a station still waits: a shaded far wall, a sunlit near lip
      for (const p of spots) {
        if (p.on || !p.n) continue
        const rs = p.w * 0.42
        g.fillStyle = T.umbra
        g.globalAlpha = dk ? 0.5 : 0.16
        g.beginPath()
        g.ellipse(p.u, p.v - rs * 0.1, rs, rs * 0.94, 0, 0, Math.PI * 2)
        g.fill()
        g.fillStyle = T.paper2
        g.globalAlpha = dk ? 0.85 : 0.9
        g.beginPath()
        g.ellipse(p.u, p.v + rs * 0.16, rs * 0.86, rs * 0.8, 0, 0, Math.PI * 2)
        g.fill()
        g.strokeStyle = dk ? T.moon : '#fff'
        g.globalAlpha = dk ? 0.16 : 0.8
        g.lineWidth = 1.4
        g.beginPath()
        g.ellipse(p.u, p.v, rs * 0.95, rs * 0.9, 0, 0.25, Math.PI - 0.25)
        g.stroke()
      }
      // a few beds of moss inside the ring
      g.fillStyle = T.mossB
      const mr = rng(3991)
      for (let i = 0; i < 4; i++) {
        const a = mr() * Math.PI * 2, rr = R * (0.35 + mr() * 0.45)
        g.globalAlpha = dk ? 0.5 : 0.22
        g.fill(new Path2D(blob(Math.cos(a) * rr, Math.sin(a) * rr, R * (0.08 + mr() * 0.06), R * (0.05 + mr() * 0.03), 3992 + i, 0.3, 16)))
      }
      g.globalAlpha = 1
      // the low sun: warm where it comes from (far, right), the raking light falling off across the garden, a vignette
      const warmG = g.createRadialGradient(U * 0.35, -Vf * 0.9, 0, U * 0.35, -Vf * 0.9, Math.max(U, Vf) * 1.5)
      warmG.addColorStop(0, rgba(T.lantern, dk ? 0.3 : 0.34))
      warmG.addColorStop(0.45, rgba(T.lantern, dk ? 0.1 : 0.12))
      warmG.addColorStop(1, rgba(T.lantern, 0))
      g.fillStyle = warmG
      g.fillRect(-U, -Vf, 2 * U, Vf + Vn)
      const fall = g.createLinearGradient(U * 0.4, -Vf * 0.6, -U * 0.5, Vn)
      fall.addColorStop(0, rgba(T.umbra, 0))
      fall.addColorStop(1, rgba(T.umbra, dk ? 0.3 : 0.14))
      g.fillStyle = fall
      g.fillRect(-U, -Vf, 2 * U, Vf + Vn)
      const vig = g.createRadialGradient(0, 0, R * 1.1, 0, 0, Math.max(U, Vn, R * 2.4))
      vig.addColorStop(0, rgba(T.umbra, 0))
      vig.addColorStop(1, rgba(T.umbra, dk ? 0.36 : 0.24))
      g.fillStyle = vig
      g.fillRect(-U, -Vf, 2 * U, Vf + Vn)
      yield
      // the plane's edges melt into the paper (the far edge longest, it meets the horizon in the low view)
      g.globalCompositeOperation = 'destination-out'
      const edge = (x0: number, y0: number, x1: number, y1: number, rx: number, ry: number, rw: number, rh: number) => {
        const gr = g.createLinearGradient(x0, y0, x1, y1)
        gr.addColorStop(0, 'rgba(0,0,0,1)')
        gr.addColorStop(1, 'rgba(0,0,0,0)')
        g.fillStyle = gr
        g.fillRect(rx, ry, rw, rh)
      }
      const fx = Math.min(140, U * 0.25), ff = Vf * 0.32, fn = Math.min(60, Vn * 0.2)
      edge(-U, 0, -U + fx, 0, -U, -Vf, fx, Vf + Vn)
      edge(U, 0, U - fx, 0, U - fx, -Vf, fx, Vf + Vn)
      edge(0, -Vf, 0, -Vf + ff, -U, -Vf, 2 * U, ff)
      edge(0, Vn, 0, Vn - fn, -U, Vn - fn, 2 * U, fn)
      g.globalCompositeOperation = 'source-over'
      yield
    }
  }

  ctx.onCleanup(onSize(ctx.art, layout))
  ctx.onCleanup(onPrefs(() => {
    const t = readTok()
    if (!L || (t.paper2 === T.paper2 && t.ink === T.ink)) return
    T = t
    job?.cancel()
    job = sliced(bake(tiles[0].width / (2 * L.U)), { sync: true })
    replay()
  }))
  ctx.onCleanup(() => job?.cancel())
}


/** The brush on its rest, ready: a bamboo handle, a wet black tip, a small river stone under it. */
function brushArt() {
  return s('svg', { class: 't39e-brush-art', viewBox: '0 0 120 54', 'aria-hidden': 'true' },
    s('ellipse', { cx: 62, cy: 46, rx: 54, ry: 6, class: 't39e-brush-sh' }),
    s('path', { class: 't39e-rest', d: blob(70, 40, 13, 7, 3996, 0.15, 12), fill: 'url(#p2-rock)', filter: 'url(#ink-rough)' }),
    s('path', { class: 't39e-handle', d: stroke([[8, 44], [60, 30], [100, 19]], 5.4, 0.02, 0.02, 0.9) }),
    s('path', { class: 't39e-node', d: stroke([[37, 34], [38, 39]], 1.6, 0.1, 0.1, 0.5) + stroke([[71, 25], [72, 31]], 1.6, 0.1, 0.1, 0.5) }),
    s('path', { class: 't39e-ferrule', d: stroke([[98, 20], [106, 17.8]], 6.4, 0.02, 0.02, 0.9) }),
    s('path', { class: 't39e-tip', d: `M105 15Q113 14 119 18Q113 21 106 21Z` }))
}
