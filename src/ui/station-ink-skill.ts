// Motifs for the Skill Workshop page (#/xuong-skill), drawn with the station Ink brushes in the same 720×480 design
// space as the station entry prints: a moonlit workshop where skills are scrolls on a rail and the AI is a lantern.
import { Ink, grain, stationPalette } from './station-ink-drawing'
import { onPrefs, prefs } from '../core/prefs'
import { h } from '../core/dom'

export type Paint = (ink: Ink, dark: boolean) => void
const circle = (r: number) => `M${-r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`

/** Moon-garden halo + star dust, as paintOpenAtmosphere() does for Part 2 prints. */
function halo(g: CanvasRenderingContext2D, dark: boolean, seed: number) {
  g.save()
  g.translate(360, 232)
  g.scale(1.22, .88)
  const r = g.createRadialGradient(0, 0, 12, 0, 0, 238)
  if (dark) {
    r.addColorStop(0, 'rgba(255, 220, 148, 0.11)'); r.addColorStop(.42, 'rgba(66, 118, 184, 0.09)')
    r.addColorStop(.76, 'rgba(24, 52, 92, 0.03)'); r.addColorStop(1, 'rgba(10, 21, 38, 0)')
  } else {
    r.addColorStop(0, 'rgba(255, 234, 184, 0.28)'); r.addColorStop(.48, 'rgba(162, 188, 214, 0.1)'); r.addColorStop(1, 'rgba(236, 238, 231, 0)')
  }
  g.fillStyle = r
  g.beginPath(); g.arc(0, 0, 240, 0, Math.PI * 2); g.fill()
  g.restore()
  if (!dark) return
  for (let i = 0; i < 16; i++) {
    const a = grain(seed + i * 19) * Math.PI * 2, d = 54 + grain(seed + i * 41) * 190
    g.fillStyle = `rgba(255, 238, 198, ${(0.34 * Math.max(0, 1 - d / 250)).toFixed(3)})`
    g.beginPath(); g.arc(360 + Math.cos(a) * d * 1.2, 228 + Math.sin(a) * d * .78, .65 + grain(seed + i * 7) * .85, 0, Math.PI * 2); g.fill()
  }
}

/** A static canvas print that repaints on resize, DPR and theme (same contract as stationDrawing()); set() swaps the
 * picture for a new state, dispose() drops its observers when the page leaves. No frame loop: nothing animates. */
export function print(paint: Paint, seed = 1, cls = '') {
  const canvas = h('canvas', { class: `xs-ink ${cls}`.trim(), 'aria-hidden': 'true' })
  let lw = 0, lh = 0, lt = ''
  const draw = (force = false) => {
    const r = canvas.getBoundingClientRect()
    if (r.width < 1 || r.height < 1) return
    const dpr = devicePixelRatio || 1, w = Math.round(r.width * dpr), hh = Math.round(r.height * dpr)
    if (!force && w === lw && hh === lh && prefs.theme === lt) return
    canvas.width = w; canvas.height = hh
    const g = canvas.getContext('2d')!
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, r.width, r.height)
    const dark = prefs.theme === 'dark', s = Math.min(r.width / 720, r.height / 480)
    g.translate((r.width - 720 * s) / 2, (r.height - 480 * s) / 2)
    g.scale(s, s)
    halo(g, dark, seed)
    paint(new Ink(g, stationPalette(dark, true)), dark)
    lw = w; lh = hh; lt = prefs.theme
  }
  const ro = new ResizeObserver(() => draw())
  ro.observe(canvas)
  const off = onPrefs(() => draw())
  return {
    canvas,
    set(next: Paint) { paint = next; draw(true) },
    dispose() { ro.disconnect(); off() },
  }
}

/* ───────── motifs ───────── */

function floor(ink: Ink, seed: number) {
  const { c } = ink
  ink.wash('M77 352Q232 360 355 342Q486 326 635 330L610 343Q477 341 362 357T92 365Z', c.sage, .16)
  ink.brush('M80 368q82 7 145 0m20-2q73-8 120-13m69-9q99-11 200-9', c.soft, 1.65, .58)
  ink.line('M118 378q85 4 137-6m64-4q61-6 98-15m105-11q27-2 59-1', c.gold, 1.25, .52)
  ink.dust(376, 355, 224, 15, c.soft, seed, 48)
}

function moonWindow(ink: Ink, x: number, y: number, r: number) {
  const { c } = ink
  ink.at(x, y, 1, () => {
    ink.oval(0, 0, r, r, c.indigo, .2)
    ink.hatch(circle(r), [-r, -r, 2 * r, 2 * r], c.indigo, .62, 7)
    ink.oval(r * .2, -r * .2, r * .34, r * .34, c.gold, .62)
    ink.oval(r * .2, -r * .2, r * .52, r * .52, c.gold, .1)
    ink.line(`M${-r * .34} ${-r * .93}V${r * .93}M${r * .34} ${-r * .93}V${r * .93}M${-r * .93} ${r * .3}H${r * .93}`, c.soft, 1, .5)
    ink.line(circle(r), c.ink, 1.8, .85)
    ink.line(circle(r + 7), c.ink, .8, .4)
  })
}

function rail(ink: Ink, x0: number, x1: number, y: number) {
  const { c } = ink
  const beam = `M${x0} ${y - 5}L${x1} ${y - 7}L${x1} ${y + 4}L${x0} ${y + 6}Z`
  ink.wash(beam, c.sage, .3)
  ink.surface(beam, [x0, y - 8, x1 - x0, 15], 'wood')
  ink.line(beam, c.ink, 1.4, .85)
}

/** A rolled hanging scroll on a cord, with a paper name tag. */
function hanging(ink: Ink, x: number, y: number, len: number, color: string, opts: { lit?: boolean; tie?: boolean; dim?: boolean } = {}) {
  const { c, g } = ink
  g.save()
  if (opts.dim) g.globalAlpha *= .38
  if (opts.lit) {
    ink.oval(x, y + len * .55, 46, len * .78, c.gold, .14)
    ink.oval(x, y + len * .55, 26, len * .58, c.gold, .14)
  }
  ink.line(`M${x} ${y - 34}L${x - 9} ${y}M${x} ${y - 34}L${x + 9} ${y}`, c.soft, .9, .7)
  ink.at(x, y, 1, () => {
    const body = `M-10 0H10V${len}H-10Z`
    ink.fill(body, c.paper, .9)
    ink.wash(body, color, .45)
    ink.surface(body, [-10, 0, 20, len], 'paper')
    ink.hatch(body, [-11, 0, 22, len], c.ink, .9, 4.6)
    ink.line(body, c.ink, 1.3, .85)
    ink.line(`M-14 0H14M-14 ${len}H14`, c.ink, 3, .9)
    if (opts.tie) ink.thread(`M-10 ${len * .32}q10 5 20 0m-10 2q-4 9-2 15`)
    else ink.line(`M-10 ${len * .32}q10 5 20 0`, c.gold, 1.2, .8)
    // tag on a string below the scroll
    ink.line(`M0 ${len}v12`, c.soft, .8, .7)
    const tag = `M-15 ${len + 12}H15V${len + 34}H-15Z`
    ink.fill(tag, c.paper, .92)
    ink.wash(tag, opts.lit ? c.gold : c.soft, opts.lit ? .55 : .25)
    ink.line(tag, c.ink, 1, .75)
    ink.line(`M-9 ${len + 20}h18M-9 ${len + 26}h12`, c.ink, .7, .5)
  })
  g.restore()
}

function lantern(ink: Ink, x: number, y: number, s = 1) {
  const { c } = ink
  ink.at(x, y, s, () => {
    ink.oval(0, 0, 78, 74, c.gold, .07)
    ink.oval(0, 0, 44, 42, c.gold, .12)
    const b = 'M-17-23Q0-29 17-23Q23 0 17 23Q0 29-17 23Q-23 0-17-23Z'
    ink.fill(b, c.paper, .92)
    ink.wash(b, c.gold, .58)
    for (let i = 0; i < 6; i++) ink.line(`M-20 ${-15 + i * 6}q20 4 40 0`, c.ink, .6, .45)
    ink.line(b, c.ink, 1.3, .85)
    ink.line('M-9-26h18M-9 26h18M0-26v-16M-10-42h20', c.ink, 1.6, .9)
  })
}

/** Open wooden box = the skill folder. */
function chest(ink: Ink, open: boolean) {
  const { c } = ink
  const bottom = 'M-146-14L-62 29L153-16V63L-58 110L-145 68Z'
  const face = 'M-62 29L153-16V63L-58 110Z'
  const lid = open ? 'M-148-20L-91-127L100-156L153-18L-61 33Z' : 'M-146-16L42-55L153-16L-62 29Z'
  ink.fill(bottom, c.paper, .94)
  ink.wash(bottom, c.gold, .38)
  ink.wash(face, c.sage, .21)
  ink.surface(face, [-63, -16, 216, 126], 'wood')
  ink.hatch(face, [-60, -18, 216, 131], c.soft, -.22, 7)
  ink.line(bottom + 'M-63 29v80')
  ink.wash(lid, c.sage, .28)
  ink.surface(lid, [-148, -156, 301, 190], 'wood')
  ink.hatch(lid, [-155, -165, 308, 198], c.soft, -.18, 5.5)
  ink.line(lid)
  ink.brush('M-146-13L-64 28L153-17m-193 87q72-15 159-32', c.gold, 2.4, .6)
  if (open) ink.line('M-148-20L153-18 M-88-114L94-143 M-101-94l191-38', c.soft, 1.1, .84)
}

function scroll(ink: Ink, lines = true) {
  const { c } = ink
  const page = 'M-135-66Q-77-95-35-80Q37-53 135-66V60Q34 85-31 67Q-84 51-135 71Z'
  ink.fill(page, c.paper, .93)
  ink.wash(page, c.gold, .3)
  ink.surface(page, [-135, -90, 270, 170], 'paper')
  ink.line(page + 'M-131-63q18 61-1 126M132-62q-16 61-1 118', c.ink, 1.75, .88)
  if (!lines) return
  for (let i = 0; i < 6; i++) {
    const y = -39 + i * 14, left = -101 + grain(i + 5) * 16, near = 150 + grain(i * 32) * 37
    ink.brush(`M${left} ${y}q47 -8 63 -2t${near - 64} -1`, c.soft, 1.8, .74)
  }
}

function pouch(ink: Ink) {
  const { c } = ink
  const bag = 'M-30-18Q-36 20-28 34Q0 46 28 34Q36 20 30-18Q14-28 0-24Q-14-28-30-18Z'
  ink.fill(bag, c.paper, .9)
  ink.wash(bag, c.indigo, .42)
  ink.hatch(bag, [-36, -28, 72, 74], c.ink, .7, 5)
  ink.line(bag, c.ink, 1.4, .85)
  ink.line('M-22-16q22 8 44 0M-4-20q-6-12 2-20q8 8 2 20', c.gold, 1.4, .85)
}

function stamp(ink: Ink) {
  const { c } = ink
  const block = 'M-14-30H14V10H-14Z'
  ink.wash(block, c.sage, .35)
  ink.surface(block, [-14, -30, 28, 40], 'wood')
  ink.line(block, c.ink, 1.3, .85)
  ink.fill('M-17 10H17V22H-17Z', c.paper, .9)
  ink.line('M-17 10H17V22H-17Z', c.ink, 1.1, .8)
}

function brushTool(ink: Ink) {
  const { c } = ink
  ink.line('M-60 6L44-8', c.ink, 4.2, .85)
  ink.line('M-60 6L44-8', c.gold, 2, .6)
  ink.fill('M44-8Q62-14 74-9Q62-4 46-2Z', c.ink, .85)
}

/* ───────── compositions (one per bench) ───────── */

export const heroArt: Paint = (ink) => {
  const { c } = ink
  floor(ink, 11)
  moonWindow(ink, 158, 150, 78)
  rail(ink, 262, 646, 96)
  const cols = [c.indigo, c.sage, c.indigo, c.gold, c.indigo]
  cols.forEach((col, i) => hanging(ink, 300 + i * 78, 100 + (i % 2) * 6, 118 + grain(i * 7) * 42, col, { tie: i === 2, lit: i === 2 }))
  lantern(ink, 612, 318, 1.05)
  ink.at(214, 336, .42, () => chest(ink, false))
}

export const layersArt = (level: number): Paint => (ink) => {
  const { c, g } = ink
  floor(ink, 23)
  const dim = (on: boolean, draw: () => void) => { g.save(); if (!on) g.globalAlpha *= .42; draw(); g.restore() }
  dim(level >= 3, () => ink.at(328, 300, .86, () => chest(ink, true)))
  dim(level >= 2, () => {
    if (level >= 2) ink.oval(330, 160, 150, 70, c.gold, .1)
    ink.at(330, 158, .82, () => scroll(ink), -.04)
  })
  // name tag: always read
  dim(level >= 1, () => {
    ink.oval(196, 112, 42, 30, c.gold, level === 1 ? .2 : .08)
    ink.line('M218 128q-14-10-22-16', c.soft, .9, .8)
    const tag = 'M168 92H226V128H168Z'
    ink.fill(tag, c.paper, .94); ink.wash(tag, c.gold, .55); ink.line(tag, c.ink, 1.2, .85)
    ink.line('M176 104h40M176 113h30M176 121h22', c.ink, .8, .6)
  })
  dim(level >= 3, () => {
    if (level >= 3) ink.oval(540, 318, 120, 52, c.gold, .1)
    ink.at(506, 322, 1, () => pouch(ink))
    ink.at(574, 328, .95, () => stamp(ink))
    ink.at(612, 352, .55, () => brushTool(ink), -.3)
  })
}

const NAMES_AT = [214, 360, 506] // x of the three scrolls (bench 02)
export const lampArt = (pick: number, unsure: boolean): Paint => (ink) => {
  const { c } = ink
  floor(ink, 37)
  rail(ink, 150, 570, 92)
  const col = [c.indigo, c.sage, c.indigo]
  NAMES_AT.forEach((x, i) => hanging(ink, x, 98, 140, col[i], { lit: pick === i, dim: pick >= 0 && pick !== i, tie: pick === i }))
  const lx = pick >= 0 ? NAMES_AT[pick] : unsure ? 287 : 640
  lantern(ink, lx, 330, .95)
  ink.line(`M${lx} 288Q${lx + 4} 270 ${lx + 1} 256`, c.soft, .8, .55)
}

export const deskArt: Paint = (ink) => {
  const { c } = ink
  floor(ink, 41)
  const desk = 'M110 300L420 262L620 286L318 336Z'
  ink.wash(desk, c.sage, .28)
  ink.surface(desk, [110, 262, 510, 74], 'wood')
  ink.line(desk + 'M110 300v34M318 336v38M620 286v30', c.ink, 1.4, .85)
  ink.at(352, 246, .78, () => scroll(ink), -.08)
  ink.at(536, 270, .7, () => brushTool(ink), .2)
  ink.oval(196, 288, 30, 11, c.ink, .55)
  ink.oval(196, 286, 22, 7, c.indigo, .5)
  lantern(ink, 612, 150, .8)
}

const HOOKS_AT = [168, 300, 432, 564]
export const rackArt = (active: number): Paint => (ink) => {
  const { c } = ink
  floor(ink, 53)
  rail(ink, 110, 620, 118)
  HOOKS_AT.forEach((x, i) => {
    ink.line(`M${x} 122v14q0 10 8 8`, c.ink, 2, .85)
    if (i === active) hanging(ink, x, 150, 128, c.indigo, { lit: true, tie: true })
    else ink.oval(x, 136, 3, 3, c.soft, .6)
  })
}

export const benchArt: Paint = (ink) => {
  const { c } = ink
  floor(ink, 67)
  const slip = (x: number, y: number, a: number, ok: boolean) => ink.at(x, y, 1, () => {
    const p = 'M-46-60H46V60H-46Z'
    ink.fill(p, c.paper, .93); ink.wash(p, c.gold, .2); ink.surface(p, [-46, -60, 92, 120], 'paper'); ink.line(p, c.ink, 1.3, .85)
    for (let i = 0; i < 4; i++) ink.brush(`M-32 ${-40 + i * 13}h${44 + grain(x + i) * 20}`, c.soft, 1.4, .7)
    if (ok) ink.line('M-20 30l12 12l26-30', c.sage, 4, .9)
    else ink.line('M-14 22l26 26m0-26l-26 26', c.ink, 3, .7)
  }, a)
  slip(210, 262, -.12, true)
  slip(352, 252, .04, true)
  slip(494, 266, .14, false)
  ink.thread('M150 352q210 40 420-6')
}

export const shelfArt: Paint = (ink) => {
  const { c } = ink
  floor(ink, 79)
  const shelf = (y: number) => {
    const p = `M120 ${y}L600 ${y - 10}V${y + 8}L120 ${y + 18}Z`
    ink.wash(p, c.sage, .3); ink.surface(p, [120, y - 10, 480, 28], 'wood'); ink.line(p, c.ink, 1.3, .85)
  }
  shelf(206); shelf(318)
  const roll = (x: number, y: number, col: string, tie: boolean) => ink.at(x, y, 1, () => {
    const b = 'M-52-11H52V11H-52Z'
    ink.fill(b, c.paper, .9); ink.wash(b, col, .45); ink.hatch(b, [-52, -12, 104, 24], c.ink, -.9, 4.5); ink.line(b, c.ink, 1.2, .85)
    ink.line('M-56-12v24M56-12v24', c.ink, 3, .9)
    if (tie) ink.thread('M-6-11q4 11 0 22')
  })
  roll(210, 186, c.indigo, false); roll(330, 184, c.gold, true); roll(456, 180, c.sage, false)
  roll(240, 298, c.sage, false); roll(372, 296, c.indigo, false); roll(500, 292, c.indigo, false)
  lantern(ink, 640, 210, .7)
}
