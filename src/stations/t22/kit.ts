import './kit.css'
import { fill, h, s } from '../../core/dom'
import type { Fact } from '../../core/content'
import type { SceneCtx } from '../types'
import { blob, curve, onSize, p2Defs, rng, stableHeight, stoneArt, stroke, type Pt } from '../../ui/part2/ink'
import { grass, hills as paintHills, mist, moon as paintMoon, paperLantern, pine, reeds, toro, wash } from '../../ui/part2/paint'

/** Garden 8 (Trạm 22–24) toolkit: one SVG + HTML overlay per scene, with shared brushes and controls. */
export const f1 = (n: number) => n.toFixed(1)
export const px = (n: number) => `${n.toFixed(1)}px`

/** Place an absolutely positioned element (left/top, optional width). */
export function put(el: HTMLElement, x: number, y: number, w?: number) {
  el.style.left = px(x)
  el.style.top = px(y)
  if (w != null) el.style.width = px(w)
}

/** Scene root at the art's stable height (no jump when the insight grows the foot); draw(W, H) on every resize. */
export function stage(ctx: SceneCtx, cls: string, art: string, copies: (Fact | string | undefined)[], draw: (W: number, H: number) => void) {
  p2Defs()
  const stableH = stableHeight(ctx, copies)
  const svg = s('svg', { class: 'g8-svg', 'aria-hidden': 'true' })
  const root = h('div', { class: `g8 ${cls}` }, h('p', { class: 'visually-hidden' }, art), svg)
  ctx.art.append(root)
  const box = { W: 0, H: 0 }
  const layout = () => {
    const W = ctx.art.clientWidth
    const H = stableH(ctx.art.clientHeight)
    if (W < 40 || H < 40) return
    box.W = W
    box.H = H
    root.style.height = px(H)
    svg.setAttribute('viewBox', `0 0 ${f1(W)} ${f1(H)}`)
    draw(W, H)
  }
  ctx.onCleanup(onSize(ctx.art, layout))
  return { root, svg, box, redraw: () => box.W && draw(box.W, box.H) }
}

/** A pill button in the Part 2 style. */
export function btn(text: string, aria: string | null, onClick: () => void, cls = '') {
  return h('button', { class: `btn ghost g8-btn ${cls}`, type: 'button', 'aria-label': aria, onClick }, text)
}

/** A labelled native range slider (keyboard ← → for free); valueText gets {n} and {total}. */
export function slider(label: string, aria: string, max: number, valueText: string, onInput: (v: number) => void, ends?: [string, string]) {
  const input = h('input', { type: 'range', class: 'g8-range', min: 0, max, step: 1, value: 0, 'aria-label': aria }) as HTMLInputElement
  const set = (v: number) => {
    input.value = String(v)
    input.setAttribute('aria-valuetext', fill(valueText, { n: v, total: max }))
    input.style.setProperty('--fill', `${((v / max) * 100).toFixed(1)}%`)
  }
  set(0)
  input.addEventListener('input', () => {
    const v = Number(input.value)
    set(v)
    onInput(v)
  })
  const el = h('div', { class: 'g8-slider' },
    h('span', { class: 'g8-slider-label', 'aria-hidden': 'true' }, label),
    ends ? h('div', { class: 'g8-slider-row' }, h('span', { class: 'g8-end', 'aria-hidden': 'true' }, ends[0]), input, h('span', { class: 'g8-end', 'aria-hidden': 'true' }, ends[1])) : input)
  return { el, input, set }
}

export { paintMoon as moon, paintHills as hills, mist, wash, reeds, grass, pine, toro, paperLantern, curve, stoneArt }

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
