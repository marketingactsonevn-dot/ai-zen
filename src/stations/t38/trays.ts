import './trays.css'
import { fill, h, nextId } from '../../core/dom'
import { onPrefs } from '../../core/prefs'
import { blob, clamp, curve, onDigit, onSize, rng, seedOf, shuffledIdx, stroke, type Pt } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { C } from './shell'
import { brush, canvas, col, dprOf, fillD, fit, glow, grainOver, inkHills, mistBank, mix, moonDisc, noise, paintRock, palette, sky, type Pal, type RGB } from './ink2d'

const K = C.scenes.trays
const f1 = (n: number) => n.toFixed(1)
type Box = { x: number; y: number; w: number; h: number } // centre and size, px

/**
 * Where everything lies for a stage W × H (the painting runs to the window's edges): the veranda's boards run from the
 * basket (near left) up toward the setting moon (far right); the three trays stand on the boards along that diagonal,
 * each turned to the boards' perspective. Tall: the diagonal becomes a climb, trays staggered left–right, the basket
 * across the foot. A pine bough reaches into the top left, the blind hangs from the eave along the top.
 */
function geo(W: number, H: number) {
  const wide = W / H > 1.05
  const B = (x: number, y: number, w: number, hh: number): Box => ({ x: x * W, y: y * H, w: w * W, h: hh * H })
  const g = wide
    ? {
        trays: [B(0.45, 0.785, 0.255, 0.16), B(0.695, 0.625, 0.23, 0.145), B(0.875, 0.455, 0.195, 0.112)],
        basket: B(0.145, 0.85, 0.185, 0.23),
        peb: [clamp(W * 0.08, 100, 128), clamp(H * 0.075, 44, 50)],
        tpeb: [clamp(W * 0.072, 90, 114), clamp(H * 0.058, 30, 38)],
        edge: [[-0.02, 0.44], [1.02, 0.33]] as Pt[],
        vp: [W * 1.02, H * 0.22] as Pt,
        hz: H * 0.26,
      }
    : {
        trays: [B(0.45, 0.60, 0.74, 0.125), B(0.58, 0.43, 0.66, 0.104), B(0.52, 0.275, 0.56, 0.086)],
        basket: B(0.36, 0.92, 0.68, 0.18),
        peb: [Math.min(W * 0.265, 100), 40],
        tpeb: [Math.min(W * 0.27, 100), clamp(H * 0.05, 28, 32)],
        edge: [[-0.02, 0.23], [1.02, 0.195]] as Pt[],
        vp: [W * 1.05, H * 0.11] as Pt,
        hz: H * 0.15,
      }
  const mr = clamp(H * 0.036, 13, 26)
  const moon: Pt = wide ? [W * 0.905, g.hz - mr * 0.35] : [W * 0.84, g.hz - mr * 0.5]
  const slope = ((g.edge[1][1] - g.edge[0][1]) * H) / ((g.edge[1][0] - g.edge[0][0]) * W)
  return { W, H, wide, ...g, moon, mr, slope, edgeY: (x: number) => (g.edge[0][1] + ((g.edge[1][1] - g.edge[0][1]) * (x / W - g.edge[0][0])) / (g.edge[1][0] - g.edge[0][0])) * H }
}
type Geo = ReturnType<typeof geo>

/** granite speckle over a region already clipped */
function speckle(g: CanvasRenderingContext2D, p: Pal, x: number, y: number, w: number, hh: number, n: number, r: () => number, k = 1) {
  for (let i = 0; i < n; i++) {
    const gx = x + r() * w, gy = y + r() * hh
    g.fillStyle = r() < 0.55 ? col(p.umbra, (p.dark ? 0.45 : 0.22) * k) : p.dark ? col(p.moon, 0.1 * k) : col(p['rake-hi'], 0.75 * k)
    g.fillRect(gx, gy, 0.9 + r() * 1.4, 0.8 + r() * 0.8)
  }
}
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]

/**
 * A tray standing on the boards, turned to their perspective (long sides along the veranda's edge, the far side a little
 * narrower). Its top lies at (x, y); its wall drops `fh` to the boards on the near side (we look along the boards toward
 * the moon, so the near wall is in shade and only the far rim catches the light). Three materials, three heights:
 * good = a low block of hewn granite, irregular and chipped, raked dry gravel in its hollow · learning = a wooden tray
 * of four mitred boards on two runners, pegged at the corners, flooded, the setting moon broken in its water · far = a
 * low, soft stone tray grown over with moss, fog to the brim.
 */
function paintTray(g: CanvasRenderingContext2D, p: Pal, G: Geo, t: Box, kind: string, seed: number) {
  const r = rng(seed)
  const { x, y, w, h: d } = t
  const sl = G.slope
  const wood = kind === 'learning', fog = kind === 'far' ? 1 : 0, stone = kind === 'good'
  /** (u, v) in −1…1 on the tray's top (v −1 far … 1 near) → screen */
  const P = (u: number, v: number, drop = 0): Pt => {
    const k = (1 - v) / 2
    return [x + ((u * w) / 2) * (1 - 0.08 * k) + w * 0.03 * k, y + (v * d) / 2 + ((u * w) / 2) * sl + drop]
  }
  const fh = d * (stone ? 0.46 : wood ? 0.3 : 0.16)
  const feet = wood ? d * 0.2 : 0
  // the outline: a rounded rectangle (wood: crisp), hewn stone wobbles and has chips bitten out of its rim
  const N = 72
  const ex = wood ? 14 : stone ? 5 : 3.4
  const amp = wood ? 0 : stone ? 0.035 : 0.05
  const chips = stone ? [0.9, 2.3, 4.1, 5.2].map((c) => c + r() * 0.3) : []
  const ring = (mu: number, mv: number, a2 = amp) => Array.from({ length: N }, (_, i) => {
    const th = (i / N) * Math.PI * 2
    const c = Math.cos(th), sn = Math.sin(th)
    let m = 1 + a2 * noise(th * 3.1, seed) + a2 * 0.5 * noise(th * 9.3, seed + 3)
    for (const ch of chips) m -= 0.045 * Math.max(0, 1 - Math.abs(((th - ch + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * 9)
    return [Math.sign(c) * Math.pow(Math.abs(c), 2 / ex) * mu * m, Math.sign(sn) * Math.pow(Math.abs(sn), 2 / ex) * mv * m] as Pt
  })
  const outer = ring(1, 1)
  const path = (uv: Pt[], drop = 0) => {
    const q = new Path2D()
    uv.forEach(([u, v], i) => (i ? q.lineTo(...P(u, v, drop)) : q.moveTo(...P(u, v, drop))))
    q.closePath()
    return q
  }
  const woodC = p.dark ? mix(p['step-lo'], p.lantern, 0.16) : mix(p['step-mid'], p.lantern, 0.22)
  const hi = wood ? mix(woodC, p.dark ? p['step-hi'] : p['rake-hi'], 0.4) : fog ? mix(p['rock-mid'], p['moss-c'], 0.3) : mix(p['rock-hi'], p['rock-mid'], p.dark ? 0.5 : 0.55)
  const mid = wood ? woodC : mix(p['rock-mid'], p['rock-lo'], p.dark ? 0.35 : 0.3)
  const lo = wood ? mix(woodC, p.umbra, 0.6) : mix(p['rock-lo'], p.umbra, p.dark ? 0.4 : 0.5)
  const veil = (c: RGB) => (fog ? mix(c, p.dark ? mix(p.paper, p.mist, 0.25) : p.mist, p.dark ? 0.5 : 0.55) : c)
  const base = fh + feet
  // shadows on the boards: the long one toward the near left (away from the moon), then the dark line of contact
  glow(g, ...P(-0.35, 1, base + d * 0.12), w * 0.66, d * 0.36, p.umbra, (p.dark ? 0.7 : 0.32) * (1 - fog * 0.4), 0.5)
  if (wood) for (const u of [-0.72, 0.72]) glow(g, ...P(u, 0.75, base + 1), w * 0.12, d * 0.06, p.umbra, p.dark ? 0.95 : 0.6, 0.5)
  else {
    g.fillStyle = col(p.umbra, (p.dark ? 0.6 : 0.3) * (1 - fog * 0.4))
    g.fill(path(ring(1.03, 1.06), base + 1.5))
  }
  if (wood) {
    // two runners under the tray, a shadowed gap between it and the boards
    g.fillStyle = col(p.umbra, p.dark ? 0.55 : 0.28)
    g.fill(path(ring(0.98, 0.98), base))
    for (const u of [-0.72, 0.72]) {
      const a = P(u - 0.07, 1, fh), b2 = P(u + 0.07, 1, fh)
      const rg2 = g.createLinearGradient(a[0], 0, b2[0], 0)
      rg2.addColorStop(0, col(mix(woodC, p.umbra, 0.65)))
      rg2.addColorStop(1, col(mix(woodC, p.umbra, 0.4)))
      g.fillStyle = rg2
      g.fillRect(a[0], a[1] - 1, b2[0] - a[0], feet + 1)
      const c2 = P(u - 0.07, -0.6, fh)
      g.fillStyle = col(mix(woodC, p.umbra, 0.7))
      g.fillRect(c2[0], c2[1], a[0] - c2[0] + 1.5, a[1] - c2[1] + feet)
    }
  }
  // the wall: the near half of the outline, from the top edge down to the base, in shade, lighter toward the moon (right)
  const front = outer.filter(([, v]) => v >= -0.05).sort((A, B) => A[0] - B[0])
  const wall = new Path2D()
  front.forEach(([u, v], i) => (i ? wall.lineTo(...P(u, v)) : wall.moveTo(...P(u, v))))
  for (let i = front.length - 1; i >= 0; i--) {
    const [u, v] = front[i]
    wall.lineTo(...P(u, v, fh + (stone ? noise(u * 7, seed + 9) * d * 0.02 : 0)))
  }
  wall.closePath()
  const L0 = P(-1, 1), R0 = P(1, 1)
  const wg = g.createLinearGradient(L0[0], 0, R0[0], 0)
  wg.addColorStop(0, col(veil(mix(lo, p.umbra, 0.2))))
  wg.addColorStop(0.7, col(veil(lo)))
  wg.addColorStop(1, col(veil(mix(mid, lo, 0.5))))
  g.fillStyle = wg
  g.fill(wall)
  g.save()
  g.clip(wall)
  if (stone) {
    speckle(g, p, L0[0], L0[1] - d, w, fh + d * 1.5, Math.min(420, (w * fh) / (p.dark ? 20 : 40)), r, p.dark ? 0.9 : 0.5)
    // tool marks: short parallel strokes hewn across the face, strata, a darker foot
    for (let i = 0; i < 40; i++) {
      const q = P(-1 + r() * 2, 1, fh * (0.1 + r() * 0.8))
      brush(g, [q, [q[0] + w * 0.012, q[1] + fh * (0.12 + r() * 0.12)]], 0.8 + r() * 0.8, col(p.dark ? p.umbra : p.wash, p.dark ? 0.55 : 0.24), 0.3, 0.4, 0.15)
    }
    for (const k of [0.38, 0.7]) brush(g, [P(-1, 1, fh * k), P(0, 1, fh * k + 1), P(1, 1, fh * k)], 0.9, col(p.dark ? p.umbra : p.wash, p.dark ? 0.4 : 0.15), 0.4, 0.4, 0.1)
  } else if (wood) {
    // the near board: grain along it, a seam where two boards are joined, pegs at the corners
    for (let i = 0; i < 16; i++) {
      const v0 = r(), a0 = -1 + r() * 1.6
      brush(g, [P(a0, 1, fh * v0), P(a0 + 0.25 + r() * 0.3, 1, fh * v0 + (r() - 0.5) * 1.5)], 0.6, col(p.dark ? p.umbra : p.wash, p.dark ? 0.45 : 0.2), 0.3, 0.3, 0.2)
    }
    brush(g, [P(-1, 1, fh * 0.5), P(1, 1, fh * 0.5)], 1, col(p.umbra, p.dark ? 0.7 : 0.4), 0.05, 0.05, 0.5)
    for (const u of [-0.93, 0.93]) {
      brush(g, [P(u, 1, 1), P(u, 1, fh - 1)], 1.2, col(p.umbra, 0.65), 0.05, 0.05, 0.5)
      for (const k of [0.28, 0.72]) {
        g.fillStyle = col(p.umbra, 0.7)
        g.beginPath()
        g.arc(...P(u * 0.97, 1, fh * k), 1.5, 0, Math.PI * 2)
        g.fill()
      }
    }
  }
  const sh = g.createLinearGradient(0, L0[1], 0, L0[1] + fh)
  sh.addColorStop(0, col(p.umbra, 0))
  sh.addColorStop(1, col(p.umbra, (p.dark ? 0.45 : 0.28) * (1 - fog * 0.5)))
  g.fillStyle = sh
  g.fillRect(L0[0] - 4, Math.min(L0[1], R0[1]) - d * 0.2, w + 8, fh + d)
  g.restore()
  // the top: the rim all round, lit toward the far edge
  const top = path(outer)
  const tg = g.createLinearGradient(0, P(0, -1)[1], 0, P(0, 1)[1])
  tg.addColorStop(0, col(veil(hi)))
  tg.addColorStop(1, col(veil(mix(mid, lo, 0.2))))
  g.fillStyle = tg
  g.fill(top)
  g.save()
  g.clip(top)
  if (stone) speckle(g, p, L0[0], P(0, -1)[1] - 4, w, d + 8, Math.min(320, (w * d) / (p.dark ? 22 : 50)), r, p.dark ? 1 : 0.5)
  if (wood) {
    // four mitred boards: a diagonal joint at each corner, grain running along each board
    for (const [cu, cv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) brush(g, [P(cu, cv), P(cu * 0.86, cv * 0.62)], 1, col(p.umbra, p.dark ? 0.75 : 0.45), 0.05, 0.05, 0.5)
    for (let i = 0; i < 14; i++) {
      const v0 = r() < 0.5 ? -0.85 - r() * 0.1 : 0.82 + r() * 0.12, a0 = -0.8 + r() * 1.2
      brush(g, [P(a0, v0), P(a0 + 0.3 + r() * 0.3, v0)], 0.55, col(p.umbra, p.dark ? 0.4 : 0.2), 0.3, 0.3, 0.2)
    }
  }
  g.restore()
  // the hollow, inset by the rim's thickness
  const tk = Math.max(5, Math.min(w, d * 2.4) * (wood ? 0.055 : stone ? 0.07 : 0.05))
  const inner = ring(1 - (2 * tk) / w, 1 - (2.2 * tk) / d, amp * 0.6)
  const hp = path(inner)
  const bx = P(-1, 0)[0], by = P(0, -1)[1] - Math.abs(w * sl), bw = w * 1.05, bh = d + Math.abs(w * sl) * 2
  g.save()
  g.clip(hp)
  const sand = p.dark ? mix(p['rock-lo'], p['step-mid'], 0.4) : mix(p['step-mid'], p['rock-mid'], 0.5)
  g.fillStyle = col(veil(fog ? mix(p['moss-b'], p['rock-mid'], 0.4) : sand))
  g.fillRect(bx - 4, by - 4, bw + 8, bh + 8)
  const rake = (v0: number, v1: number, n: number) => {
    for (let k = 1; k < n; k++) {
      const v = v0 + ((v1 - v0) * k) / n
      const pts: Pt[] = Array.from({ length: 18 }, (_, i) => {
        const q = P(-1 + (2 * i) / 17, v)
        return [q[0], q[1] + Math.sin(i * 0.9 + k) * 0.8] as Pt
      })
      brush(g, pts.map(([a2, b2]) => [a2, b2 + 0.8] as Pt), 1.1, col(p.dark ? p.umbra : p.wash, (p.dark ? 0.55 : 0.24) * (1 - fog * 0.7)), 0.1, 0.1, 0.3)
      brush(g, pts, 0.8, p.dark ? col(p.moon, 0.2 * (1 - fog * 0.7)) : col(p['rake-hi'], 0.95 * (1 - fog * 0.7)), 0.1, 0.1, 0.3)
    }
  }
  if (stone) {
    speckle(g, p, bx, by, bw, bh, Math.min(600, (bw * bh) / (p.dark ? 24 : 48)), r, p.dark ? 1 : 0.5)
    rake(-0.95, 0.95, 9)
    // a stone left standing in the gravel, rings raked round it
    const sc = P(0.55, -0.15)
    for (let k = 2; k >= 1; k--) {
      g.beginPath()
      g.ellipse(sc[0], sc[1] + 1, d * 0.12 * k + 4, d * 0.05 * k + 2, Math.atan(sl), 0, Math.PI * 2)
      g.lineWidth = 3
      g.strokeStyle = col(sand)
      g.stroke()
      g.lineWidth = 0.9
      g.strokeStyle = p.dark ? col(p.moon, 0.2) : col(p['rake-hi'], 0.9)
      g.stroke()
    }
    fillD(g, blob(sc[0], sc[1] - d * 0.04, d * 0.1, d * 0.07, seed + 11, 0.2, 14), col(mix(p['rock-mid'], p.umbra, 0.3)))
    fillD(g, blob(sc[0] + d * 0.02, sc[1] - d * 0.08, d * 0.05, d * 0.025, seed + 12, 0.3, 10), p.dark ? col(p.moon, 0.35) : col(p['rake-hi'], 0.8))
  } else if (wood) {
    rake(-0.92, -0.45, 3)
    const WL = P(-1, -0.42), WR = P(1, -0.42)
    const water = new Path2D()
    water.moveTo(...WL)
    for (let i = 1; i <= 12; i++) water.lineTo(WL[0] + ((WR[0] - WL[0]) * i) / 12, WL[1] + ((WR[1] - WL[1]) * i) / 12 + Math.sin(i * 1.4) * 0.7)
    water.lineTo(...P(1.1, 1.2))
    water.lineTo(...P(-1.1, 1.2))
    water.closePath()
    const wgr = g.createLinearGradient(0, WL[1], 0, P(0, 1)[1])
    wgr.addColorStop(0, col(mix(p.water, p.dark ? p.paper : p.mist, 0.25)))
    wgr.addColorStop(1, col(mix(p.water, p.umbra, p.dark ? 0.35 : 0.2)))
    g.fillStyle = wgr
    g.fill(water)
    g.save()
    g.clip(water)
    // the far boards upside down in it (dark, broken), the moon's road under the moon's side, a ring or two
    for (let k = 0; k < 4; k++) brush(g, [P(-0.9 + r() * 0.2, -0.36 + k * 0.08), P(0.1 + r() * 0.8, -0.36 + k * 0.08)], 1.6, col(p.umbra, p.dark ? 0.55 : 0.3), 0.3, 0.3, 0.1)
    for (let k = 0; k < 9; k++) {
      const v = -0.3 + k * 0.14, q = P(0.62, v)
      const len = w * (0.02 + (k / 9) * 0.06) * (0.7 + r() * 0.6)
      brush(g, [[q[0] - len + (r() - 0.5) * 4, q[1]], [q[0] + len * 0.6, q[1] + 0.4]], 0.9 + k * 0.13, col(p.moon, (p.dark ? 0.75 : 0.85) * (1 - k * 0.075)), 0.3, 0.3, 0.1)
    }
    for (let k = 0; k < 2; k++) {
      const q = P(-0.25, 0.35)
      g.beginPath()
      g.ellipse(q[0], q[1], w * (0.06 + k * 0.05), d * (0.06 + k * 0.04), Math.atan(sl), 0, Math.PI * 2)
      g.strokeStyle = p.dark ? col(p.moon, 0.28 - k * 0.1) : col(p['rake-hi'], 0.85 - k * 0.3)
      g.lineWidth = 0.9
      g.stroke()
    }
    g.restore()
    brush(g, [WL, WR], 1.2, p.dark ? col(p.moon, 0.35) : col(p['rake-hi'], 0.95), 0.1, 0.1, 0.3)
  } else {
    // moss and a few pebbles under the fog
    for (let i = 0; i < 9; i++) fillD(g, blob(...P(-0.8 + r() * 1.6, -0.6 + r() * 1.2), w * (0.05 + r() * 0.06), d * (0.08 + r() * 0.08), seed + 40 + i, 0.4, 12), col(p['moss-a'], 0.35))
  }
  // the inner far wall in shade
  const ig = g.createLinearGradient(0, P(0, -1)[1], 0, P(0, -0.2)[1])
  ig.addColorStop(0, col(p.umbra, (p.dark ? 0.6 : 0.32) * (1 - fog * 0.5)))
  ig.addColorStop(1, col(p.umbra, 0))
  g.fillStyle = ig
  g.fillRect(bx - 4, by - 4, bw + 8, bh)
  g.restore()
  // the hollow's lip: its far inner edge in shade, its near inner edge catching the light
  const inFar = inner.filter(([, v]) => v < -0.2).sort((A, B) => A[0] - B[0]).map(([u, v]) => P(u, v))
  const inNear = inner.filter(([, v]) => v > 0.2).sort((A, B) => A[0] - B[0]).map(([u, v]) => P(u, v))
  brush(g, inFar, 1.6, col(p.umbra, (p.dark ? 0.7 : 0.4) * (1 - fog * 0.5)), 0.15, 0.15, 0.3)
  brush(g, inNear, 1.2, p.dark ? col(p.moon, 0.3 * (1 - fog * 0.5)) : col(p['rake-hi'], 0.9), 0.15, 0.15, 0.3)
  // edges: the far rim lit by the moon behind, the near lip's chamfer, the wall's foot; moss
  const lit = (a: number) => (p.dark ? col(p.moon, a * (1 - fog * 0.4)) : col(p['rake-hi'], 1 - fog * 0.3))
  const far = outer.filter(([, v]) => v < -0.4).sort((A, B) => A[0] - B[0]).map(([u, v]) => P(u, v))
  brush(g, far, 1.8, lit(0.55), 0.2, 0.2, 0.2)
  brush(g, front.map(([u, v]) => P(u, v, 1)), 1.3, lit(0.28), 0.15, 0.15, 0.3)
  brush(g, front.map(([u, v]) => P(u, v, fh)), 1.8, col(p.dark ? p.umbra : p.wash, (p.dark ? 0.8 : 0.45) * (1 - fog * 0.5)), 0.1, 0.1, 0.4)
  if (stone) {
    fillD(g, blob(...P(-0.94, 0.8), w * 0.04, d * 0.1, seed + 30, 0.35, 12), col(p['moss-b'], 0.85))
    fillD(g, blob(...P(-0.95, 1, fh * 0.6), w * 0.02, fh * 0.35, seed + 31, 0.35, 10), col(p['moss-a'], 0.8))
    for (let i = 0; i < 7; i++) {
      const q = P(0.86 + r() * 0.08, 1, fh + 1)
      brush(g, [q, [q[0] + (r() - 0.3) * d * 0.15, q[1] - d * (0.12 + r() * 0.16)]], 1.1, col(p['moss-b'], 0.9), 0.1, 0.6, 0.1)
    }
  }
  if (fog) {
    // moss over the low rim all round, then the fog to the brim; only the far rim's light still reads
    for (let i = 0; i < 16; i++) {
      const [u, v] = outer[Math.floor(r() * N)]
      fillD(g, blob(...P(u * 0.97, v * 0.97), w * (0.03 + r() * 0.04), d * (0.06 + r() * 0.06), seed + 60 + i, 0.4, 10), col(veil(p['moss-b']), 0.85))
    }
    for (let k = 0; k < 4; k++) mistBank(g, p, x - w * 0.35 + k * w * 0.25, y + (k % 2 ? d * 0.25 : -d * 0.1), w * 0.4, d * 0.7, 1.8)
    brush(g, far, 1.6, lit(0.45), 0.2, 0.2, 0.2)
  }
  const NL = P(-0.75, 1), NR = P(0.75, 1)
  return { NL, NR, fh }
}

/** The rattan basket: a cylinder of woven cane (over-under strips between stakes), a thick wrapped rim lit on top, the
 *  woven inside, the handle arching behind (low on a phone), its shadow on the boards. */
function paintBasket(g: CanvasRenderingContext2D, p: Pal, b: Box, seed: number, wide: boolean) {
  const r = rng(seed)
  const cane = p.dark ? mix(p['step-lo'], p.lantern, 0.24) : mix(p['step-mid'], p.lantern, 0.34)
  const caneHi = mix(cane, p.dark ? p['step-hi'] : p['rake-hi'], p.dark ? 0.35 : 0.5)
  const caneD = mix(cane, p.umbra, 0.5)
  const mx = b.x, my = b.y - b.h * 0.14, rx = b.w * 0.5, ry = b.h * 0.36
  const bot = b.y + b.h
  const arch = wide ? 2.4 : 1.25
  // the handle arching behind, the shadow on the boards (toward the near left: the moon is far right)
  brush(g, curve([mx - rx * 0.86, my - ry * 0.2], [mx, my - ry * arch], [mx + rx * 0.86, my - ry * 0.2], 30), Math.max(6, b.w * 0.026), col(caneD), 0.02, 0.02, 0.8)
  brush(g, curve([mx - rx * 0.8, my - ry * 0.4], [mx - rx * 0.05, my - ry * (arch - 0.15)], [mx + rx * 0.6, my - ry * 0.9], 24), Math.max(1.4, b.w * 0.005), p.dark ? col(p.moon, 0.25) : col(p['rake-hi'], 0.8), 0.3, 0.3, 0.1)
  glow(g, mx - rx * 0.3, b.y + b.h * 0.42, rx * 1.3, ry * 0.6, p.umbra, p.dark ? 0.75 : 0.36, 0.5)
  // the wall: woven strips following the curve of the cylinder
  const wall = new Path2D()
  wall.ellipse(mx, my, rx, ry, 0, 0, Math.PI)
  wall.lineTo(mx - rx * 0.94, bot)
  wall.lineTo(mx + rx * 0.94, bot)
  wall.closePath()
  g.fillStyle = col(caneD)
  g.fill(wall)
  g.save()
  g.clip(wall)
  const rows = 11, cols = 22
  const rowH = (bot - my) / rows
  for (let k = 0; k < rows; k++) {
    for (let i = 0; i < cols; i++) {
      const a0 = Math.PI * (1 - (i + (k % 2) * 0.5) / cols), a1 = Math.PI * (1 - (i + 0.86 + (k % 2) * 0.5) / cols)
      const xa = mx + Math.cos(a0) * rx, xb = mx + Math.cos(a1) * rx
      const sag = (a: number) => Math.sin(a) * ry * 0.9
      const ya = my + sag(a0) + k * rowH + rowH * 0.15, yb = my + sag(a1) + k * rowH + rowH * 0.15
      const lit = 0.5 + 0.5 * Math.cos((a0 + a1) / 2 - Math.PI * 0.3) // lit toward the right (the moon)
      const st = new Path2D()
      st.moveTo(xa, ya)
      st.lineTo(xb, yb)
      st.lineTo(xb, yb + rowH * 0.72)
      st.lineTo(xa, ya + rowH * 0.72)
      st.closePath()
      const sg = g.createLinearGradient(0, ya, 0, ya + rowH * 0.72)
      sg.addColorStop(0, col(mix(cane, caneHi, lit * 0.8)))
      sg.addColorStop(1, col(mix(cane, caneD, 0.55)))
      g.fillStyle = sg
      g.fill(st)
      if (r() < 0.25) brush(g, [[xa + (xb - xa) * 0.2, ya + rowH * 0.3], [xa + (xb - xa) * 0.7, yb + rowH * 0.32]], 0.5, col(caneD, 0.6), 0.3, 0.3, 0.2)
    }
  }
  const sh = g.createLinearGradient(mx - rx, 0, mx + rx, 0)
  sh.addColorStop(0, col(p.umbra, p.dark ? 0.7 : 0.45))
  sh.addColorStop(0.38, col(p.umbra, 0.04))
  sh.addColorStop(0.7, col(p.umbra, 0))
  sh.addColorStop(1, col(p.umbra, p.dark ? 0.45 : 0.25))
  g.fillStyle = sh
  g.fillRect(mx - rx, my, rx * 2, bot - my)
  g.restore()
  // the mouth: the far inside wall woven and catching a little light, a woven floor (not a hole)
  const mouth = new Path2D()
  mouth.ellipse(mx, my, rx * 0.93, ry * 0.86, 0, 0, Math.PI * 2)
  const mg = g.createLinearGradient(0, my - ry, 0, my + ry)
  mg.addColorStop(0, col(mix(cane, p.umbra, 0.22)))
  mg.addColorStop(0.55, col(mix(cane, p.umbra, p.dark ? 0.45 : 0.32)))
  mg.addColorStop(1, col(mix(cane, p.umbra, p.dark ? 0.55 : 0.4)))
  g.fillStyle = mg
  g.fill(mouth)
  g.save()
  g.clip(mouth)
  for (let k = 0; k < 6; k++) {
    for (let i = 0; i < 18; i++) {
      const a0 = Math.PI * (1 + (i + (k % 2) * 0.5) / 18), a1 = Math.PI * (1 + (i + 0.82 + (k % 2) * 0.5) / 18)
      const yo = k * ry * 0.13
      const xa = mx + Math.cos(a0) * rx * 0.93, xb = mx + Math.cos(a1) * rx * 0.93
      const ya = my + Math.sin(a0) * ry * 0.86 + yo, yb = my + Math.sin(a1) * ry * 0.86 + yo
      fillD(g, `M${f1(xa)} ${f1(ya)}L${f1(xb)} ${f1(yb)}L${f1(xb)} ${f1(yb + ry * 0.09)}L${f1(xa)} ${f1(ya + ry * 0.09)}Z`, col(mix(cane, p.umbra, 0.2 + k * 0.08), 0.8))
    }
  }
  // the floor: a coiled weave, in shade toward the near wall
  for (let k = 1; k < 7; k++) {
    g.beginPath()
    g.ellipse(mx, my + ry * 0.32, rx * 0.12 * k, ry * 0.07 * k, 0, 0, Math.PI * 2)
    g.strokeStyle = col(mix(cane, p.umbra, 0.6), 0.5)
    g.lineWidth = 1.2
    g.stroke()
  }
  g.restore()
  // the wrapped rim: a thick band, its underside in shade, its top lit, bound with diagonal wraps
  const rw = Math.max(7, b.w * 0.03)
  g.lineWidth = rw
  g.strokeStyle = col(caneD)
  g.beginPath()
  g.ellipse(mx, my + rw * 0.35, rx * 0.965, ry * 0.9, 0, 0, Math.PI * 2)
  g.stroke()
  g.strokeStyle = col(cane)
  g.beginPath()
  g.ellipse(mx, my, rx * 0.965, ry * 0.9, 0, 0, Math.PI * 2)
  g.stroke()
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2
    const px = mx + Math.cos(a) * rx * 0.965, py = my + Math.sin(a) * ry * 0.9
    brush(g, [[px - rw * 0.3, py - rw * 0.45], [px + rw * 0.3, py + rw * 0.45]], 1.1, col(caneD, 0.85), 0.2, 0.2, 0.3)
  }
  brush(g, curve([mx - rx * 0.4, my - ry * 0.95], [mx + rx * 0.4, my - ry * 1.02], [mx + rx * 0.95, my - ry * 0.2], 18), Math.max(1.6, rw * 0.28), p.dark ? col(p.moon, 0.4) : col(p['rake-hi'], 1), 0.3, 0.3, 0.1)
}

/** A pine bough reaching into the top left from a trunk beyond the frame: a limb, twigs, pads of needles, the moon's
 *  rim on their right edges. */
function bough(g: CanvasRenderingContext2D, p: Pal, G: Geo) {
  const { W, H, wide } = G
  const ink = p.dark ? mix(p['moss-b'], p.umbra, 0.62) : mix(p.wash, p.umbra, 0.2)
  const rimC = p.dark ? col(p.moon, 0.42) : col(p['rake-hi'], 0.9)
  const y0 = H * (wide ? 0.19 : 0.12)
  const limb = curve([-W * 0.03, y0 - H * 0.04], [W * (wide ? 0.12 : 0.2), y0 - H * 0.035], [W * (wide ? 0.29 : 0.46), y0 + H * 0.035], 26)
  brush(g, limb, wide ? 13 : 8, col(ink, 0.95), 0.05, 0.85, 0.25)
  brush(g, limb.map(([x, y]) => [x + 1, y - (wide ? 4 : 2.5)] as Pt).slice(2), 1.4, rimC, 0.1, 0.5, 0.2)
  /** a pad of needles: a dense fan (a dark mass with a needled fringe), the moon catching its right-hand tips */
  const pad = (cx: number, cy: number, rx: number, ry: number, seed: number) => {
    const q = rng(seed)
    fillD(g, blob(cx, cy - ry * 0.1, rx * 0.6, ry * 0.22, seed, 0.3, 16), col(ink, 0.6))
    let dk = '', lt = ''
    for (let i = 0; i < 96; i++) {
      const a = Math.PI * (1.08 + q() * 0.84), len = rx * (0.4 + q() * 0.5)
      const bx = cx + Math.cos(a) * rx * 0.25, by = cy + Math.sin(a) * ry * 0.1
      const seg = stroke([[bx, by], [bx + Math.cos(a) * len, by + Math.sin(a) * len * (ry / rx)]], wide ? 1.7 : 1.3, 0.15, 0.6, 0.1)
      if (Math.cos(a) > 0.25 && q() < 0.45) lt += seg
      else dk += seg
    }
    fillD(g, dk, col(ink, 0.95))
    fillD(g, lt, rimC)
  }
  const twigs: [number, number, number][] = wide ? [[0.3, -1, 1], [0.5, 1, 0.8], [0.68, -1, 1.1], [0.86, 1, 0.9], [1, -1, 0.8]] : [[0.35, -1, 1], [0.6, 1, 0.8], [0.85, -1, 1], [1, 1, 0.8]]
  const s0 = wide ? H * 0.07 : W * 0.085
  twigs.forEach(([t, side, k], i) => {
    const [bx, by] = limb[Math.round(t * (limb.length - 1))]
    const tx = bx + s0 * 0.9 * k, ty = by + side * s0 * 0.55 * k - s0 * 0.3
    brush(g, [[bx, by], [(bx + tx) / 2, (by + ty) / 2 - 3], [tx, ty]], wide ? 3.2 : 2.2, col(ink, 0.9), 0.1, 0.6, 0.2)
    pad(tx, ty, s0 * 1.25 * k, s0 * 0.8 * k, 3812 + i)
  })
}

/** The veranda's two eave posts at the frame's edges, near and dark (the lintel and blind hang between them, the boards
 *  run on under them); their inner edges catch the moon; a brace at each top. */
function posts(g: CanvasRenderingContext2D, p: Pal, G: Geo) {
  const { W, H, wide } = G
  const pw = wide ? W * 0.026 : W * 0.035
  const wood = p.dark ? mix(p['step-lo'], p.umbra, 0.55) : mix(p['step-lo'], p.wash, 0.45)
  const top = Math.max(52, H * (wide ? 0.115 : 0.095)) * 0.3
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? -2 : W - pw + 2
    const lg = g.createLinearGradient(x0, 0, x0 + pw, 0)
    lg.addColorStop(0, col(side < 0 ? mix(wood, p.umbra, 0.3) : wood))
    lg.addColorStop(1, col(side < 0 ? wood : mix(wood, p.umbra, 0.3)))
    g.fillStyle = lg
    g.fillRect(x0, 0, pw, H)
    const r = rng(side < 0 ? 3816 : 3817)
    for (let i = 0; i < 9; i++) {
      const gx = x0 + pw * (0.15 + r() * 0.7)
      brush(g, [[gx, H * r()], [gx + (r() - 0.5) * 2, H * (0.1 + r() * 0.9)]], 0.7, col(p.umbra, p.dark ? 0.5 : 0.25), 0.3, 0.3, 0.2)
    }
    const ie = side < 0 ? x0 + pw - 1 : x0 + 1
    brush(g, [[ie, top], [ie, H]], 1.4, p.dark ? col(p.moon, 0.3) : col(p['rake-hi'], 0.7), 0.05, 0.05, 0.5)
    // the brace: a short diagonal from the post up into the lintel
    const bx = side < 0 ? x0 + pw : x0, bl = pw * 2.6
    fillD(g, stroke([[bx, top + bl], [bx - side * bl, top - 2]], pw * 0.42, 0.05, 0.05, 0.8), col(wood))
  }
}

/** The whole back painting: dawn sky, the moon going down beyond the far tray, the pond, the veranda's boards with grain,
 *  the trays and the basket, the bough. Returns where each tray's near face is (for the names cut into it). */
function paintScene(g: CanvasRenderingContext2D, p: Pal, G: Geo) {
  const { W, H, hz } = G
  sky(g, p, W, H, hz, W * 0.06, 0.8)
  inkHills(g, p, -W * 0.05, W * 1.05, hz + 2, H * 0.1, 3896, 0.92, 7)
  mistBank(g, p, W * 0.5, hz + 2, W * 0.7, H * 0.05, 1)
  const [mx, my] = G.moon
  moonDisc(g, p, mx, my, G.mr, 3895, 1.3)
  // the pond beyond the veranda: water darker than the sky, the moon's broken road, mist toward the far end
  const e0 = G.edgeY(0), e1 = G.edgeY(W)
  const wg = g.createLinearGradient(0, hz, 0, Math.max(e0, e1))
  wg.addColorStop(0, col(mix(p.water, p.dark ? p.paper : p.mist, 0.3)))
  wg.addColorStop(1, col(mix(p.water, p.umbra, p.dark ? 0.3 : 0.15)))
  g.fillStyle = wg
  g.beginPath()
  g.moveTo(0, hz + H * 0.008)
  g.lineTo(W, hz + H * 0.008)
  g.lineTo(W, e1 + 2)
  g.lineTo(0, e0 + 2)
  g.closePath()
  g.fill()
  for (let k = 0; k < 10; k++) {
    const yy = hz + H * 0.014 + ((Math.max(e0, e1) - hz) * Math.pow(k / 10, 1.3))
    const len = W * (0.012 + k * 0.008)
    brush(g, [[mx - len, yy], [mx + len * 0.6, yy + 0.5]], 0.8 + k * 0.15, col(p.moon, (p.dark ? 0.55 : 0.75) * (1 - k * 0.07)), 0.3, 0.3, 0.1)
  }
  // dawn low in the east (left): a raking warm line along the far shore, under the hills
  const dw: RGB = [p.dawn[0], p.dawn[1], p.dawn[2], 1]
  glow(g, W * 0.1, hz + H * 0.004, W * 0.34, H * 0.012, dw, p.dark ? 0.45 : 0.7, 0.5)
  mistBank(g, p, W * 0.25, hz + H * 0.04, W * 0.35, H * 0.035, 1)
  // the veranda: warm boards fanning from the far right toward us, with grain, knots, a damp stain or two
  const floor = new Path2D()
  floor.moveTo(-2, e0)
  floor.lineTo(W + 2, e1)
  floor.lineTo(W + 2, H + 2)
  floor.lineTo(-2, H + 2)
  floor.closePath()
  const wood = p.dark ? mix(p['step-lo'], p.lantern, 0.1) : mix(p['step-hi'], p.lantern, 0.2)
  const fgr = g.createLinearGradient(W * 0.8, e1, W * 0.3, H)
  fgr.addColorStop(0, col(mix(wood, p.dark ? p['step-mid'] : p['step-hi'], 0.3)))
  fgr.addColorStop(0.5, col(wood))
  fgr.addColorStop(1, col(mix(wood, p.umbra, p.dark ? 0.6 : 0.3)))
  g.fillStyle = fgr
  g.fill(floor)
  g.save()
  g.clip(floor)
  const r = rng(3897)
  const vp = G.vp
  for (let i = 1; i < 18; i++) {
    const t = i / 17
    const end: Pt = [W * 1.05 - W * 2.1 * Math.pow(t, 1.2), H + 4]
    brush(g, [vp, end], 0.6 + t * 1.8, col(p.dark ? p.umbra : p.wash, p.dark ? 0.45 : 0.18), 0.05, 0.05, 0.6)
    brush(g, [[vp[0], vp[1] + 1], [end[0] + 2.5, end[1]]], 0.4 + t * 0.7, p.dark ? col(p.moon, 0.05) : col(p['rake-hi'], 0.5), 0.05, 0.05, 0.6)
    for (let k = 0; k < 6; k++) {
      const t0 = 0.3 + r() * 0.65, t1 = t0 + 0.03 + r() * 0.06
      const e2: Pt = [end[0] + W * 0.05 * (1 + t), end[1]]
      brush(g, [lerp(vp, e2, t0), lerp(vp, e2, t1)], 0.5 + t, col(p.dark ? p.umbra : p.wash, p.dark ? 0.22 : 0.08), 0.3, 0.3, 0.2)
    }
    if (r() < 0.45) {
      // a knot: an eye of rings in the grain
      const at = lerp(vp, [end[0] + W * 0.05 * (1 + t), end[1]], 0.45 + r() * 0.5)
      const kr = 2 + t * 5
      for (let q = 0; q < 3; q++) {
        g.beginPath()
        g.ellipse(at[0], at[1], kr * (1 + q * 0.7), kr * (0.4 + q * 0.25), -0.4, 0, Math.PI * 2)
        g.strokeStyle = col(p.dark ? p.umbra : p.wash, (p.dark ? 0.4 : 0.14) / (q + 1))
        g.lineWidth = 0.9
        g.stroke()
      }
    }
  }
  // damp stains and the moon's sheen on the far boards
  glow(g, W * 0.32, H * 0.62, W * 0.08, H * 0.04, p.umbra, p.dark ? 0.25 : 0.08, 0.6)
  glow(g, W * 0.7, H * 0.93, W * 0.1, H * 0.05, p.umbra, p.dark ? 0.25 : 0.08, 0.6)
  glow(g, W * 0.82, G.edgeY(W * 0.82) + H * 0.05, W * 0.25, H * 0.06, p.dark ? p.moon : p['step-hi'], p.dark ? 0.1 : 0.4, 0.5)
  g.restore()
  brush(g, [[-2, e0], [W + 2, e1]], 2.2, p.dark ? col(p.moon, 0.35) : col(p['rake-hi'], 1), 0.02, 0.02, 0.5)
  brush(g, [[-2, e0 + 2.5], [W + 2, e1 + 2.5]], 1.6, col(p.dark ? p.umbra : p.wash, p.dark ? 0.7 : 0.35), 0.02, 0.02, 0.5)
  const kinds = K.trays.map((t) => t.id)
  const faces: { NL: Pt; NR: Pt; fh: number }[] = []
  for (let j = 2; j >= 0; j--) faces[j] = paintTray(g, p, G, G.trays[j], kinds[j], 3898 + j * 13)
  paintBasket(g, p, G.basket, 3899, G.wide)
  // the bough balances the trays on a wide frame; a phone's top band keeps the words, and its near right corner gets a
  // mossy stone with grass beside the basket instead
  if (G.wide) bough(g, p, G)
  else {
    paintRock(g, p, W * 0.88, H * 0.965, W * 0.3, W * 0.2, 3818, { light: 1, moss: 0.9, cast: 0.7 })
    const q = rng(3819)
    for (let i = 0; i < 9; i++) {
      const gx = W * (0.78 + q() * 0.08), gy = H * 0.99
      brush(g, [[gx, gy], [gx + (q() - 0.4) * W * 0.05, gy - H * (0.04 + q() * 0.05)]], 1.3, col(p['moss-b'], 0.9), 0.1, 0.6, 0.1)
    }
  }
  posts(g, p, G)
  grainOver(g, p, W, H)
  return faces
}

/** Pure Zen veranda pebble sorting: smooth river stones rise from the rattan basket and settle directly inside the three painted trays. */
export function traysScene(ctx: SceneCtx) {
  const order = shuffledIdx(K.tasks.length, seedOf(K.tasks.map((t) => t.id).join()))
  const assignment = K.tasks.map(() => -1)
  let active = order[0]
  let compared = false
  let curGeo: Geo | null = null
  let trayFaces: { NL: Pt; NR: Pt; fh: number }[] = []

  const heading = nextId('tasks')
  const cv = canvas('task-landscape')
  const bg = h('div', { class: 'task-illustration' }, cv)

  // Quiet sky calligraphy: tally + misty whisper (matching t31/3, zero SaaS card box)
  const tally = h('p', { class: 'p2g-count t38z-count', role: 'status' })
  const whisper = h('div', { class: 't38z-whisper', role: 'status', 'aria-live': 'polite' })
  const whisperTitle = h('p', { class: 't38z-whisper-h' })
  const whisperBody = h('p', { class: 't38z-whisper-p' })
  whisper.append(whisperTitle, whisperBody)

  const compare = h('button', { type: 'button', class: 'task-compare t38t-pull t38z-seal', hidden: true, onClick: review }, K.compare)
  const reset = h('button', {
    type: 'button', class: 'task-reset t38z-reset', hidden: true,
    onClick: () => {
      compared = false
      assignment.fill(-1)
      active = order[0]
      reset.hidden = true
      ctx.clearInsight()
      update()
      pebbles[order[0]].focus()
    },
  }, K.reset)

  // Three transparent interactive zones matching the painted trays, with carved calligraphy plaques on each tray's front wall
  const binCounts = K.trays.map(() => h('span', { class: 't38z-tcnt' }))
  const bins = K.trays.map((t, j) => {
    const bin = h('button', {
      type: 'button',
      class: 't38t-tray t38z-tray',
      'data-tray-index': j,
      'data-id': t.id,
      'data-count': '0',
      'aria-label': t.name,
      onClick: () => {
        if (!compared && active >= 0) put(active, j)
      },
    },
    h('span', { class: 't38z-tlabel' },
      h('b', { 'aria-hidden': 'true' }, String(j + 1)),
      h('span', { class: 't38z-tname' }, t.name),
      binCounts[j]))
    return bin
  })

  // Organic river-stone pebbles: unplaced sit in/above the woven rattan basket; placed physically rest inside their painted tray
  const shapes = [
    '52% 48% 46% 54% / 58% 52% 48% 42%',
    '46% 54% 52% 48% / 48% 58% 42% 52%',
    '55% 45% 48% 52% / 52% 46% 54% 48%',
    '48% 52% 55% 45% / 56% 48% 52% 44%',
  ]
  const pebPos = K.tasks.map(() => ({ x: 0, y: 0 }))
  let drag: { idx: number; id: number; startX: number; startY: number; ox: number; oy: number; moved: boolean } | null = null

  const pebbles = K.tasks.map((t, i) => {
    const shortSpan = h('span', { class: 't38z-pshort' }, t.short)
    const fullSpan = h('span', { class: 't38z-pfull' }, t.label)
    const mark = h('span', { class: 't38z-pmark', 'aria-hidden': 'true' })
    const btn = h('button', {
      type: 'button',
      class: 't38t-peb t38z-peb',
      'data-id': t.id,
      'aria-label': t.label,
      'aria-pressed': 'false',
      style: `--rad:${shapes[i % shapes.length]}`,
    }, fullSpan, shortSpan, mark)

    btn.addEventListener('pointerdown', (e) => {
      if (e.button) return
      if (compared) {
        select(i)
        return
      }
      e.preventDefault()
      btn.setPointerCapture(e.pointerId)
      const rr = root.getBoundingClientRect()
      drag = { idx: i, id: e.pointerId, startX: e.clientX, startY: e.clientY, ox: rr.left, oy: rr.top, moved: false }
      select(i)
    })
    btn.addEventListener('pointermove', (e) => {
      if (!drag || drag.idx !== i || drag.id !== e.pointerId) return
      const dx = e.clientX - drag.startX, dy = e.clientY - drag.startY
      if (!drag.moved && Math.hypot(dx, dy) > 8) {
        drag.moved = true
        btn.classList.add('is-dragging')
        root.classList.add('is-dragging')
      }
      if (!drag.moved) return
      const x = e.clientX - drag.ox, y = e.clientY - drag.oy
      btn.style.transform = `translate3d(${f1(x)}px, ${f1(y)}px, 0) scale(1.06)`
      const hit = hitTray(x, y)
      bins.forEach((b, j) => b.classList.toggle('is-over', j === hit))
    })
    const release = (e: PointerEvent) => {
      if (!drag || drag.idx !== i || drag.id !== e.pointerId) return
      const wasMoved = drag.moved
      const x = e.clientX - drag.ox, y = e.clientY - drag.oy
      drag = null
      btn.classList.remove('is-dragging')
      root.classList.remove('is-dragging')
      bins.forEach((b) => b.classList.remove('is-over'))
      if (wasMoved && e.type !== 'pointercancel') {
        const hit = hitTray(x, y)
        if (hit >= 0) {
          put(i, hit)
          return
        }
      }
      positionPebbles()
    }
    btn.addEventListener('pointerup', release)
    btn.addEventListener('pointercancel', release)
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        select(i)
      }
    })
    return btn
  })

  // Quiet stepping dots under the held stone so readers can switch between remaining stones effortlessly
  const dots = order.map((idx) =>
    h('button', {
      type: 'button',
      class: 't38z-dot',
      'aria-label': K.tasks[idx].label,
      onClick: () => select(idx),
    }),
  )
  const dotBar = h('div', { class: 't38z-dots', role: 'group', 'aria-labelledby': heading }, ...dots)
  const srHead = h('h2', { id: heading, class: 'visually-hidden' }, K.label)
  const pebbleLayer = h('div', { class: 't38z-pebbles' }, ...order.map((i) => pebbles[i]))
  const binLayer = h('div', { class: 'task-bin-list t38z-bins' }, ...bins)
  const actions = h('div', { class: 't38z-actions' }, compare, reset)

  const root = h('div', { class: 'task-sorting t38z', role: 'group', 'aria-label': K.art },
    srHead, bg, tally, whisper, binLayer, pebbleLayer, dotBar, actions)
  ctx.art.append(root)

  function hitTray(x: number, y: number): number {
    if (!curGeo) return -1
    let best = -1, bd = Infinity
    curGeo.trays.forEach((tb, j) => {
      const rx = tb.w * 0.62, ry = tb.h * 0.92
      const nx = (x - tb.x) / rx, ny = (y - tb.y) / ry
      const d = nx * nx + ny * ny
      if (d <= 1.25 && d < bd) (bd = d), (best = j)
    })
    return best
  }

  function placeTrays(G: Geo) {
    root.classList.toggle('is-wide', G.wide)
    const deg = G.wide ? (Math.atan(G.slope) * 180) / Math.PI : 0
    G.trays.forEach((tb, j) => {
      const face = trayFaces[j]
      const fh = face ? face.fh : tb.h * 0.25
      Object.assign(bins[j].style, {
        left: `${f1(tb.x - tb.w * 0.52)}px`,
        top: `${f1(tb.y - tb.h * 0.58)}px`,
        width: `${f1(tb.w * 1.04)}px`,
        height: `${f1(tb.h * 1.18 + fh)}px`,
        '--tilt': `${deg.toFixed(2)}deg`,
      })
    })
    // Position quiet dot bar & compare/reset seal cleanly around the rattan basket
    if (G.wide) {
      const bx = clamp(G.basket.x + G.basket.w * 0.08, 128, G.W * 0.22)
      const by = clamp(G.basket.y - G.basket.h * 0.56, G.H * 0.52, G.H - 135)
      Object.assign(dotBar.style, { left: `${f1(bx)}px`, top: `${f1(by + 58)}px` })
      Object.assign(actions.style, { left: `${f1(bx)}px`, top: `${f1(by - 8)}px` })
    } else {
      Object.assign(dotBar.style, { left: `${f1(G.W * 0.5)}px`, top: `${f1(G.H - 18)}px` })
      Object.assign(actions.style, { left: `${f1(G.W * 0.5)}px`, top: `${f1(G.H * 0.855)}px` })
    }
  }

  function positionPebbles() {
    if (!curGeo) return
    const G = curGeo
    const unplaced = order.filter((i) => assignment[i] < 0)
    const inTray: number[][] = K.trays.map(() => [])
    order.forEach((i) => {
      if (assignment[i] >= 0) inTray[assignment[i]].push(i)
    })

    // 1) Active unplaced pebble floats gracefully above the woven rattan basket; other unplaced stones nestle inside the basket mouth
    const basketWait = unplaced.filter((i) => i !== active)
    const heldX = G.wide ? clamp(G.basket.x + G.basket.w * 0.08, 128, G.W * 0.22) : G.W * 0.5
    const heldY = G.wide ? clamp(G.basket.y - G.basket.h * 0.62, G.H * 0.46, G.H - 150) : G.H * 0.855

    unplaced.forEach((i) => {
      const btn = pebbles[i]
      const isHeld = i === active && !compared
      btn.dataset.state = isHeld ? 'held' : 'basket'
      if (isHeld) {
        pebPos[i] = { x: heldX, y: heldY }
      } else {
        const k = basketWait.indexOf(i)
        const total = Math.max(1, basketWait.length)
        const col = k % 4, row = Math.floor(k / 4)
        const spreadX = G.basket.w * (G.wide ? 0.52 : 0.44)
        const u = total <= 1 ? 0 : (col / Math.max(1, Math.min(total, 4) - 1) - 0.5) * spreadX
        const bx = G.basket.x + u + (row ? 8 : -4)
        const by = G.basket.y - G.basket.h * (G.wide ? 0.14 : 0.12) + (row ? 9 : -4) + Math.sin(i * 2.1) * 3
        pebPos[i] = { x: bx, y: by }
      }
      if (!drag || drag.idx !== i) {
        btn.style.transform = `translate3d(${f1(pebPos[i].x)}px, ${f1(pebPos[i].y)}px, 0)`
      }
    })

    // 2) Placed pebbles settle organically inside the painted hollow of their chosen tray
    inTray.forEach((list, j) => {
      const tb = G.trays[j]
      const n = list.length
      const cols = n <= 2 ? n : n <= 4 ? 2 : n <= 6 ? 3 : 4
      const rows = Math.ceil(n / Math.max(1, cols))
      list.forEach((i, k) => {
        const btn = pebbles[i]
        btn.dataset.state = 'settled'
        const r = Math.floor(k / cols), c = k % cols
        const inRow = r === rows - 1 ? n - r * cols : cols
        const u = inRow <= 1 ? 0 : (c / (inRow - 1) - 0.5) * (tb.w * (G.wide ? 0.48 : 0.6))
        const v = rows <= 1 ? -tb.h * 0.14 : ((r / (rows - 1)) - 0.5) * (tb.h * (G.wide ? 0.38 : 0.48)) - tb.h * 0.12
        const x = tb.x + u + Math.sin(i * 3.1) * 3
        const y = tb.y + v + u * G.slope * 0.55 + Math.cos(i * 2.3) * 2
        pebPos[i] = { x, y }
        if (!drag || drag.idx !== i) {
          btn.style.transform = `translate3d(${f1(x)}px, ${f1(y)}px, 0)`
        }
      })
    })
  }

  const paint = () => {
    const w = bg.clientWidth, hh = bg.clientHeight
    if (w > 0 && hh > 0) {
      curGeo = geo(w, hh)
      trayFaces = paintScene(fit(cv, w, hh, dprOf(ctx.quality === 'low')), palette(), curGeo)
      placeTrays(curGeo)
      positionPebbles()
    }
  }
  ctx.onCleanup(onSize(bg, paint))
  ctx.onCleanup(onPrefs(paint))
  ctx.onCleanup(onDigit((n) => {
    if (!compared && active >= 0 && n <= bins.length) put(active, n - 1)
  }))

  function nextUnplaced(after?: number) {
    const start = after === undefined ? 0 : (order.indexOf(after) + 1) % order.length
    for (let k = 0; k < order.length; k++) {
      const idx = order[(start + k) % order.length]
      if (assignment[idx] < 0) return idx
    }
    return -1
  }

  function select(i: number) {
    active = i
    update()
    if (!compared) ctx.prompt(K.chooseTray)
  }

  function put(i: number, j: number) {
    if (compared || !bins[j]) return
    assignment[i] = j
    active = nextUnplaced(i)
    ctx.chime('tap')
    update()
  }

  function update() {
    const n = assignment.filter((j) => j >= 0).length
    root.classList.toggle('is-picking', !compared && active >= 0)
    root.classList.toggle('is-compared', compared)
    root.classList.toggle('is-all-placed', n === K.tasks.length)

    pebbles.forEach((btn, i) => {
      const j = assignment[i]
      const picked = j < 0 ? '' : K.trays[j].name
      const expert = K.trays.find((t) => t.id === K.tasks[i].expert)!
      const match = compared && picked === expert.name
      const diff = compared && picked !== expert.name
      btn.setAttribute('aria-pressed', String(active === i))
      btn.dataset.tray = j < 0 ? '' : K.trays[j].id
      btn.classList.toggle('is-placed', j >= 0)
      btn.classList.toggle('is-match', match)
      btn.classList.toggle('is-diff', diff)
      btn.title = compared ? `${K.tasks[i].label} — ${K.tasks[i].why}` : K.tasks[i].label
      const markEl = btn.querySelector('.t38z-pmark')!
      markEl.textContent = match ? '✓' : diff ? '·' : ''
    })

    dots.forEach((d, pos) => {
      const idx = order[pos]
      d.classList.toggle('is-cur', idx === active)
      d.classList.toggle('is-done', assignment[idx] >= 0)
      d.classList.toggle('is-match', compared && assignment[idx] >= 0 && K.trays[assignment[idx]].id === K.tasks[idx].expert)
      d.classList.toggle('is-diff', compared && assignment[idx] >= 0 && K.trays[assignment[idx]].id !== K.tasks[idx].expert)
    })

    bins.forEach((btn, j) => {
      const cnt = assignment.filter((v) => v === j).length
      btn.dataset.count = String(cnt)
      binCounts[j].textContent = cnt > 0 ? String(cnt) : ''
      btn.disabled = compared
    })

    tally.textContent = compared
      ? fill(K.match, { n: K.tasks.filter((t, i) => K.trays[assignment[i]].id === t.expert).length, total: K.tasks.length })
      : fill(K.placed, { n, total: K.tasks.length })

    // Quiet misty calligraphy whisper in upper-left sky when inspecting a placed stone or comparing
    if (compared) {
      if (active >= 0) {
        const t = K.tasks[active]
        const picked = K.trays[assignment[active]].name
        const expert = K.trays.find((x) => x.id === t.expert)!
        whisperTitle.textContent = t.label
        whisperBody.textContent = picked === expert.name ? t.why : `${fill(K.compareLabels, { picked, expert: expert.name })}. ${t.why}`
      } else {
        whisperTitle.textContent = K.label
        whisperBody.textContent = K.why
      }
      whisper.hidden = false
    } else if (active >= 0 && assignment[active] >= 0) {
      whisperTitle.textContent = K.tasks[active].label
      whisperBody.textContent = K.trays[assignment[active]].name
      whisper.hidden = false
    } else {
      whisper.hidden = true
    }

    compare.hidden = n < K.tasks.length || compared
    reset.hidden = !compared
    positionPebbles()
    if (!compared) ctx.prompt(n === K.tasks.length ? K.pullPrompt : active >= 0 ? K.chooseTray : K.prompt)
  }

  function review() {
    if (assignment.includes(-1)) return
    compared = true
    active = order[0]
    ctx.chime('ok')
    update()
    ctx.insight(K.insight, [K.expertNote, K.detail, K.jobs])
  }

  update()
}
