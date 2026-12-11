import { fill, h } from '../../core/dom'
import { L } from '../../core/content'
import { codeScroll } from '../part2/code'
import { clamp, copyText, type Pt } from '../part2/ink'
import type { CodeScroll } from '../part2/types'
import type { SceneCtx } from '../../stations/types'
import { f1 } from './art'
import { asDetail, asFact, bubble, stage, timers } from './kit'

export interface SheetCopy {
  aria: string
  prompt: string
  open: string
  levels: { name: string; for: string }[]
  sheetTitle: string
  rows: string[]
  sheets: string[][]
  copy: string
  copied: string
  use: string
  realTitle: string
  realLead: string
  templates: unknown[]
  insight: unknown
  detail: unknown
}

/** A take-home sheet as plain text, ready to paste. */
export const sheetText = (R: SheetCopy, i: number) =>
  [fill(R.sheetTitle, { level: R.levels[i].name }), ...R.rows.map((r, k) => `${r}: ${R.sheets[i][k]}`)].join('\n')

/**
 * Take home: three seals (which kind of job, how tight), a sheet in plain words that a figure writes out, and the real
 * file folded on its back. The station draws the place; the seals sit on the sand, the sheet in the sky above them.
 */
export function sheetScene(ctx: SceneCtx, R: SheetCopy, o: {
  cls: string
  band: [number, number]
  art: SVGElement[]
  /** where the writer's first line is said */
  speaker: Pt
  sealAt(i: number): Pt
  /** the file name shown on the real version */
  codeTitle(i: number): string
  /** a row written in vermilion (what is never allowed) */
  mark?: number
  /** the station's own drawing answers the choice (a path lights up, a fire is hung) */
  onChoose?(i: number): void
}) {
  const later = timers(ctx)
  const st = stage(ctx, { cls: o.cls, band: o.band, aria: R.aria, art: o.art })
  const sealAt = o.sealAt
  const say = bubble(st)

  const title = h('h3', { class: 'p3-sheet-title' })
  const rows = R.rows.map((r, k) => ({ dd: h('dd'), dt: h('dt', { class: k === o.mark ? 'is-mark' : undefined }, r) }))
  const copyLabel = h('span', null, R.copy)
  let cur = -1
  const copy = h('button', { type: 'button', class: 'p3-next', onClick: async () => {
    const how = await copyText(sheetText(R, cur), sheet)
    copyLabel.textContent = how === 'copied' ? R.copied : L.copySelected
    later(() => (copyLabel.textContent = R.copy), 2400)
  } }, copyLabel)
  const codeBox = h('div', { class: 'p3-code' })
  const real = h('details', { class: 'p3-real' }, h('summary', null, R.realTitle), h('p', { class: 'p3-real-lead' }, R.realLead), codeBox)
  const seal = h('i', { class: 'p3-sheet-seal', 'aria-hidden': 'true' })
  const sheet = h('article', { class: 'p3-sheet', hidden: true }, seal, title, h('dl', null, ...rows.flatMap((r) => [r.dt, r.dd])),
    h('p', { class: 'p3-use' }, R.use), copy, real)
  st.put(sheet, 600, 108)
  const seals = R.levels.map((lv, i) => {
    const b = h('button', { type: 'button', class: `p3-seal l${i}`, 'aria-pressed': 'false', onClick: () => choose(i) },
      h('b', null, lv.name), h('span', null, lv.for))
    st.put(b, ...sealAt(i))
    return b
  })

  // a short, wide screen shows less sand: the seals rise so their captions stay inside the scene;
  // a phone is narrow: they spread over its whole width so they never touch
  const liftSeals = () => {
    const r = st.root.getBoundingClientRect()
    const [l] = st.toWorld({ clientX: r.left, clientY: r.top }), [rt] = st.toWorld({ clientX: r.right, clientY: r.top })
    const tall = st.root.classList.contains('is-tall')
    seals.forEach((b, i) => {
      const [x0, y] = sealAt(i)
      const x = tall ? l + ((rt - l) * (i + 0.5)) / seals.length : x0
      const [, floor] = st.toWorld({ clientX: r.left, clientY: r.top + st.root.clientHeight - 10 - b.offsetHeight / 2 })
      st.put(b, x, Math.min(y, floor))
    })
  }
  // the sheet ends above the seals: on a phone it climbs into the sky and scrolls inside
  const fitSheet = () => {
    liftSeals()
    if (sheet.hidden) return
    sheet.style.marginTop = '0px'
    sheet.style.maxHeight = ''
    const top = parseFloat(sheet.style.top)
    const floor = Math.min(...seals.map((b) => parseFloat(b.style.top) - b.offsetHeight / 2)) - 10
    const lift = clamp(floor - sheet.scrollHeight - top, 8 - top, 0)
    sheet.style.marginTop = `${f1(lift)}px`
    sheet.style.maxHeight = `${f1(floor - top - lift)}px`
  }
  const ro = new ResizeObserver(fitSheet)
  ro.observe(st.root)
  ctx.onCleanup(() => ro.disconnect())

  function choose(i: number) {
    const first = cur < 0
    cur = i
    seals.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)))
    sheet.hidden = false
    seal.textContent = R.levels[i].name
    title.textContent = fill(R.sheetTitle, { level: R.levels[i].name })
    rows.forEach((r, k) => (r.dd.textContent = R.sheets[i][k]))
    codeBox.replaceChildren(codeScroll(R.templates[i] as CodeScroll, { title: o.codeTitle(i) }))
    // Mai writes it out: the sheet's lines come in one after another
    sheet.classList.remove('is-writing')
    void sheet.offsetWidth
    sheet.classList.add('is-writing')
    say.hide()
    fitSheet()
    o.onChoose?.(i)
    ctx.chime('soft')
    if (!first) return
    ctx.chime('ok')
    ctx.insight(asFact(R.insight), asDetail(R.detail))
  }
  say.say(R.open, o.speaker)
  ctx.prompt(R.prompt)
  return st
}
