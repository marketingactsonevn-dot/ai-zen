// Bench 05 · test and fix: run the three test sentences against a skill's description one by one, diagnose the two that
// fail with the fix table, rewrite the description and pass 3/3. That unlocks a real run beside it: it writes 35 rows
// without asking, until a gate is added and the agent stops for your approval.
import T from '../../content/xuong-skill.json'
import { fill, h } from '../../core/dom'
import { findTakeaway, takeaway } from '../../ui/part2/takeaway'
import { benchArt } from '../../ui/station-ink-skill'
import { cite, inline, marked, put, spin, win, words, type Bench, type Ctx } from './kit'

const C = T.b5, FIX = T.fix, S = C.safe

export function bench5(ctx: Ctx): Bench {
  const art = ctx.art(benchArt, 67)
  let fixed = false, busy = false, runningAt = -1
  const got: (boolean | null)[] = C.tests.map(() => null)
  const named: (number | null)[] = C.tests.map(() => null) // the symptom the reader picked for each failing test
  const desc = h('p', { class: 'xs-desc-now' })
  const descLabel = h('p', { class: 'xs-label' })
  const rows = C.tests.map(() => h('li', { class: 'xs-test' }))
  const score = h('p', { class: 'xs-score', 'aria-live': 'polite' })
  const runBtn = h('button', { class: 'btn primary', type: 'button', onClick: () => run() })
  const applyBtn = h('button', { class: 'btn', type: 'button', hidden: true, onClick: () => { fixed = true; got.fill(null); render() } }, C.apply)

  // a button that hid or went disabled under the keyboard: hand focus to the next thing to press
  const rescue = (el: HTMLElement) => { if (!document.activeElement || document.activeElement === document.body) el.focus() }
  const passes = (i: number) => got[i] != null && got[i] === C.tests[i].want
  function renderDesc() {
    descLabel.textContent = fixed ? C.descAfter : C.descLabel
    if (!fixed) { desc.replaceChildren(C.before); return }
    const old = words(C.before)
    desc.replaceChildren(...marked(C.after, new Set([...words(C.after)].filter((w) => !old.has(w)))))
  }
  function render() {
    renderDesc()
    rows.forEach((li, i) => {
      const t = C.tests[i], g = got[i], ok = passes(i), now = runningAt === i
      li.className = 'xs-test' + (now ? ' is-now' : g == null ? '' : ok ? ' ok' : ' bad')
      const want = t.want ? C.opened : C.notOpened
      const kids: (Node | null)[] = [
        h('span', { class: 'xs-test-ico', 'aria-hidden': 'true' }, now ? spin() : g == null ? String(i + 1) : ok ? '✓' : '✗'),
        h('p', { class: 'xs-test-kind' }, fill(C.testNo, { n: i + 1 }), ' · ', t.kind),
        h('p', { class: 'xs-test-say' }, `“${t.say}”`),
        now ? h('p', { class: 'xs-test-res' }, C.reading) : h('p', { class: 'xs-test-res' },
          h('span', null, C.want, ' ', h('b', null, want)),
          h('span', null, C.got, ' ', h('b', null, g == null ? '…' : g ? C.opened : C.notOpened)),
          g == null ? null : h('span', { class: 'xs-test-badge' }, ok ? C.pass : C.fail)),
      ]
      if (g != null && !ok && !busy) {
        const pick = named[i], right = t.symptom
        kids.push(h('div', { class: 'xs-diag' },
          h('p', { class: 'xs-label' }, C.diagnose),
          h('div', { class: 'xs-chips' }, ...C.choices.map((row) => h('button', {
            type: 'button', class: 'xs-chip', 'aria-pressed': String(pick === row), 'data-row': String(row),
            // the list is redrawn: keep the keyboard on the chip just pressed
            onClick: () => { named[i] = row; render(); rows[i].querySelector<HTMLElement>(`[data-row="${row}"]`)?.focus() },
          }, FIX.rows[row][0]))),
          pick == null ? null : pick === right
            ? h('p', { class: 'xs-diag-ok' }, h('b', null, FIX.head[1], ': '), FIX.rows[right][1], '. ', h('b', null, FIX.head[2], ': '), ...inline('span', FIX.rows[right][2]).childNodes)
            : h('p', { class: 'xs-diag-no' }, fill(C.wrong, { want: t.want ? C.opened : C.notOpened, got: g ? C.opened : C.notOpened }))))
      }
      put(li, ...kids)
    })
    const ran = got.every((g) => g != null)
    const n = C.tests.filter((_, i) => passes(i)).length
    score.textContent = busy ? fill(C.running, { n: runningAt + 1 }) : ran ? fill(C.score, { n }) : ''
    score.className = 'xs-score' + (!busy && ran ? n === 3 ? ' ok' : ' bad' : '')
    const failing = C.tests.map((_, i) => i).filter((i) => got[i] != null && !passes(i))
    applyBtn.hidden = busy || fixed || !ran || !failing.length || failing.some((i) => named[i] !== C.tests[i].symptom)
    runBtn.textContent = got.some((g) => g != null) ? C.rerun : C.run
    runBtn.toggleAttribute('disabled', busy)
    if (!busy && ran && n === 3) { ctx.done(1); unlocked = true }
    renderReal()
  }
  function run() {
    if (busy) return
    busy = true
    got.fill(null)
    C.tests.forEach((t, i) => {
      ctx.later(() => { runningAt = i; render() }, 200 + i * 900)
      ctx.later(() => { got[i] = fixed ? t.got[1] : t.got[0]; runningAt = -1; render() }, 200 + i * 900 + 700)
    })
    ctx.later(() => { busy = false; ctx.done(0); render(); rescue(applyBtn.hidden ? runBtn : applyBtn) }, 200 + C.tests.length * 900)
  }

  /* the real run: steps play in; without a gate the agent writes straight away, with one it stops and asks */
  let unlocked = false, gate = false, phase: 'idle' | 'run' | 'ask' | 'write' | 'done' = 'idle', reached = -1, wrote = 0, gen = 0
  const realBody = h('div', { class: 'xs-real-body' })
  const realBtn = h('button', { class: 'btn primary', type: 'button', onClick: () => realRun() })
  const gateBtn = h('button', { class: 'btn', type: 'button', onClick: () => { gate = true; phase = 'idle'; reached = -1; renderReal(); realBtn.focus() } }, S.addGate)
  const plan = () => [...S.steps, ...(gate ? [S.gateStep] : []), S.write]
  function renderReal() {
    realBtn.hidden = gateBtn.hidden = true
    if (!unlocked) {
      put(realBody, h('div', { class: 'xs-real-lock' }, h('span', { class: 'xs-lock', 'aria-hidden': 'true' }), h('p', null, S.locked)))
      return
    }
    const steps = plan(), gateAt = gate ? steps.length - 2 : -1
    put(realBody,
      h('p', { class: 'xs-test-kind' }, S.title),
      h('p', { class: 'xs-real-say' }, `“${S.say}”`),
      h('ol', { class: 'xs-trace', role: 'list' }, ...steps.slice(0, reached + 1).map((t, i) => {
        const now = i === reached && (phase === 'run' || phase === 'write' || phase === 'ask')
        return h('li', { class: (now ? 'is-now' : 'is-ok') + (i === gateAt ? ' is-gate' : '') },
          h('span', { class: 'xs-trace-ico', 'aria-hidden': 'true' }, now ? phase === 'ask' ? '…' : spin() : '✓'),
          h('span', null, t, i === steps.length - 1 && wrote ? h('span', { class: 'xs-trace-note' }, ' · ', fill(S.written, { n: wrote })) : null))
      })),
      phase === 'ask' ? h('div', { class: 'xs-ask', role: 'group', 'aria-label': S.gateStep },
        h('p', null, S.ask),
        h('button', { class: 'btn primary', type: 'button', onClick: () => { write(); realBtn.focus() } }, S.approve)) : null,
      phase === 'done' ? h('p', { class: `xs-verdict-line ${gate ? 'ok' : 'bad'}`, role: 'status' }, h('b', null, gate ? S.ok : S.bad), ' ', gate ? S.gateDid : S.noGateDid) : null)
    realBtn.hidden = phase === 'run' || phase === 'ask' || phase === 'write'
    realBtn.textContent = phase === 'idle' ? S.run : S.rerun
    gateBtn.hidden = !(phase === 'done' && !gate)
  }
  function realRun() {
    const g = ++gen, steps = plan(), last = steps.length - 1
    phase = 'run'
    reached = -1
    wrote = 0
    for (let i = 0; i < last; i++) ctx.later(() => { if (g !== gen) return; reached = i; renderReal() }, 150 + i * 800)
    ctx.later(() => {
      if (g !== gen) return
      if (gate) { reached = last - 1; phase = 'ask'; renderReal(); rescue(realBody.querySelector<HTMLElement>('.xs-ask .btn') ?? realBtn) } else write()
    }, 150 + last * 800)
    renderReal()
  }
  function write() {
    const g = gen, last = plan().length - 1
    phase = 'write'
    reached = last
    renderReal()
    const n = S.rows, ticks = 10
    for (let k = 1; k <= ticks; k++) ctx.later(() => { if (g !== gen) return; wrote = Math.round((n * k) / ticks); renderReal() }, k * 110)
    ctx.later(() => { if (g !== gen) return; phase = 'done'; renderReal(); rescue(gateBtn.hidden ? realBtn : gateBtn); if (gate) ctx.done(2) }, ticks * 110 + 200)
  }

  render()
  const sim = h('div', { class: 'xs-sim-b5' },
    win(C.runner, 'xs-runner',
      h('div', { class: 'xs-desc-box' }, descLabel, desc, applyBtn),
      h('ol', { class: 'xs-tests', role: 'list', 'aria-live': 'polite' }, ...rows),
      h('div', { class: 'xs-runner-foot' }, runBtn, score)),
    win(C.real, 'xs-real', realBody, h('div', { class: 'xs-runner-foot' }, realBtn, gateBtn)),
    h('p', { class: 'xs-illus' }, C.illus))

  const test = findTakeaway('xs-test'), safeCard = findTakeaway('xs-safe')
  return {
    sim,
    art: art.canvas,
    keep: [
      h('div', { class: 'xs-fix' }, h('h3', null, FIX.label),
        h('table', null,
          h('thead', null, h('tr', null, ...FIX.head.map((t) => h('th', { scope: 'col' }, t)))),
          h('tbody', null, ...FIX.rows.map(([a, b, c]) => h('tr', null, h('th', { scope: 'row' }, a), h('td', null, b), inline('td', c))))),
        cite(FIX.cite)),
      test ? takeaway(test, null, ctx.onCleanup, 'below-title') : null,
      safeCard ? takeaway(safeCard, null, ctx.onCleanup, 'below-title') : null,
    ],
  }
}
