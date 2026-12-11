import './kit.css'
import '../part2/part2.css'
import { h, s } from '../../core/dom'
import type { Fact } from '../../core/content'
import { clamp, type Pt } from '../../ui/part2/ink'
import type { Detail, SceneCtx } from '../../stations/types'
import { f1 } from './art'

/**
 * Part 3's stage (Vườn Bình Minh, stations 40–60): every scene is one drawing of Mai's garden (an SVG in the shared 1200 × 720 world) with paper
 * objects laid on it (HTML, so their words wrap and they are real buttons). The view keeps a band of the world in sight
 * on any screen: wide screens see the whole garden, a phone sees the band and more sky above it.
 */

export const asFact = (f: unknown) => f as Fact
export const asDetail = (d: unknown) => d as Detail

export interface Stage {
  root: HTMLElement
  svg: SVGSVGElement
  layer: HTMLElement
  /** a narrow screen (the scene may lay its objects out differently) */
  portrait(): boolean
  /** Lay an HTML object on the drawing, centred on world point (x, y); it follows every refit. */
  put(el: HTMLElement, x: number, y: number): void
  /** Where an object was last put. */
  where(el: HTMLElement): Pt
  toWorld(e: { clientX: number; clientY: number }): Pt
  /** Called on the first fit and whenever the screen turns between wide and narrow. */
  onFit(fn: (portrait: boolean) => void): void
}

export function stage(ctx: SceneCtx, o: { cls: string; band: [number, number]; aria: string; art: SVGElement[]
  /** on a phone, the share of the extra height that becomes sky (0.6); a scene whose voice carries many buttons asks for more */
  sky?: number }): Stage {
  const svg = s('svg', { class: 'p3-world', role: 'img', 'aria-label': o.aria, preserveAspectRatio: 'xMidYMid meet' }, ...o.art)
  const layer = h('div', { class: 'p3-layer' })
  const root = h('div', { class: `part3 ${o.cls}` }, svg, layer)
  ctx.art.append(root)
  const spots = new Map<HTMLElement, Pt>()
  const fits: ((p: boolean) => void)[] = []
  let vb = { x: 0, y: 0, w: 1200, h: 720 }, k = 1, portrait: boolean | null = null
  const place = (el: HTMLElement, [x, y]: Pt) => {
    const left = (x - vb.x) * k
    el.style.left = `${f1(left)}px`
    el.style.top = `${f1((y - vb.y) * k)}px`
    // a bubble slides sideways to stay inside the scene (on every refit too); its tail still points at the speaker
    // words in the scene (and anything marked p3-keep) stay inside it: a phone, a short screen, a longer translation,
    // the summary opening under it. Its own CSS transform says where its box sits around the point (centred, hung from the top, …)
    if (el.matches('.p3-keep, .p3-inked, .p3-label') && el.offsetWidth) {
      const w = el.offsetWidth, h = el.offsetHeight, W = root.clientWidth, tf = getComputedStyle(el).transform
      const m = new DOMMatrixReadOnly(tf === 'none' ? undefined : tf)
      el.style.left = `${f1(clamp(left, 8 - m.e, Math.max(8 - m.e, W - 8 - w - m.e)))}px`
      el.style.top = `${f1(Math.min((y - vb.y) * k, root.clientHeight - 8 - h - m.f))}px`
    }
    if (el.classList.contains('p3-bubble') && !el.hidden) {
      const half = el.offsetWidth / 2, W = root.clientWidth
      el.style.setProperty('--dx', `${f1(clamp(left, 8 + half, Math.max(8 + half, W - 8 - half)) - left)}px`)
    }
  }
  const fit = () => {
    const W = root.clientWidth, H = root.clientHeight
    if (!W || !H) return
    const a = W / H
    // a short, wide screen steps back a little (up to 1500 wide) so the voice above and the prompt below leave the yard room
    const w = Math.max(clamp(720 * a, o.band[1] - o.band[0], 1200), Math.min(660 * a, 1500))
    const hh = w / a
    const x = w > 1200 ? 600 - w / 2 : clamp((o.band[0] + o.band[1]) / 2 - w / 2, 0, 1200 - w)
    // a short view loses more sky than sand; a tall one gains sky (and a little sand below), more sky if the scene asks
    const y = hh <= 720 ? (720 - hh) * 0.62 : 720 + (hh - 720) * (1 - (o.sky ?? 0.6)) - hh
    vb = { x, y, w, h: hh }
    k = W / w
    svg.setAttribute('viewBox', `${f1(x)} ${f1(y)} ${f1(w)} ${f1(hh)}`)
    // a narrow view would cut the sun at its edge: it rises a little further in
    svg.querySelectorAll('[data-sun-x]').forEach((g) => {
      const sx = +g.getAttribute('data-sun-x')!, nx = clamp(sx, x + 70, x + w - 70)
      g.setAttribute('transform', nx === sx ? '' : `translate(${f1(nx - sx)} 0)`)
    })
    root.style.setProperty('--k', k.toFixed(3))
    const p = a < 0.9
    // a refit jumps the objects to their new places; only a move made by the scene slides
    root.classList.add('is-fitting')
    root.classList.toggle('is-tall', p)
    if (p !== portrait) (portrait = p), fits.forEach((f) => f(p))
    spots.forEach((pt, el) => place(el, pt))
    void root.offsetWidth
    root.classList.remove('is-fitting')
  }
  const ro = new ResizeObserver(fit)
  ro.observe(root)
  // a pressed thing that is switched off, hidden or removed would drop the focus to the top of the page:
  // the scene itself holds it instead, so the next Tab goes on inside (the scene may hand it on, the voice's row keeps its own place)
  root.tabIndex = -1
  let last: HTMLElement | null = null
  root.addEventListener('focusin', (e) => (last = e.target === root ? null : (e.target as HTMLElement)))
  const mo = new MutationObserver(() => {
    // (a switched-off button may still hold the focus until the next frame: it counts as lost)
    const ae = document.activeElement
    if (!last || (ae && ae !== document.body && ae !== last)) return
    if (last.isConnected && !last.matches(':disabled') && last.getClientRects().length && !last.closest('[hidden]')) return
    last = null
    root.focus({ preventScroll: true })
  })
  mo.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'class', 'disabled'] })
  ctx.onCleanup(() => (ro.disconnect(), mo.disconnect()))
  return {
    root, svg, layer,
    portrait: () => !!portrait,
    put(el, x, y) {
      spots.set(el, [x, y])
      if (!el.parentNode) layer.append(el)
      place(el, [x, y])
    },
    where: (el) => spots.get(el) ?? [0, 0],
    toWorld(e) {
      const r = root.getBoundingClientRect()
      return [vb.x + (e.clientX - r.left) / k, vb.y + (e.clientY - r.top) / k]
    },
    onFit(fn) {
      fits.push(fn)
      if (portrait !== null) fn(portrait)
    },
  }
}

/** Move an SVG group to world point (x, y) (CSS transitions on its class animate the walk). */
export function moveTo(g: SVGGElement, x: number, y: number, k = 1) {
  g.style.transform = `translate(${f1(x)}px, ${f1(y)}px)${k !== 1 ? ` scale(${k})` : ''}`
}

/** Put an SVG group at world point (x, y) at once, without the walk (a refit or a first placement). */
export function placeAt(g: SVGGElement, x: number, y: number, k = 1) {
  g.style.transition = 'none'
  moveTo(g, x, y, k)
  void g.getBoundingClientRect()
  g.style.transition = ''
}

/**
 * Drag an object over the drawing, or press it (click, Enter, Space). A drag ends in drop(point); a press calls tap().
 * The object follows the pointer while dragged; drop() decides where it goes after.
 */
export function grab(st: Stage, el: HTMLElement, o: { drop(p: Pt): void; tap(): void; move?(p: Pt): void; lift?(): boolean | void }) {
  let id = -1, from: Pt = [0, 0], dragging = false, swallow = false
  el.addEventListener('pointerdown', (e) => {
    if (e.button || el.hasAttribute('disabled')) return
    id = e.pointerId
    from = [e.clientX, e.clientY]
    dragging = false
    el.setPointerCapture(id)
  })
  el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return
    if (!dragging) {
      if (Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 7) return
      if (o.lift?.() === false) return void (id = -1)
      dragging = true
      el.classList.add('is-drag')
    }
    const p = st.toWorld(e)
    st.put(el, p[0], p[1])
    o.move?.(p)
  })
  const end = (e: PointerEvent, cancel = false) => {
    if (e.pointerId !== id) return
    id = -1
    if (!dragging) return
    dragging = false
    swallow = true // the click that follows a drag is not a press
    el.classList.remove('is-drag')
    o.drop(cancel ? [NaN, NaN] : st.toWorld(e))
  }
  el.addEventListener('pointerup', (e) => end(e))
  el.addEventListener('pointercancel', (e) => end(e, true))
  el.addEventListener('click', () => {
    if (swallow) return void (swallow = false)
    o.tap()
  })
}

/** Who is speaking: the worker, Mai, or nobody (the story itself). */
export type Who = 'wk' | 'mai' | ''

/**
 * The scene's one voice: the words of the scene in a single place at the top of the sky, the same place in every scene.
 * A small kicker (the day, a count), the task that stays while it is being done, the line just spoken (with a mark for
 * who said it) and the buttons for what to do next. Nothing is ever laid over the drawing's labels.
 */
export interface Voice {
  el: HTMLElement
  /** the line that stays: the job, the case, the question; with an optional kicker above it */
  task(text: string, kicker?: string): void
  kicker(text: string): void
  /** a spoken line; returns its id so a speaker can take back only its own words */
  say(text: string, who?: Who, tone?: string): number
  clear(id?: number): void
  /** the buttons under the words (replaces the row) */
  acts(...b: (HTMLElement | null | false | undefined)[]): void
}

const voices = new WeakMap<Stage, Voice>()

export function voice(st: Stage): Voice {
  const had = voices.get(st)
  if (had) return had
  const kick = h('b', { class: 'p3-kick' })
  const task = h('p', { class: 'p3-task' })
  const line = h('p', { class: 'p3-line', role: 'status' })
  const row = h('div', { class: 'p3-acts' })
  let lost = false
  const el = h('div', { class: 'p3-voice' }, kick, task, line, row)
  st.root.append(el)
  let n = 0
  const v: Voice = {
    el,
    task(text, k) {
      task.textContent = text
      if (k != null) kick.textContent = k
    },
    kicker: (text) => void (kick.textContent = text),
    say(text, who = '', tone = '') {
      // the same words again (a busy morning repeats itself): keep them still instead of fading in anew
      if (line.textContent === text && line.dataset.who === who && line.dataset.tone === tone) return n
      line.textContent = text
      line.dataset.who = who
      line.dataset.tone = tone
      line.classList.remove('is-new')
      void line.offsetWidth
      line.classList.add('is-new')
      return ++n
    },
    clear(id) {
      if (id == null || id === n) line.textContent = ''
    },
    acts: (...b) => {
      // a keyboard user pressing one of the buttons keeps their place: the same button if it stays, else the first new one,
      // also when the row empties for a moment in between, as long as nothing else has taken the focus meanwhile
      const f = document.activeElement as HTMLElement | null, had = !!f && row.contains(f)
      row.replaceChildren(...(b.filter(Boolean) as HTMLElement[]))
      const back = had && row.contains(f) ? f : row.querySelector<HTMLElement>('button')
      const idle = !document.activeElement || document.activeElement === document.body || document.activeElement === st.root
      if (back && (had || (lost && idle)) && document.activeElement !== back) back.focus({ preventScroll: true })
      lost = (had || lost) && !back
    },
  }
  voices.set(st, v)
  return v
}

/** A figure's words, said in the scene's voice (the place `at` is kept for older callers and no longer used). */
export function bubble(st: Stage, cls = '') {
  const v = voice(st), who: Who = cls.includes('is-worker') ? 'wk' : 'mai'
  let mine = -1
  return {
    el: v.el,
    say(line: string, _at?: Pt, tone: '' | 'no' | 'ask' | 'yes' = '') {
      mine = line ? v.say(line, who, tone) : (v.clear(mine), -1)
    },
    hide: () => v.clear(mine),
  }
}

/** A button in the voice's row. */
export const act = (text: string, onClick: () => void, cls = '') => h('button', { type: 'button', class: `p3-next ${cls}`.trim(), onClick }, text)

/** Words written on a thing in the drawing (a name and a small hint under it), no box: ink on the paper. */
export const inked = (name: string, hint = '', cls = '') => h('p', { class: `p3-inked ${cls}`.trim() }, h('b', null, name), hint ? h('span', null, hint) : null)

/** The same words as a button: the thing itself is what you press. */
export const spot = (name: string, hint = '', cls = '', label = '') =>
  h('button', { type: 'button', class: `p3-inked p3-spot ${cls}`.trim(), ...(label ? { 'aria-label': label } : {}) }, h('b', null, name), hint ? h('span', null, hint) : null)

/** setTimeout that is cleared when the scene leaves. */
export function timers(ctx: SceneCtx) {
  const ids = new Set<number>()
  ctx.onCleanup(() => ids.forEach((id) => clearTimeout(id)))
  return (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => (ids.delete(id), fn()), ms)
    ids.add(id)
  }
}

/** A small paper laid on the drawing (a job, a tag): a real button with its words. */
export const paper = (text: string, cls = '') => h('button', { type: 'button', class: `p3-paper ${cls}`.trim() }, h('span', null, text))

