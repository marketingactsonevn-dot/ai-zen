// Bench 01 · what a skill is: the same job handed over on three days, first by pasting instructions into the chat,
// then with a skill installed. A context meter shows what the AI is carrying (the three layers of a skill).
import T from '../../content/xuong-skill.json'
import { fill, h } from '../../core/dom'
import { findTakeaway, takeaway } from '../../ui/part2/takeaway'
import { layersArt } from '../../ui/station-ink-skill'
import { bubble, cite, seg, stream, think, win, type Bench, type Ctx } from './kit'

const C = T.b1
type Seg = keyof typeof C.seg
const MAX = C.size.paste + C.size.names + C.size.body + C.size.file

export function bench1(ctx: Ctx): Bench {
  const art = ctx.art(layersArt(1), 21)
  let mode = 0
  const day = [0, 0], result: (boolean | null)[][] = [[null, null, null], [null, null, null]]
  const logs = [h('div', { class: 'xs-chat-log', 'aria-live': 'polite' }), h('div', { class: 'xs-chat-log', 'aria-live': 'polite', hidden: true })]
  logs.forEach((l) => l.append(h('p', { class: 'xs-chat-idle' }, C.idle)))
  const seen = new Set<Seg>()
  let busy = false

  /* context meter */
  const bar = h('div', { class: 'xs-meter-bar', 'aria-hidden': 'true' })
  const total = h('span', { class: 'xs-meter-n' })
  const legend = h('div', { class: 'xs-meter-legend' })
  const layer = h('div', { class: 'xs-layer-card', 'aria-live': 'polite' })
  const layerIdle = () => { delete layer.dataset.k; layer.replaceChildren(h('p', { class: 'xs-layer-hint' }, C.layerHint)) }
  let load: Seg[] = []
  function meter(next: Seg[]) {
    load = next
    bar.replaceChildren(...load.map((k) => h('i', { class: `is-${k}`, style: `width:${(C.size[k] / MAX) * 100}%` })))
    total.textContent = fill(C.tok, { n: load.reduce((s, k) => s + C.size[k], 0).toLocaleString(T.numLocale) })
    const keys: Seg[] = mode ? ['names', 'body', 'file'] : ['paste']
    legend.replaceChildren(...keys.map((k) => h('button', {
      type: 'button', class: `xs-meter-key is-${k}${load.includes(k) ? ' is-on' : ''}${seen.has(k) ? ' is-seen' : ''}`,
      'aria-pressed': String(layer.dataset.k === k), onClick: () => showLayer(k),
    }, h('i', { 'aria-hidden': 'true' }), C.seg[k], h('small', null, fill(C.tok, { n: C.size[k].toLocaleString(T.numLocale) })))))
  }
  function showLayer(k: Seg) {
    layer.dataset.k = k
    const i = (['names', 'body', 'file'] as Seg[]).indexOf(k)
    if (i >= 0) {
      seen.add(k)
      art.set(layersArt(i + 1))
      layer.replaceChildren(h('b', null, T.layers.items[i].t), ' ', T.layers.items[i].d)
      if (seen.size === 3) ctx.done(2)
    } else layer.replaceChildren(h('b', null, C.seg.paste), ' ', C.pasteNote)
    meter(load)
    legend.querySelector<HTMLElement>(`.is-${k}`)?.focus() // the legend is redrawn: keep the keyboard on this key
  }

  /* score board: two ways × three days */
  const board = h('table', { class: 'xs-board' })
  function renderBoard() {
    board.replaceChildren(
      h('caption', { class: 'visually-hidden' }, C.board),
      h('thead', null, h('tr', null, h('th', { scope: 'col' }, C.board), ...C.days.map((d, i) => h('th', { scope: 'col' }, h('abbr', { title: d }, C.daysShort[i]))))),
      h('tbody', null, ...C.modes.map((m, r) => h('tr', { class: r === mode ? 'is-now' : null }, h('th', { scope: 'row' }, m),
        ...result[r].map((v) => h('td', { class: v == null ? null : v ? 'ok' : 'bad' }, v == null ? '·' : v ? '✓' : '✗',
          h('span', { class: 'visually-hidden' }, v == null ? '' : v ? C.ok : C.bad)))))))
  }

  const send = h('button', { class: 'btn primary', type: 'button', onClick: () => run() })
  const again = h('button', { class: 'btn ghost', type: 'button', onClick: () => {
    day[mode] = 0
    result[mode] = [null, null, null]
    logs[mode].replaceChildren(h('p', { class: 'xs-chat-idle' }, C.idle))
    sync()
  } }, C.again)
  function sync() {
    const d = day[mode]
    send.textContent = d < 3 ? fill(C.send, { day: C.days[d] }) : C.sent
    send.toggleAttribute('disabled', busy || d >= 3)
    again.hidden = d === 0
    renderBoard()
  }

  // what the skill run loads at which thinking step: name tags (always), then SKILL.md, then the reference file
  const LOADS: Record<number, [Seg[], number]> = { 0: [['names'], 1], 2: [['names', 'body'], 2], 4: [['names', 'body', 'file'], 3] }
  const SKILL_MS = [650, 600, 800, 1000, 650, 1300]
  function run() {
    const d = day[mode], m = mode, log = logs[m]
    if (d >= 3 || busy) return
    busy = true
    sync()
    log.querySelector('.xs-chat-idle')?.remove()
    log.setAttribute('aria-busy', 'true') // one announcement when the answer is complete, not one per word
    const down = () => { log.scrollTop = log.scrollHeight } // the log scrolls, never the page
    const say = <E extends HTMLElement>(el: E) => { log.append(el); down(); return el }
    const finish = (ok: boolean, why: string) => {
      result[m][d] = ok
      say(h('p', { class: `xs-verdict-line ${ok ? 'ok' : 'bad'}` }, h('b', null, ok ? C.ok : C.bad), ' ', why))
      log.removeAttribute('aria-busy')
      day[m] = d + 1
      busy = false
      if (day[m] === 3) ctx.done(m)
      sync()
    }
    say(h('p', { class: 'xs-chat-day' }, fill(C.newChat, { day: C.days[d] })))
    const plain = m === 0, p = plain ? C.plain[d] : C.skill[d]
    if (plain) {
      const paste = C.plain[d].paste
      meter(paste ? ['paste'] : [])
      say(bubble('me', p.me, paste ? h('span', { class: 'xs-attach' }, paste) : h('span', { class: 'xs-attach is-none' }, C.noPaste)))
    } else say(bubble('me', p.me))
    const steps = plain
      ? C.think.plain[d].map((t, i) => ({ t, ms: i ? 1200 : 900 }))
      : C.think.skill.map((t, i) => ({
        t, ms: SKILL_MS[i],
        on: LOADS[i] ? () => { if (mode === m) { meter(LOADS[i][0]); art.set(layersArt(LOADS[i][1])) } } : undefined,
      }))
    ctx.later(() => {
      const reply = say(bubble('ai'))
      think(ctx, reply, steps, () => {
        const answer = reply.appendChild(h('p', { class: 'xs-answer' }))
        stream(ctx, answer, p.ai, () => plain ? finish(C.plain[d].ok, C.plain[d].why) : finish(true, C.skillWhy), { tick: down })
      }, { tick: down })
    }, 450)
  }

  const modeSeg = seg(C.group, C.modes, (i) => {
    mode = i
    logs.forEach((l, j) => (l.hidden = j !== i))
    layerIdle()
    meter(i ? ['names'] : [])
    sync()
  })
  layerIdle()
  meter([])
  sync()

  const sim = h('div', { class: 'xs-sim-b1' },
    win(C.app, 'xs-chat',
      h('div', { class: 'xs-chat-top' }, modeSeg,
        h('div', { class: 'xs-meter' }, h('div', { class: 'xs-meter-head' }, h('span', null, C.meter), total), bar, legend)),
      logs[0], logs[1],
      h('div', { class: 'xs-chat-foot' }, send, again)),
    h('div', { class: 'xs-side-card' }, board, layer, h('p', { class: 'xs-illus' }, C.meterNote), cite(T.layers.cite)))

  const [, ...cols] = T.compare.head
  const tree = findTakeaway('xs-tree')
  return {
    sim,
    art: art.canvas,
    keep: [
      h('div', { class: 'xs-compare' },
        h('h3', null, C.compare),
        h('table', null,
          h('thead', null, h('tr', null, ...T.compare.head.map((t, i) => h('th', { scope: 'col', class: i === 3 ? 'is-skill' : null }, t)))),
          h('tbody', null, ...T.compare.rows.map(([q, ...cells]) => h('tr', null, h('th', { scope: 'row' }, q),
            ...cells.map((c, i) => h('td', { class: i === 2 ? 'is-skill' : null, 'data-label': cols[i] }, c))))))),
      tree ? takeaway(tree, null, ctx.onCleanup, 'below-title') : null,
    ],
  }
}
