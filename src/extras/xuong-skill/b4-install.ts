// Bench 04 · hang the scroll: pick your tool, then step through its install on a mock screen (settings pages for the
// apps, a terminal for the CLIs) and call the skill once. Steps, call and check come from the cited tools copy.
import T from '../../content/xuong-skill.json'
import { fill, h } from '../../core/dom'
import { rackArt } from '../../ui/station-ink-skill'
import { bubble, cite, inline, put, stream, termLines, think, typeTerm, win, type Bench, type Ctx } from './kit'

interface Row { t: string; on?: boolean; hot?: boolean; file?: boolean }
type Screen =
  | { kind: 'app'; path: string; rows: Row[]; note?: string }
  | { kind: 'term'; lines: string[] }
  | { kind: 'chat'; me: string; acts: string[]; ai: string }
const TOOLS = T.tools, C = T.b4
const SCREENS = C.screens as unknown as { steps: Screen[]; call: Screen }[]

export function bench4(ctx: Ctx): Bench {
  const art = ctx.art(rackArt(-1), 53)
  let tool = -1, step = 0, called = false
  const picker = h('div', { class: 'xs-tools', role: 'group', 'aria-label': C.pick })
  const btns = TOOLS.items.map((t, i) => h('button', { type: 'button', class: 'xs-tool-btn', 'aria-pressed': 'false', onClick: () => pick(i) },
    h('span', { class: 'xs-tool-mark', 'aria-hidden': 'true' }, C.marks[i]), h('span', null, t.name)))
  picker.append(...btns)
  const list = h('ol', { class: 'xs-steps', role: 'list' })
  const after = h('div', { class: 'xs-tool-after' })
  const screen = h('div', { class: 'xs-screen', 'aria-live': 'polite' })
  const where = h('span')
  const count = h('span', { class: 'xs-step-count' })
  const nextBtn = h('button', { class: 'btn primary', type: 'button', onClick: () => advance() })
  const again = h('button', { class: 'btn ghost', type: 'button', onClick: () => { step = 0; called = false; render() } }, C.again)
  const body = h('div', { class: 'xs-install-body', hidden: true },
    h('div', { class: 'xs-install-steps' }, list, after),
    win(where, 'xs-mock', screen, h('div', { class: 'xs-mock-foot' }, nextBtn, again, count)))
  const empty = h('p', { class: 'xs-install-empty' }, C.empty)

  function pick(i: number) {
    tool = i
    step = 0
    called = false
    btns.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)))
    art.set(rackArt(i))
    body.hidden = false
    empty.hidden = true
    ctx.done(0)
    render()
  }
  function advance() {
    const n = TOOLS.items[tool].steps.length
    if (step < n - 1) step++
    else if (!called) { called = true; ctx.done(2) }
    if (step === n - 1) ctx.done(1)
    render()
  }
  let gen = 0 // each repaint starts a new play; older timers see a stale number and stop
  function paint(s: Screen, prior: string[]) {
    const g = ++gen, alive = () => g === gen
    if (s.kind === 'term') {
      where.textContent = C.terminal
      screen.className = 'xs-screen is-term'
      const pre = h('pre', { class: 'xs-term', tabindex: '0' }, ...termLines(prior))
      screen.replaceChildren(pre)
      typeTerm(ctx, pre, s.lines, { alive })
    } else if (s.kind === 'app') {
      where.textContent = s.path
      screen.className = 'xs-screen is-app'
      const flips: HTMLElement[] = []
      put(screen,
        h('p', { class: 'xs-crumbs' }, s.path),
        h('ul', { class: 'xs-rows', role: 'list' }, ...s.rows.map((r) => {
          // the switch this step is about starts off and flips on, as when you click it
          const flip = !!(r.hot && r.on)
          const tg = r.on != null ? h('span', { class: `xs-toggle${r.on && !flip ? ' is-on' : ''}`, role: 'img', 'aria-label': r.on ? C.on : C.off }, h('i')) : null
          if (flip && tg) flips.push(tg)
          return h('li', { class: (r.hot ? 'is-hot' : '') + (r.file ? ' is-file' : '') }, h('span', null, r.t), tg)
        })),
        s.note ? h('p', { class: 'xs-illus' }, s.note) : null)
      ctx.later(() => { if (alive()) flips.forEach((t) => t.classList.add('is-on')) }, 650)
    } else {
      where.textContent = C.chat
      screen.className = 'xs-screen is-chat'
      const reply = bubble('ai')
      screen.replaceChildren(bubble('me', s.me), reply)
      const steps = [T.stage.readNames, ...s.acts, T.stage.followSteps].map((t, i) => ({ t, ms: i ? 750 : 600 }))
      ctx.later(() => {
        if (!alive()) return
        think(ctx, reply, steps, () => stream(ctx, reply.appendChild(h('p', { class: 'xs-answer' })), s.ai, undefined, { alive }), { alive })
      }, 350)
    }
  }
  function render() {
    const t = TOOLS.items[tool], sc = SCREENS[tool], n = t.steps.length
    list.replaceChildren(...t.steps.map((s, i) => {
      const li = inline('li', s)
      li.className = i < step || called ? 'done' : i === step ? 'now' : ''
      if (i === step && !called) li.setAttribute('aria-current', 'step')
      return li
    }))
    // a terminal keeps what was typed before; app screens show one page at a time
    const shown = called ? sc.call : sc.steps[step]
    const prior = shown.kind === 'term'
      ? sc.steps.slice(0, called ? n : step).flatMap((s) => s.kind === 'term' ? s.lines : []) : []
    paint(shown, prior)
    count.textContent = called ? C.done : fill(C.step, { n: step + 1, total: n })
    nextBtn.textContent = step < n - 1 ? C.next : C.tryIt
    nextBtn.hidden = called
    again.hidden = step === 0 && !called
    put(after, ...(called ? [
      h('dl', { class: 'xs-dl' },
        h('div', null, h('dt', null, TOOLS.call), inline('dd', t.call)),
        h('div', null, h('dt', null, TOOLS.check), inline('dd', t.check))),
      t.tip ? inline('p', t.tip, 'xs-tip') : null,
    ] : []), cite(t.cite))
  }

  const sim = h('div', { class: 'xs-sim-b4' },
    h('p', { class: 'xs-label' }, C.pick), picker, empty, body,
    h('p', { class: 'xs-illus' }, T.stage.illus))
  return { sim, art: art.canvas, keep: [] }
}
