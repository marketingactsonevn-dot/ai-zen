import raw from '../../content/tram-33.json'
import { fill, h, nextId, s } from '../../core/dom'
import type { Fact } from '../../core/content'
import { curve, stroke } from '../../ui/part2/ink'
import type { Detail, SceneCtx } from '../types'
import { cardSheet, t33Defs } from './kit'
import './keys.css'

const K = raw.scenes.keys
function keyArt(i: number) {
  const bows = [
    'M0 2A15 15 0 1 1 -0.01 2ZM0 10A7 7 0 1 0 0.01 10Z',
    'M0 1C10 1 16 8 12 15C18 18 16 30 6 30H-6C-16 30 -18 18 -12 15C-16 8 -10 1 0 1ZM0 9A6 6 0 1 0 0.01 9Z',
    'M-14 2H14V30H-14ZM-6 9H6V22H-6Z',
    'M0 4C6 -4 18 2 12 14L0 30L-12 14C-18 2 -6 -4 0 4ZM0 11A5 5 0 1 0 0.01 11Z',
    'M0 1C11 1 16 9 16 16C16 24 10 31 0 31C-10 31 -16 24 -16 16C-16 9 -11 1 0 1ZM-3 8H3V24H-3Z',
    'M-15 4H15L9 16L15 28H-15L-9 16ZM-4 11H4V21H-4Z',
  ]
  const bits = [
    'M3 92h12v6h-6v6h8v8h-14Z', 'M3 90h9v4h5v8h-5v4h7v8h-16Z', 'M3 94h14v20h-5v-6h-4v6h-5Z', 'M3 88h8v8h6v6h-6v12h-8Z', 'M3 92h15v4h-8v4h8v4h-8v4h8v6h-15Z', 'M3 90h10v6h6v6h-6v6h8v6h-18Z',
  ]
  return s('svg', { class: 't33y-keyart', viewBox: '-20 0 40 120', 'aria-hidden': 'true' },
    s('path', { class: 't33y-keysh', d: bows[i] + `M-3.4 30h6.8v86h-6.8Z` + bits[i], transform: 'translate(2.5 3)' }),
    s('path', { class: 't33y-bronze', d: bows[i] + `M-3.4 29h6.8v87h-6.8Z` + bits[i], 'fill-rule': 'evenodd' }),
    s('path', { class: 't33y-keyink', d: stroke([[3.4, 31], [3.4, 115]], 1.4, 0.05, 0.05, 0.6) + stroke(curve([12, 6], [16, 16], [8, 28], 6), 1.6, 0.1, 0.1, 0.4) }),
    s('g', { class: 't33y-glint' }, s('path', { class: 't33y-glintp', d: stroke([[-2.2, 36], [-2.2, 70]], 1.5, 0.3, 0.3, 0.1) + stroke(curve([-12, 8], [-9, 2], [-2, 2], 6), 1.6, 0.3, 0.3, 0.1) })),
    // "ask me first": a vermilion thread wound round the shaft (shown once tied)
    s('path', { class: 't33y-thread', d: [44, 48, 52, 56].map((y) => stroke([[-5, y], [5, y - 2.5]], 1.6, 0.1, 0.1, 0.2)).join('') }),
    s('path', { class: 't33y-hit', d: 'M-10 84h20v34h-20Z' }))
}

export function keysScene(ctx: SceneCtx) {
  t33Defs()
  const groupId = nextId('agent-permissions')
  const modes = K.modes
  const values = K.keys.map(() => 0)
  const keys = K.keys.map((_, i) => keyArt(i))
  const bronze = nextId('key-bronze')
  const grain = s('svg', { class: 'permissions-rack', viewBox: '0 0 412 36', preserveAspectRatio: 'none', 'aria-hidden': 'true' },
    s('defs', null, s('linearGradient', { id: bronze, x1: 0, y1: 0, x2: 1, y2: .28 },
      s('stop', { offset: '0%', 'stop-color': 'var(--bronze-low)' }),
      s('stop', { offset: '24%', 'stop-color': 'var(--bronze-edge)' }),
      s('stop', { offset: '49%', 'stop-color': 'var(--bronze-mid)' }),
      s('stop', { offset: '87%', 'stop-color': 'var(--bronze-low)' }),
      s('stop', { offset: '100%', 'stop-color': 'var(--bronze-edge)' }))),
    s('path', { class: 'permissions-wood', d: 'M2 16Q67 13 126 15T259 13Q332 12 409 8L406 15Q318 16 259 19T126 21Q68 20 5 24Z' }),
    s('path', { class: 'permissions-wood-grain', d: 'M9 19Q92 15 149 18M158 18Q199 18 250 15M278 15Q315 13 345 14M349 12L390 11' }))
  const illustration = h('div', { class: 'permissions-keys', 'aria-hidden': 'true' }, grain,
    ...keys.map(key => h('span', { class: 'permissions-key' }, key)))
  illustration.style.setProperty('--brass', `url(#${bronze})`)
  const count = h('p', { class: 'permissions-count' })
  const brief = h('div', { class: 'permissions-brief' }, h('h2', null, K.label), h('p', { class: 'permissions-task' }, K.task), illustration, count)
  const feedback = h('p', { class: 'permissions-feedback', role: 'status' })
  const table = h('table', { class: 'permissions-table', 'aria-label': K.aria },
    h('thead', null, h('tr', null, h('th', { scope: 'col' }, K.column), ...modes.map(m => h('th', { scope: 'col' }, m)))))
  const inputs: HTMLInputElement[][] = []
  const rows = K.keys.map((item, i) => {
    inputs[i] = []
    const label = h('th', { scope: 'row' }, item.label)
    return h('tr', null, label, ...modes.map((m, value) => {
      const radio = h('input', { type: 'radio', name: groupId + '-' + i, 'aria-label': item.label + ' · ' + m })
      radio.checked = value === 0
      radio.addEventListener('change', () => {
        values[i] = value
        update()
        feedback.textContent = item.risk
      })
      inputs[i].push(radio)
      return h('td', null, h('label', { class: 'permission-choice' }, radio))
    }))
  })
  table.append(h('tbody', null, ...rows))
  const submit = h('button', { type: 'button', class: 'permissions-submit', onClick: evaluate }, K.check)
  const reset = h('button', { type: 'button', class: 'permissions-reset', onClick: () => {
    values.fill(0)
    inputs.forEach(cells => { cells[0].checked = true })
    feedback.textContent = ''
    update()
    ctx.prompt(K.prompt)
    inputs[0][0].focus()
  } }, K.reset)
  const right = h('div', { class: 'permissions-controls' }, table, h('div', { class: 'permissions-actions' }, submit, reset), feedback)
  const root = h('div', { class: 'permissions-layout' }, brief, right)
  ctx.art.append(root)
  const takeaway = cardSheet(right, K.takeaway, ctx.onCleanup)
  function update() {
    ctx.clearInsight()
    takeaway.hide()
    count.textContent = fill(K.count, { n: values.filter(Boolean).length })
    keys.forEach((key, i) => key.setAttribute('data-mode', String(values[i])))
    feedback.removeAttribute('data-result')
  }
  function evaluate() {
    const extra = K.keys.filter((key, i) => !key.need && values[i] > 0)
    const missing = K.keys.some((key, i) => key.need && values[i] === 0)
    const unapproved = K.keys.some((key, i) => key.ask && values[i] !== 2)
    const ok = !extra.length && !missing && !unapproved
    const message = extra.length ? fill(K.tooMany, { n: extra.length }) + ' ' + extra.map(k => k.label).join(', ') + '.'
      : missing ? K.tooFew : unapproved ? K.needAsk : K.right
    feedback.textContent = message
    feedback.dataset.result = ok ? 'ok' : 'wrong'
    ctx.chime(ok ? 'ok' : 'low')
    if (ok) {
      ctx.insight(K.insight as Fact, K.detail as Detail)
      takeaway.show()
    } else ctx.prompt(message, 'wrong')
  }
  update()
  ctx.prompt(K.prompt)
}
