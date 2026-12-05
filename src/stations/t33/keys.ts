import raw from '../../content/tram-33.json'
import { fill, h, nextId, s } from '../../core/dom'
import type { Fact } from '../../core/content'
import { curve, stroke } from '../../ui/part2/ink'
import type { Detail, SceneCtx } from '../types'
import { cardSheet, guard, t33Defs } from './kit'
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
  return s('svg', { class: 't33y-keyart', viewBox: '-20 0 40 124', 'aria-hidden': 'true' },
    s('circle', { class: 't33y-aura', cx: 0, cy: 18, r: 22, fill: 'url(#t33-warm)' }),
    s('path', { class: 't33y-keysh', d: bows[i] + `M-3.4 30h6.8v86h-6.8Z` + bits[i], transform: 'translate(2.8 3.5)' }),
    s('path', { class: 't33y-bronze', d: bows[i] + `M-3.4 29h6.8v87h-6.8Z` + bits[i], 'fill-rule': 'evenodd' }),
    s('path', { class: 't33y-keyink', d: stroke([[3.4, 31], [3.4, 115]], 1.4, 0.05, 0.05, 0.6) + stroke(curve([12, 6], [16, 16], [8, 28], 6), 1.6, 0.1, 0.1, 0.4) }),
    s('g', { class: 't33y-glint' }, s('path', { class: 't33y-glintp', d: stroke([[-2.2, 36], [-2.2, 70]], 1.5, 0.3, 0.3, 0.1) + stroke(curve([-12, 8], [-9, 2], [-2, 2], 6), 1.6, 0.3, 0.3, 0.1) })),
    // "ask me first": a vermilion silk cord wound round the shaft with twin knot tails
    s('path', { class: 't33y-thread', d:
      [44, 48, 52, 56].map((y) => stroke([[-5.5, y], [5.5, y - 2.5]], 1.75, 0.1, 0.1, 0.2)).join('') +
      stroke(curve([-4, 56], [-10, 66], [-8, 76], 8), 1.35, 0.1, 0.5, 0.2) +
      stroke(curve([-3, 56], [-5, 67], [-2, 74], 8), 1.2, 0.1, 0.5, 0.2) }),
    s('path', { class: 't33y-hit', d: 'M-10 84h20v34h-20Z' }))
}

/** Atmospheric cedar-and-shoji interior backdrop matching Station 33's wooden pavilion craft. */
function roomBackdrop() {
  const shojiX = [42, 102, 162, 222]
  const shojiY = [110, 210, 310, 410, 510]
  const lattice = [
    ...shojiX.map(x => `M${x} 76V564`),
    ...shojiY.map(y => `M26 ${y}H252`),
  ].join('')
  const planks = [148, 240, 336, 434, 536, 634].map(y => `M0 ${y}Q600 ${y + 3} 1200 ${y - 2}`).join('')
  return s('svg', { class: 'permissions-bg', viewBox: '0 0 1200 720', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' },
    // cedar wall planking & soft horizontal shadows
    s('path', { class: 'permissions-planks', d: planks }),
    // tall left shoji window softly glowing with moon & lantern light
    s('rect', { class: 'permissions-shoji', x: 26, y: 76, width: 226, height: 488, rx: 2 }),
    s('path', { class: 'permissions-shoji-pine', d: 'M26 248Q92 222 142 238Q178 214 222 228Q184 252 138 258Q82 268 26 286ZM26 396Q76 374 128 386Q166 368 198 380Q154 404 96 414Q54 420 26 428Z' }),
    s('path', { class: 'permissions-lattice', d: lattice }),
    s('rect', { class: 'permissions-frame', x: 24, y: 74, width: 230, height: 492, rx: 2 }),
    // warm light wash spilling from the window onto the cedar key wall
    s('ellipse', { class: 'permissions-spill', cx: 290, cy: 270, rx: 380, ry: 290, fill: 'url(#t33-warm)' }),
    s('ellipse', { class: 'permissions-moonwash', cx: 980, cy: 130, rx: 320, ry: 220, fill: 'url(#t33-cold)' }),
    // timber ceiling lintel & corner post
    s('rect', { class: 'permissions-beam', x: 0, y: 0, width: 1200, height: 34 }),
    s('rect', { class: 'permissions-post', x: 256, y: 0, width: 22, height: 720 }),
    s('rect', { class: 'permissions-post', x: 1172, y: 0, width: 28, height: 720 }),
    s('rect', { class: 'permissions-vignette', x: 0, y: 0, width: 1200, height: 720, fill: 'url(#t33y-rvig)' }))
}

export function keysScene(ctx: SceneCtx) {
  t33Defs()
  const groupId = nextId('agent-permissions')
  const modes = K.modes
  const values = K.keys.map(() => 0)
  const keys = K.keys.map((_, i) => keyArt(i))
  const keyWraps = keys.map(key => h('span', { class: 'permissions-key' }, key))
  const bronze = nextId('key-bronze')
  const grain = s('svg', { class: 'permissions-rack', viewBox: '0 0 412 36', preserveAspectRatio: 'none', 'aria-hidden': 'true' },
    s('defs', null, s('linearGradient', { id: bronze, x1: 0, y1: 0, x2: 1, y2: .28 },
      s('stop', { offset: '0%', 'stop-color': 'var(--bronze-low)' }),
      s('stop', { offset: '24%', 'stop-color': 'var(--bronze-edge)' }),
      s('stop', { offset: '49%', 'stop-color': 'var(--bronze-mid)' }),
      s('stop', { offset: '87%', 'stop-color': 'var(--bronze-low)' }),
      s('stop', { offset: '100%', 'stop-color': 'var(--bronze-edge)' }))),
    s('path', { class: 'permissions-wood-sh', d: 'M5 20Q68 17 128 19T261 17Q334 16 409 13L406 20Q318 21 261 24T128 26Q68 25 8 29Z' }),
    s('path', { class: 'permissions-wood', d: 'M2 16Q67 13 126 15T259 13Q332 12 409 8L406 15Q318 16 259 19T126 21Q68 20 5 24Z' }),
    s('path', { class: 'permissions-wood-grain', d: 'M9 19Q92 15 149 18M158 18Q199 18 250 15M278 15Q315 13 345 14M349 12L390 11' }),
    // forged iron mounting brackets & rivets
    s('rect', { class: 'permissions-bracket', x: 8, y: 12, width: 10, height: 15, rx: 1.5 }),
    s('rect', { class: 'permissions-bracket', x: 392, y: 7, width: 10, height: 15, rx: 1.5 }))
  const illustration = h('div', { class: 'permissions-keys', 'aria-hidden': 'true' }, grain, ...keyWraps)
  illustration.style.setProperty('--brass', `url(#${bronze})`)
  const count = h('p', { class: 'permissions-count' })
  const brief = h('div', { class: 'permissions-brief' }, h('h2', null, K.label), h('p', { class: 'permissions-task' }, K.task), illustration, count)
  const feedback = h('p', { class: 'permissions-feedback', role: 'status' })
  const table = h('table', { class: 'permissions-table', 'aria-label': K.aria },
    h('thead', null, h('tr', null, h('th', { scope: 'col' }, K.column), ...modes.map(m => h('th', { scope: 'col' }, m)))))
  const inputs: HTMLInputElement[][] = []
  const setFocusKey = (idx: number) => keyWraps.forEach((w, k) => w.classList.toggle('is-focus', k === idx))
  const rows = K.keys.map((item, i) => {
    inputs[i] = []
    const label = h('th', { scope: 'row' }, item.label)
    const tr = h('tr', null, label, ...modes.map((m, value) => {
      const radio = h('input', { type: 'radio', name: groupId + '-' + i, 'aria-label': item.label + ' · ' + m })
      radio.checked = value === 0
      radio.addEventListener('change', () => {
        values[i] = value
        update()
        feedback.textContent = item.risk
      })
      radio.addEventListener('focus', () => setFocusKey(i))
      radio.addEventListener('blur', () => setFocusKey(-1))
      inputs[i].push(radio)
      return h('td', null, h('label', { class: 'permission-choice' }, radio))
    }))
    tr.addEventListener('pointerenter', () => setFocusKey(i))
    tr.addEventListener('pointerleave', () => setFocusKey(-1))
    return tr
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
  const root = h('div', { class: 'permissions-scene' }, roomBackdrop(), h('div', { class: 'permissions-layout' }, brief, right))
  ctx.art.append(root)
  const takeaway = cardSheet(right, K.takeaway, ctx.onCleanup)
  function update() {
    ctx.clearInsight()
    takeaway.hide()
    count.textContent = fill(K.count, { n: values.filter(Boolean).length })
    keys.forEach((key, i) => key.setAttribute('data-mode', String(values[i])))
    rows.forEach((tr, i) => tr.dataset.mode = String(values[i]))
    feedback.removeAttribute('data-result')
  }
  function evaluate() {
    const extra = K.keys.filter((key, i) => !key.need && values[i] > 0)
    const missing = K.keys.some((key, i) => key.need && values[i] === 0)
    const unapproved = K.keys.some((key, i) => key.ask && values[i] !== 2)
    const ok = !extra.length && !missing && !unapproved
    const sendIdx = K.keys.findIndex(k => k.id === 'send')
    if (sendIdx >= 0) guard.send = values[sendIdx] !== 1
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
