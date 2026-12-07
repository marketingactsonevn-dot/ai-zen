// Shared pieces of the Skill Workshop benches: mock app windows, chat bubbles, terminal lines, inline copy markup.
import T from '../../content/xuong-skill.json'
import { fill, h } from '../../core/dom'
import type { Fact } from '../../core/content'
import { sourceButton } from '../../ui/fact'
import type { Paint, print } from '../../ui/station-ink-skill'

type Kid = Node | string | null | false | undefined

/** What a bench gets from the workshop shell. */
export interface Ctx {
  /** a timer the shell clears when the page closes; runs at once under Reduce Motion */
  later(fn: () => void, ms: number): void
  /** a printed ink motif, disposed with the page */
  art(paint: Paint, seed: number, cls?: string): ReturnType<typeof print>
  /** mission i of this bench is done (idempotent) */
  done(i: number): void
  onCleanup(fn: () => void): void
  reduced(): boolean
}
/** What a bench gives back: the simulation, optional panel extras and the cards to take home. */
export interface Bench {
  sim: HTMLElement
  art?: HTMLCanvasElement
  panel?: HTMLElement
  keep: Kid[]
}

/** replaceChildren that skips null/false (the native one would print "null") */
export const put = (el: Element, ...kids: Kid[]) => el.replaceChildren(...kids.filter((k): k is Node | string => k != null && k !== false))

/** `code` and **bold** inside JSON copy, without innerHTML. */
export const inline = <K extends keyof HTMLElementTagNameMap>(tag: K, text: string, cls?: string) =>
  h(tag, cls ? { class: cls } : null, ...text.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((part, i) =>
    i % 2 ? part.startsWith('`') ? h('code', null, part.slice(1, -1)) : h('b', null, part.slice(2, -2)) : part))

export const cite = (f: Fact) => h('p', { class: 'xs-src' }, h('span', { class: 'xs-src-dot', 'aria-hidden': 'true' }, '●'), f.text, sourceButton(f.source, f.asOf))

export const seg = (label: string, opts: string[], on: (i: number) => void, start = 0) => {
  const btns = opts.map((t, i) => h('button', { type: 'button', 'aria-pressed': String(i === start), onClick: () => pick(i) }, t))
  const pick = (i: number) => {
    btns.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)))
    on(i)
  }
  return Object.assign(h('div', { class: 'seg xs-seg', role: 'group', 'aria-label': label }, ...btns), { pick })
}

export const copyTo = async (text: string, status: HTMLElement, done: string) => {
  try { await navigator.clipboard.writeText(text); status.textContent = done } catch { status.textContent = T.copyFail }
}

const PH = /(\[[^\]a-z]*[A-ZÀ-Ỹ][^\]a-z]*\])/ // [UPPERCASE] placeholders only, so m[1] or [0:v] stay plain
/** Line-numbered file view; `hot` lines (0-based) get a highlight. */
export function codeView(pre: HTMLElement, text: string, hot: Set<number> = new Set()) {
  const ls = text.split('\n')
  const fm = ls[0] === '---' ? ls.indexOf('---', 1) : -1
  pre.replaceChildren(...ls.map((l, i) => h('span', { class: 'xs-ln' + (i <= fm ? ' is-front' : '') + (hot.has(i) ? ' is-hot' : '') },
    h('i', { 'aria-hidden': 'true' }, String(i + 1)),
    ...l.split(PH).map((part, j) => j % 2 ? h('mark', { class: 'p2k-ph' }, part) : part))))
}

export const slug = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 64).replace(/-+$/, '')

/** A mock app window: traffic-light dots, a title, optional toolbar, body. */
export function win(title: string | Node, cls: string, ...body: Kid[]) {
  return h('div', { class: `xs-win ${cls}` },
    h('div', { class: 'xs-win-bar' },
      h('span', { class: 'xs-win-dots', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')),
      h('span', { class: 'xs-win-title' }, title)),
    ...body)
}

/** One chat message. `who` = 'me' | 'ai' | a teammate's label. */
export const bubble = (who: 'me' | 'ai', ...kids: Kid[]) => h('div', { class: `xs-msg is-${who}` }, ...kids)
/** A tool or file chip inside an AI message: "Mở skill …", "Chạy …". */
export const chip = (text: string, kind = '') => h('span', { class: `xs-act ${kind}`.trim() }, text)

/** Terminal lines: "$ " and "> " lines are what you type; the rest is output. */
export function termLines(lines: string[]) {
  return lines.map((l) => {
    const typed = /^[$>] /.test(l)
    return h('span', { class: typed ? 'xs-t-in' : l.startsWith('✓') ? 'xs-t-ok' : 'xs-t-out' },
      typed ? h('b', { 'aria-hidden': 'true' }, l.slice(0, 2)) : null, typed ? l.slice(2) : l)
  })
}

export const spin = () => h('span', { class: 'xs-spin', 'aria-hidden': 'true' })

interface Play { tick?: () => void; alive?: () => boolean }
/**
 * The AI's thinking block, as chat apps show it: each step comes in with a spinner, then the block folds into
 * "Thought for n s · m steps" (a <details> the reader can open again). `on` runs as its step starts.
 * The block is put into `host` first, so under Reduce Motion (timers run at once) everything still lands in order.
 */
export function think(ctx: Ctx, host: Element, steps: { t: string; ms: number; on?: () => void }[], after: () => void, o: Play = {}) {
  const alive = o.alive ?? (() => true)
  const list = h('ol', { class: 'xs-think-steps', role: 'list' })
  const sum = h('summary', null, spin(), T.stage.think)
  const box = h('details', { class: 'xs-think', open: true }, sum, list)
  host.append(box)
  const settle = () => list.lastElementChild?.classList.replace('is-now', 'is-done')
  let at = 0
  for (const s of steps) {
    ctx.later(() => {
      if (!alive()) return
      settle()
      list.append(h('li', { class: 'is-now' }, s.t))
      s.on?.()
      o.tick?.()
    }, at)
    at += s.ms
  }
  ctx.later(() => {
    if (!alive()) return
    settle()
    box.classList.add('is-done')
    sum.replaceChildren(h('span', { class: 'xs-think-ok', 'aria-hidden': 'true' }, '✓'), fill(T.stage.thought, { s: Math.max(1, Math.round(at / 1000)), n: steps.length }))
    box.open = false
    after()
    o.tick?.()
  }, at)
}

/** An answer written out word by word, with a caret while it streams. */
export function stream(ctx: Ctx, el: HTMLElement, text: string, after = () => {}, o: Play = {}) {
  const alive = o.alive ?? (() => true)
  const w = text.match(/\S+\s*/g) ?? [text]
  el.classList.add('is-streaming')
  w.forEach((_, i) => ctx.later(() => { if (alive()) { el.textContent = w.slice(0, i + 1).join(''); if (i % 4 === 0) o.tick?.() } }, i * 32))
  ctx.later(() => { if (!alive()) return; el.classList.remove('is-streaming'); after(); o.tick?.() }, w.length * 32)
}

/** Terminal lines played in: each command typed a few characters at a time, its output after it. */
export function typeTerm(ctx: Ctx, pre: HTMLElement, lines: string[], o: Play & { done?: () => void } = {}) {
  const alive = o.alive ?? (() => true)
  const down = () => { pre.scrollTop = pre.scrollHeight }
  let at = 0
  pre.classList.add('is-typing')
  for (const l of lines) {
    const [span] = termLines([l])
    if (/^[$>] /.test(l)) {
      const text = span.lastChild as Text, full = l.slice(2)
      const n = Math.min(full.length, 28), per = Math.ceil(full.length / n)
      ctx.later(() => { if (!alive()) return; text.data = ''; pre.append(span); down() }, at)
      for (let k = 1; k <= n; k++) ctx.later(() => { if (alive()) text.data = full.slice(0, k * per) }, at + 120 + k * 26)
      at += 120 + n * 26 + 320
    } else {
      ctx.later(() => { if (!alive()) return; pre.append(span); down() }, at)
      at += 220
    }
  }
  ctx.later(() => { if (!alive()) return; pre.classList.remove('is-typing'); o.done?.() }, at)
}

/** Words two strings share (for "the AI matched on these words"); short words and the stop-list don't count. */
const STOP = new Set(T.stop)
export const words = (t: string) => new Set(t.toLowerCase().normalize('NFC').split(/[^\p{L}\p{N}#]+/u).filter((w) => w.length > 2 && !STOP.has(w)))
export function marked(text: string, hits: Set<string>) {
  return text.split(/([\p{L}\p{N}#]+)/u).map((part, i) => i % 2 && hits.has(part.toLowerCase()) ? h('mark', { class: 'xs-hit' }, part) : part)
}
