import './kit.css'
import { blob, curve, rng, stroke, type Pt } from '../../ui/part2/ink'
import { hills as paintHills, mist, moon as paintMoon, reeds, wash } from '../../ui/part2/paint'
import type { SceneCtx } from '../types'

/** Garden 8 (Trạm 22–24) shared brush helpers. */
export const f1 = (n: number) => n.toFixed(1)

export { paintMoon as moon, paintHills as hills, mist, wash, reeds, curve }

/** Draw a path in (WAAPI on stroke-dashoffset, pathLength 1); nothing under reduced motion. */
export function drawIn(ctx: SceneCtx, el: SVGPathElement, ms = 1200, delay = 0) {
  el.setAttribute('pathLength', '1')
  el.style.strokeDasharray = '1'
  if (ctx.reduced) return
  el.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: ms, delay, easing: 'cubic-bezier(.3,.1,.2,1)', fill: 'backwards' })
}

/** Text width for the serif face at size 1 (canvas measure, read once per call; no layout). */
let measureCtx: CanvasRenderingContext2D | null = null
let serif = ''
export function measure(text: string, size: number) {
  measureCtx ??= document.createElement('canvas').getContext('2d')
  if (!serif) serif = getComputedStyle(document.documentElement).getPropertyValue('--serif').trim() || 'serif'
  if (!measureCtx) return text.length * size * 0.5
  measureCtx.font = `${size}px ${serif}`
  return measureCtx.measureText(text).width
}

export { blob, stroke, rng, type Pt }
