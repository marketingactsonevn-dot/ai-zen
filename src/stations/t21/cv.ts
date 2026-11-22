import { cssVar } from '../../core/prefs'

/**
 * Canvas helpers for station 21's painted scenes: theme tokens as RGB (read on mount and in onPrefs, never per frame),
 * fog ramps as ready strings, paint.ts SVG art baked once into sprites (same brush shapes, same ink filters), and the
 * ink robot / runner drawn limb by limb in three tones + moon rim.
 */
export type RGB = [number, number, number]

let probe: CanvasRenderingContext2D | null = null
/** Any CSS colour → RGB (the browser normalises it for us). */
export function rgb(color: string): RGB {
  probe ??= document.createElement('canvas').getContext('2d')!
  probe.fillStyle = '#000'
  probe.fillStyle = color
  const v = String(probe.fillStyle)
  if (v[0] === '#') return [parseInt(v.slice(1, 3), 16), parseInt(v.slice(3, 5), 16), parseInt(v.slice(5, 7), 16)]
  const m = v.match(/[\d.]+/g) ?? ['0', '0', '0']
  return [+m[0], +m[1], +m[2]]
}
export const mix = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]
export const col = (c: RGB, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a.toFixed(3)})`
/** n + 1 strings from a (k = 0) to b (k = 1): fogged colours chosen per draw without building strings in the frame. */
export const ramp = (a: RGB, b: RGB, n = 24, alpha = 1) => Array.from({ length: n + 1 }, (_, i) => col(mix(a, b, i / n), alpha))
export const pick = (r: string[], k: number) => r[Math.max(0, Math.min(r.length - 1, Math.round(k * (r.length - 1))))]

export interface Pal {
  dark: boolean
  paper: RGB; paper2: RGB; ink: RGB; ink2: RGB; ink3: RGB; wash: RGB; water: RGB; mist: RGB; moon: RGB; lantern: RGB
  vermilion: RGB; umbra: RGB; rockHi: RGB; rockMid: RGB; rockLo: RGB; stepHi: RGB; stepMid: RGB; stepLo: RGB; moss: RGB
  mistA: number
  /** the colour far things melt into (the sky at the horizon) */
  fog: RGB
  /** pine / reed ink: indigo wash by day, a pale moonlit ink by night (part2.css .p2p-pine) */
  tree: RGB
  serif: string
  sans: string
}
export function palette(): Pal {
  const v = (n: string) => rgb(cssVar(n))
  const dark = document.documentElement.dataset.theme === 'dark'
  const paper = v('--paper'), mist = v('--mist'), ink3 = v('--ink-3')
  const mistA = parseFloat(cssVar('--mist-a')) || 0.5
  return {
    dark, paper, paper2: v('--paper-2'), ink: v('--ink'), ink2: v('--ink-2'), ink3, wash: v('--wash'), water: v('--water'), mist,
    moon: v('--moon'), lantern: v('--lantern'), vermilion: v('--vermilion'), umbra: v('--umbra'),
    rockHi: v('--rock-hi'), rockMid: v('--rock-mid'), rockLo: v('--rock-lo'), stepHi: v('--step-hi'), stepMid: v('--step-mid'), stepLo: v('--step-lo'), moss: v('--moss-a'),
    mistA,
    fog: dark ? mix(paper, mist, 0.34) : mix(paper, mist, 0.6),
    tree: dark ? mix(ink3, paper, 0.48) : v('--wash'),
    serif: cssVar('--serif') || 'serif',
    sans: cssVar('--sans') || 'sans-serif',
  }
}

/** A canvas sized for the element box at a capped DPR; returns its 2D context already scaled to CSS px. */
export function fit(cv: HTMLCanvasElement, w: number, h: number, dprMax: number) {
  const d = Math.min(devicePixelRatio || 1, dprMax)
  cv.width = Math.max(1, Math.round(w * d))
  cv.height = Math.max(1, Math.round(h * d))
  const c = cv.getContext('2d')!
  c.setTransform(d, 0, 0, d, 0, 0)
  return { c, d }
}

/** soft: draw the shape a few times, nudged, at a fraction of the alpha — a bleeding ink edge without an SVG filter
 *  (canvas SVG filters rasterise on the main thread when the sprite is first drawn: hundreds of ms at 4× CPU) */
type Fill = { fill: string | CanvasGradient; alpha?: number; soft?: number } | null
/**
 * Bake paint.ts art (an SVG group built off-document) into a sprite: every path / ellipse / circle / rect is filled as a
 * Path2D with what `paint` says for its class (null = skip). box = the art's bounds in its own units, drawn at `scale`.
 * The sprite's anchor (art 0, 0) is returned in sprite px.
 */
export function bake(art: SVGElement, box: { x: number; y: number; w: number; h: number }, scale: number, paint: (cls: string, c: CanvasRenderingContext2D, el: Element) => Fill) {
  const cv = document.createElement('canvas')
  cv.width = Math.ceil(box.w * scale)
  cv.height = Math.ceil(box.h * scale)
  const c = cv.getContext('2d')!
  c.setTransform(scale, 0, 0, scale, -box.x * scale, -box.y * scale)
  for (const el of art.matches('path, ellipse, circle, rect') ? [art] : art.querySelectorAll('path, ellipse, circle, rect')) {
    const cls = `${el.getAttribute('class') ?? ''} ${(el.parentNode as Element | null)?.getAttribute?.('class') ?? ''}`
    const f = paint(cls, c, el)
    if (!f) continue
    const n = (a: string) => parseFloat(el.getAttribute(a) ?? '0')
    let p: Path2D
    if (el.tagName === 'path') p = new Path2D(el.getAttribute('d') ?? '')
    else if (el.tagName === 'rect') (p = new Path2D()), p.rect(n('x'), n('y'), n('width'), n('height'))
    else {
      p = new Path2D()
      const r = el.tagName === 'circle' ? [n('r'), n('r')] : [n('rx'), n('ry')]
      p.ellipse(n('cx'), n('cy'), r[0], r[1], 0, 0, Math.PI * 2)
    }
    c.fillStyle = f.fill
    const soft = f.soft ?? 0
    if (soft) {
      // three nudged passes build the same total density with a feathered, uneven edge
      c.globalAlpha = (f.alpha ?? 1) * 0.42
      for (let k = 0; k < 3; k++) {
        c.save()
        c.translate(Math.cos(k * 2.1) * soft, Math.sin(k * 2.1) * soft)
        c.fill(p)
        c.restore()
      }
    } else {
      c.globalAlpha = f.alpha ?? 1
      c.fill(p)
    }
  }
  return { cv, ax: -box.x * scale, ay: -box.y * scale, scale }
}
export type Sprite = ReturnType<typeof bake>

/** A soft round glow (radial alpha) to stamp lamps, pools of light and mist with drawImage. */
export function glow(color: RGB, size = 64, core = 0.5) {
  const cv = document.createElement('canvas')
  cv.width = cv.height = size
  const c = cv.getContext('2d')!
  const g = c.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, col(color, 1))
  g.addColorStop(core * 0.5, col(color, 0.55))
  g.addColorStop(core, col(color, 0.18))
  g.addColorStop(1, col(color, 0))
  c.fillStyle = g
  c.fillRect(0, 0, size, size)
  return cv
}

// ─────────────────────────── the ink robot ───────────────────────────

/** Gait and posture: phase 0…1 of the stride, run 0 (standing) … 1 (full stride), tip = fall angle (rad, + to the right),
 *  arms 0 swing … 1 flail out for balance, bend 0…1 crouch, lean sideways (rad). */
export interface Pose { phase: number; run: number; tip: number; arms: number; bend: number; lean: number }
export const pose = (): Pose => ({ phase: 0, run: 0, tip: 0, arms: 0, bend: 0, lean: 0 })

/** Robot tones, built once per theme. The robots are always backlit by the moon: an ink silhouette (`ol`, the far limbs a
 *  breath lighter in `shell`), a hairline moon rim, lantern eyes; `ghost*` paint the mist-white human runner. */
export interface Tones { ol: string; shell: string; hi: string; lo: string; rim: string; joint: string; ceramic: string; nickel: string; seam: string; visor: string; eye: string; ghost: string; ghostEdge: string; shadow: string }
export function tones(p: Pal, k = 0, _back = true): Tones {
  // fogged toward the far mist by k: the ink pales, the rim fades
  const ink = p.dark ? mix(p.paper, p.umbra, 0.62) : p.wash
  const f = (c: RGB) => mix(c, p.fog, k)
  const far = mix(ink, p.fog, 0.1)
  const rimC = p.dark ? p.moon : mix(p.moon, [255, 255, 255], 0.6)
  return {
    ol: col(f(ink)), shell: col(f(far)), hi: col(f(mix(ink, p.fog, 0.4))), lo: col(f(ink), 0.22),
    ceramic: col(f(p.dark ? [155, 164, 157] : [167, 181, 178])), nickel: col(f(p.dark ? [100, 119, 120] : [105, 123, 124])), seam: col(f(p.dark ? [231, 199, 142] : [166, 98, 73])),
    rim: col(rimC, 0.95 * (1 - k * 0.75)), joint: col(f(mix(ink, p.fog, 0.1))), visor: col(f(mix(ink, p.fog, 0.32))), eye: col(p.lantern),
    ghost: p.dark ? col(mix(p.mist, p.moon, 0.4), 0.55) : 'rgba(255,255,255,0.86)', ghostEdge: p.dark ? col(p.moon, 0.45) : col(p.ink3, 0.5),
    shadow: col(p.umbra, p.dark ? 0.5 : 0.22),
  }
}
/** Tones fogged in steps (index 0 = clear … n = almost mist), chosen per draw. */
export const toneRamp = (p: Pal, back = true, n = 8) => Array.from({ length: n + 1 }, (_, i) => tones(p, (i / n) * 0.92, back))

// joint positions in body metres (x right as seen by the camera, y up from the feet), reused: no allocation per frame
const J = new Float32Array(40)
// indices into J: x at i, y at i + 1
const HIP_L = 0, HIP_R = 2, KNEE_L = 4, KNEE_R = 6, FOOT_L = 8, FOOT_R = 10, SH_L = 12, SH_R = 14, EL_L = 16, EL_R = 18, HAND_L = 20, HAND_R = 22, NECK = 24, HEAD = 26, WAIST = 28, CHEST = 30
const LIFT = new Float32Array(2)
const SWING = new Float32Array(2)

/** The pose's joints in body metres (x right, y up from the feet): [x, y] pairs at the exported indices. Shared buffer. */
export function joints(p: Pose, human = false) {
  skeleton(p, human)
  return J
}
export const JI = { HEAD: 26, HAND_L: 20, HAND_R: 22, KNEE_L: 4, KNEE_R: 6, NECK: 24 }

function skeleton(p: Pose, human: boolean) {
  const T = Math.PI * 2
  const sway = 0.025 * p.run * Math.sin(T * p.phase)
  const hipY = (human ? 0.98 : 0.94) - 0.25 * p.bend + 0.035 * p.run * Math.cos(2 * T * p.phase)
  const stride = p.run * (human ? 0.38 : 0.34)
  for (let k = 0; k < 2; k++) {
    const side = k ? 1 : -1
    const ph = ((p.phase + k * 0.5) % 1 + 1) % 1
    const flight = Math.max(0, Math.sin(Math.PI * (ph - 0.52) / 0.48))
    const fore = Math.cos(T * ph)
    const lift = p.run * flight ** 1.32
    LIFT[k] = lift
    SWING[k] = -fore * p.run
    const hip = k ? HIP_R : HIP_L, knee = k ? KNEE_R : KNEE_L, foot = k ? FOOT_R : FOOT_L
    J[hip] = sway + side * 0.09
    J[hip + 1] = hipY
    // The forward direction recedes diagonally into the curve. The stance foot stays on the track
    // from heel strike through toe-off while the other knee folds under the pelvis.
    J[foot] = side * 0.087 - fore * stride + side * 0.1 * p.bend
    J[foot + 1] = lift * 0.36
    J[knee] = (J[hip] + J[foot]) * 0.5 - 0.035 - lift * 0.21 - p.bend * 0.11
    J[knee + 1] = hipY * 0.53 + lift * 0.21
    const sh = k ? SH_R : SH_L, elbow = k ? EL_R : EL_L, hand = k ? HAND_R : HAND_L
    J[sh] = sway * 0.5 + side * (human ? 0.14 : 0.185) - 0.06 * p.run
    J[sh + 1] = hipY + (human ? 0.5 : 0.47) + side * 0.018 * p.run * fore
    J[elbow] = J[sh] + 0.19 * p.run * fore + side * (0.026 + 0.17 * p.arms)
    J[elbow + 1] = J[sh+1] - 0.245 + 0.08 * p.run * fore + 0.19 * p.arms
    J[hand] = J[elbow] - 0.18 * p.run * (1 - p.arms) + side * (0.012 + 0.17 * p.arms)
    J[hand + 1] = J[elbow + 1] - 0.215 + 0.295 * p.run - 0.085 * p.run * fore + 0.14 * p.arms
  }
  J[WAIST] = sway; J[WAIST + 1] = hipY + 0.06
  J[CHEST] = sway * 0.7 - 0.055 * p.run; J[CHEST + 1] = hipY + (human ? 0.46 : 0.44)
  J[NECK] = sway * 0.6 - 0.066 * p.run; J[NECK + 1] = hipY + (human ? 0.56 : 0.53)
  J[HEAD] = sway * 0.6 - 0.088 * p.run; J[HEAD + 1] = hipY + (human ? 0.68 : 0.67)
}

export const FRONT = 1, BACK = 2, HUMAN = 4

// The helpers run synchronously inside figure(); clear the context afterward so the module cannot retain a scene.
let FR = false, OL = 0.01
const nearArm = (k: number) => (FR ? SWING[k] < 0 : SWING[k] > 0)

/**
 * Draw the robot (or a runner with HUMAN) standing at screen (x, y) — the point between its feet — k px per metre.
 * The robot is always backlit: one ink silhouette, far limbs a breath paler, a hairline moon rim on the moon's side.
 * flags: FRONT (seen from the front: eyes), HUMAN (the mist-white runner). rim: the moon's side, -1 left … 1 right.
 * eyes: 0 dark … 1 lit (front only). A fallen pose (tip) rests on the ground instead of sinking into it.
 */
export function figure(c: CanvasRenderingContext2D, x: number, y: number, k: number, p: Pose, t: Tones, flags: number, rim = 1, eyes = 0, alpha = 1) {
  FR = (flags & FRONT) !== 0
  const human = (flags & HUMAN) !== 0
  skeleton(p, human)
  c.save()
  try {
    // lying down, the body's half-thickness lifts it off the ground line
    c.translate(x, y - k * 0.13 * Math.abs(Math.sin(p.tip)))
    c.rotate(p.tip + p.lean)
    c.scale(k, -k) // metres, y up
    c.globalAlpha = alpha
    c.lineCap = 'round'
    c.lineJoin = 'round'
    OL = Math.max(1.3, k * 0.014) / k // a hairline: ~1.3 px or 1.4 cm
    if (human) ghostRunner(c, t)
    else robot(c, t, eyes, rim)
  } finally {
    c.restore()
  }
}

// Paths use a local chassis coordinate system. Reuse the tooling on both the race
// and the front-view comparison, with joints and a counter-swing driven by the same rig.
const spar = new Path2D('M.04 -.27 Q.11 -.53 .27 -.51 L.72 -.37 Q.89 -.33 .96 -.18 L.92 .2 .75 .32 .26 .5 Q.08 .51 .04 .27Z')
const housing = new Path2D('M.12 -.3 Q.22 -.51 .38 -.47 L.73 -.31 .85 -.16 .74 -.02 .32 .19 .15 .11Z')
const crest = new Path2D('M.15 -.28 Q.3 -.49 .43 -.43 L.72 -.29')
const piston = new Path2D('M.3 .28 L.76 .15 .9 .16 .79 .26 .31 .38Z')
const boot = new Path2D('M-.055 .09 L.04 .1 Q.085 .08 .087 .035 L.082 .013 .047 .003 -.074 .001 -.16 .014 Q-.165 .033 -.14 .052 L-.072 .073Z')
const pelvis = new Path2D('M-.142 .04 Q-.102 .102 -.037 .078 L.117 .057 .15 .018 .113 -.07 .018 -.1 -.113 -.07Z')
const spine = new Path2D('M-.12 .014 Q-.158 .14 -.184 .301 L-.166 .41 -.099 .47 .073 .495 .165 .452 .196 .402 .15 .235 .1 .051 .035 -.018Z')
const farPanel = new Path2D('M-.17 .376 Q-.155 .445 -.105 .47 L-.035 .478 -.012 .331 -.062 .227 -.132 .235Z')
const nearPanel = new Path2D('M.002 .478 L.073 .492 .155 .446 .178 .403 .146 .307 .079 .245 .023 .235 -.023 .313Z')
const neckGuard = new Path2D('M-.116 .464 L-.067 .521 .048 .534 .108 .477 .071 .452 -.029 .467Z')
const crown = new Path2D('M-.111 -.036 Q-.136 .03 -.119 .086 Q-.11 .156 -.023 .164 Q.057 .169 .096 .123 L.111 .053 .095 -.052 .059 -.104 -.019 -.116 -.079 -.084Z')
const helmetPanel = new Path2D('M-.119 .057 Q-.106 .148 -.024 .153 Q.061 .162 .092 .105 L.078 .062 .016 .034 -.063 .017Z')
const facePlate = new Path2D('M-.114 .027 L-.065 .049 .077 .063 .094 .037 .061 .004 -.068 -.011 -.104 -.006Z')
function hub(c: CanvasRenderingContext2D, index: number, r: number, t: Tones, far: boolean) {
  const x = J[index], y = J[index + 1]
  c.fillStyle = t.ol
  c.beginPath(); c.ellipse(x, y, r, r * .92, -.28, 0, Math.PI * 2); c.fill()
  c.fillStyle = far ? t.hi : t.nickel
  c.beginPath(); c.ellipse(x - .004, y + .003, r * .71, r * .69, -.28, 0, Math.PI * 2); c.fill()
  c.fillStyle = t.ol
  c.beginPath(); c.arc(x, y, r * .25, 0, Math.PI * 2); c.fill()
}
function casting(c: CanvasRenderingContext2D, a: number, b: number, width: number, t: Tones, far: boolean) {
  const dx = J[b] - J[a], dy = J[b + 1] - J[a + 1]
  c.save(); c.translate(J[a], J[a + 1]); c.rotate(Math.atan2(dy, dx)); c.scale(Math.hypot(dx,dy),width)
  c.fillStyle = t.ol; c.fill(spar)
  c.fillStyle = far ? t.hi : t.ceramic; c.fill(housing)
  c.fillStyle = far ? t.joint : t.nickel; c.fill(piston)
  c.strokeStyle = far ? t.nickel : t.rim; c.lineWidth = .022; c.stroke(crest)
  c.restore()
}
function leg(c: CanvasRenderingContext2D, k: number, t: Tones, far: boolean) {
  const hip=k?HIP_R:HIP_L, knee=k?KNEE_R:KNEE_L, ankle=k?FOOT_R:FOOT_L
  casting(c,hip,knee,.172,t,far); casting(c,knee,ankle,.117,t,far)
  hub(c,knee,.054,t,far); hub(c,ankle,.039,t,far)
  c.save(); c.translate(J[ankle],J[ankle+1]); c.rotate(-.46 * LIFT[k]); c.fillStyle=t.ol; c.fill(boot)
  c.beginPath(); c.moveTo(-.135,.03); c.quadraticCurveTo(-.074,.049,.017,.055); c.strokeStyle=far?t.nickel:t.ceramic; c.lineWidth=.019; c.stroke(); c.restore()
}
function runnerArm(c: CanvasRenderingContext2D, k: number, t: Tones, far: boolean) {
  const sh=k?SH_R:SH_L, el=k?EL_R:EL_L, hand=k?HAND_R:HAND_L
  casting(c,sh,el,.102,t,far); casting(c,el,hand,.084,t,far)
  hub(c,sh,.059,t,far); hub(c,el,.038,t,far)
  c.fillStyle=far?t.joint:t.nickel; c.beginPath(); c.ellipse(J[hand],J[hand+1],.04,.054,-.38,0,Math.PI*2); c.fill()
}
function robot(c: CanvasRenderingContext2D, t: Tones, eyes: number, rim: number) {
  runnerArm(c,0,t,true); leg(c,0,t,true); leg(c,1,t,false)
  const wx=J[WAIST], wy=J[WAIST+1]
  c.save(); c.translate(wx,wy); c.rotate((J[WAIST]-J[CHEST])*.85)
  c.fillStyle=t.ol; c.fill(pelvis); c.fill(spine)
  c.fillStyle=t.nickel; c.fill(farPanel)
  c.fillStyle=t.ceramic; c.fill(nearPanel); c.fill(neckGuard)
  c.strokeStyle=t.nickel; c.lineWidth=.017; c.beginPath()
  for(let i=0;i<3;i++){ const y=.066+i*.044; c.moveTo(-.062,y+.025); c.quadraticCurveTo(.036,y,.103,y+.033) }
  c.stroke()
  c.strokeStyle=t.rim; c.lineWidth=.009; c.beginPath(); c.moveTo(.009,.472); c.quadraticCurveTo(.09,.496,.165,.424); c.stroke()
  c.strokeStyle=t.seam; c.lineWidth=.019; c.beginPath(); c.moveTo(.064,.33); c.lineTo(.119,.354); c.stroke()
  c.restore()
  c.save(); c.translate(J[HEAD],J[HEAD+1]); c.rotate(-.09)
  c.fillStyle=t.ol; c.fill(crown); c.fillStyle=t.ceramic; c.fill(helmetPanel)
  if(FR){c.fillStyle=t.visor;c.fill(facePlate);if(eyes>.02){c.globalAlpha*=eyes;c.strokeStyle=t.eye;c.lineWidth=.017;c.beginPath();c.moveTo(-.085,.021);c.lineTo(.049,.036);c.stroke()}}
  else {c.strokeStyle=t.nickel;c.lineWidth=.014;c.beginPath();c.moveTo(-.052,-.023);c.quadraticCurveTo(.007,-.012,.07,.004);c.stroke();c.fillStyle=t.seam;c.fillRect(.049,-.045,.031,.014)}
  c.strokeStyle=t.rim;c.lineWidth=.008;c.beginPath();c.moveTo(-.091,.105);c.quadraticCurveTo(-.014,.19,.077,.124);c.stroke()
  c.restore()
  runnerArm(c,1,t,false)
  if(rim<0){c.fillStyle=t.rim;c.beginPath();c.ellipse(J[SH_L]-.019,J[SH_L+1]+.014,.013,.019,0,0,Math.PI*2);c.fill()}
}

// the human runner: a figure of mist, edged in moonlight
function ghostRunner(c: CanvasRenderingContext2D, t: Tones) {
  const limb = (a: number, b: number, d: number, w1: number, w2: number) => {
    c.beginPath()
    c.moveTo(J[a], J[a + 1]); c.lineTo(J[b], J[b + 1]); c.lineTo(J[d], J[d + 1])
    c.strokeStyle = t.ghostEdge
    c.lineWidth = w1 + OL * 0.8
    c.stroke()
    c.strokeStyle = t.ghost
    c.lineWidth = (w1 + w2) / 2
    c.stroke()
  }
  for (let n = 0; n < 2; n++) if (!nearArm(n)) limb(n ? SH_R : SH_L, n ? EL_R : EL_L, n ? HAND_R : HAND_L, 0.06, 0.05)
  for (let n = 0; n < 2; n++) limb(n ? HIP_R : HIP_L, n ? KNEE_R : KNEE_L, n ? FOOT_R : FOOT_L, 0.085, 0.065)
  const wx = J[WAIST], wy = J[WAIST + 1], cx = J[CHEST], cy = J[CHEST + 1]
  c.beginPath()
  c.moveTo(wx - 0.1, wy - 0.05)
  c.quadraticCurveTo(cx - 0.147, (wy + cy) / 2, cx - 0.14, cy + 0.02)
  c.quadraticCurveTo(cx, cy + 0.09, cx + 0.14, cy + 0.02)
  c.quadraticCurveTo(cx + 0.147, (wy + cy) / 2, wx + 0.1, wy - 0.05)
  c.closePath()
  c.fillStyle = t.ghost
  c.fill()
  c.strokeStyle = t.ghostEdge
  c.lineWidth = OL * 0.8
  c.stroke()
  for (let n = 0; n < 2; n++) if (nearArm(n)) limb(n ? SH_R : SH_L, n ? EL_R : EL_L, n ? HAND_R : HAND_L, 0.06, 0.05)
  c.beginPath()
  c.arc(J[HEAD], J[HEAD + 1], 0.1, 0, Math.PI * 2)
  c.fill()
  c.stroke()
}

// ─────────────────────────── bamboo, mist ───────────────────────────

/** A bamboo culm on screen from (x0, y0) to (x1, y1), w px thick: the stem, a lit edge on the moon's side, darker node
 *  rings every `seg` px along it. Colours are ready strings (no allocation). */
export function bamboo(g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, w: number, seg: number, stem: string, node: string, lit: string, side = 1) {
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * side, ny = (dx / l) * side
  g.lineCap = 'butt'
  g.strokeStyle = stem
  g.lineWidth = w
  g.beginPath()
  g.moveTo(x0, y0)
  g.lineTo(x1, y1)
  g.stroke()
  if (w < 1.6) return
  g.strokeStyle = lit
  g.lineWidth = Math.max(0.6, w * 0.22)
  g.beginPath()
  g.moveTo(x0 + nx * w * 0.28, y0 + ny * w * 0.28)
  g.lineTo(x1 + nx * w * 0.28, y1 + ny * w * 0.28)
  g.stroke()
  // node rings: short dark bands across the culm, a hair wider than it
  const n = Math.floor(l / Math.max(6, seg))
  g.strokeStyle = node
  g.lineWidth = Math.max(0.8, w * 0.28)
  g.beginPath()
  for (let i = 1; i <= n; i++) {
    const u = i / (n + 1) + 0.04 * Math.sin(i * 2.3)
    const px = x0 + dx * u, py = y0 + dy * u
    g.moveTo(px + nx * w * 0.62, py + ny * w * 0.62)
    g.lineTo(px - nx * w * 0.62, py - ny * w * 0.62)
  }
  g.stroke()
}

/** A vertical veil of mist (fog colour, alpha 0 at the top → full in the lower half → soft at the foot), stretched over a
 *  band of the screen with drawImage: the air between two depths. */
export function veil(color: RGB) {
  const cv = document.createElement('canvas')
  cv.width = 4
  cv.height = 128
  const c = cv.getContext('2d')!
  const g = c.createLinearGradient(0, 0, 0, 128)
  g.addColorStop(0, col(color, 0))
  g.addColorStop(0.55, col(color, 0.85))
  g.addColorStop(0.8, col(color, 1))
  g.addColorStop(1, col(color, 0))
  c.fillStyle = g
  c.fillRect(0, 0, 4, 128)
  return cv
}
