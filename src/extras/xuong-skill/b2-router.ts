// Bench 02 · the description decides: four requests from the team arrive, the AI reads only the three name cards and
// routes each one. Vague descriptions mis-route; rewritten ones don't. Shared words are marked so the reader sees why.
import T from '../../content/xuong-skill.json'
import { fill, h } from '../../core/dom'
import { findTakeaway, takeaway } from '../../ui/part2/takeaway'
import { lampArt } from '../../ui/station-ink-skill'
import { marked, put, seg, spin, win, words, type Bench, type Ctx } from './kit'

const L = T.lamp, C = T.b2

export function bench2(ctx: Ctx): Bench {
  const art = ctx.art(lampArt(-1, false), 33)
  let mode = 0, busy = false, open = -1
  const routed: (number | null)[][] = [[null, null, null, null], [null, null, null, null]]

  const cards = L.scrolls.map(() => h('li', { class: 'xs-skill' }))
  const reqs = L.requests.map((t, i) => {
    const tag = h('span', { class: 'xs-req-tag' })
    const btn = h('button', { class: 'xs-req', type: 'button', 'aria-pressed': 'false', disabled: true, onClick: () => detail(i) },
      h('span', { class: 'xs-req-from' }, C.from[i]), h('span', { class: 'xs-req-text' }, t), tag)
    return { btn, tag }
  })
  const why = h('div', { class: 'xs-why-card', 'aria-live': 'polite' }, h('p', { class: 'xs-illus' }, C.idle))
  const score = h('p', { class: 'xs-score', 'aria-live': 'polite' })
  const runBtn = h('button', { class: 'btn primary', type: 'button', onClick: () => run() })

  function renderCards(lit = -1, scan = -1) {
    const hits = open >= 0 ? words(L.requests[open]) : new Set<string>()
    const pick = open >= 0 ? L.results[mode][open].pick : -1
    cards.forEach((li, i) => {
      const desc = mode ? L.scrolls[i].clear : L.scrolls[i].vague
      li.className = 'xs-skill' + (i === lit ? ' is-lit' : '') + (i === scan ? ' is-scan' : '') + (open >= 0 && i === pick ? ' is-picked' : '')
      li.replaceChildren(h('code', null, L.scrolls[i].name), h('p', null, ...(open >= 0 && i === pick ? marked(desc, hits) : [desc])))
    })
  }
  function renderReqs() {
    reqs.forEach(({ btn, tag }, i) => {
      const r = routed[mode][i], res = L.results[mode][i]
      btn.toggleAttribute('disabled', r == null)
      btn.setAttribute('aria-pressed', String(open === i))
      btn.classList.toggle('ok', r != null && res.ok)
      btn.classList.toggle('bad', r != null && !res.ok)
      tag.replaceChildren(...(r == null ? [] : [h('b', null, res.ok ? '✓' : '✗'), ' ', r < 0 ? C.none : fill(C.opens, { x: L.scrolls[r].name })]))
    })
    const done = routed[mode].every((r) => r != null)
    const n = L.results[mode].filter((r) => r.ok).length
    score.textContent = done ? fill(C.score, { n }) : ''
    score.className = 'xs-score' + (done ? n === 4 ? ' ok' : ' bad' : '')
    runBtn.textContent = done ? C.rerun : C.run
    runBtn.toggleAttribute('disabled', busy)
  }
  function detail(i: number) {
    open = i
    const r = L.results[mode][i]
    art.set(lampArt(r.pick, r.pick < 0 && mode === 0))
    const hits = words(L.requests[i])
    const desc = r.pick >= 0 ? (mode ? L.scrolls[r.pick].clear : L.scrolls[r.pick].vague) : ''
    const shared = r.pick >= 0 ? [...words(desc)].filter((w) => hits.has(w)) : []
    put(why,
      h('p', { class: 'xs-label' }, C.reqLabel),
      h('p', { class: 'xs-why-req' }, '“', ...marked(L.requests[i], new Set(shared)), '”'),
      h('p', { class: 'xs-why-text' }, h('b', { class: r.ok ? 'ok' : 'bad' }, r.ok ? L.ok : L.bad), r.text),
      shared.length ? h('p', { class: 'xs-why-words' }, C.matched, ' ', ...shared.flatMap((w, j) => [j ? ' ' : '', h('mark', { class: 'xs-hit' }, w)])) : null)
    renderCards()
    renderReqs()
    ctx.done(2)
  }
  function run() {
    if (busy) return
    busy = true
    open = -1
    const m = mode
    routed[m] = [null, null, null, null]
    const trace = h('ol', { class: 'xs-trace', role: 'list' })
    put(why, h('p', { class: 'xs-label' }, C.trace), trace)
    why.setAttribute('aria-busy', 'true')
    renderReqs()
    const down = () => { why.scrollTop = why.scrollHeight }
    // per job: read it, sweep the three name tags, settle on one (or none)
    const READ = 320, SWEEP = 210, SETTLE = 260, EACH = READ + 3 * SWEEP + SETTLE + 260
    L.requests.forEach((_, i) => {
      const t0 = 150 + i * EACH, res = L.results[m][i], pick = res.pick
      const ico = h('span', { class: 'xs-trace-ico', 'aria-hidden': 'true' }, spin())
      const note = h('span', { class: 'xs-trace-note' }, C.compare)
      const line = h('li', { class: 'is-now' }, ico, h('span', null, fill(C.readReq, { who: C.from[i].split(' · ')[0] }), ' ', note))
      ctx.later(() => { if (m !== mode) return; reqs[i].btn.classList.add('is-now'); trace.append(line); down() }, t0)
      for (let k = 0; k < 3; k++) ctx.later(() => { if (m === mode) renderCards(-1, k) }, t0 + READ + k * SWEEP)
      ctx.later(() => {
        if (m !== mode) return
        renderCards(pick)
        art.set(lampArt(pick, pick < 0 && m === 0))
        line.className = res.ok ? 'is-ok' : 'is-bad'
        ico.textContent = res.ok ? '✓' : '✗'
        note.textContent = `→ ${pick < 0 ? C.none : fill(C.opens, { x: L.scrolls[pick].name })}`
        reqs[i].btn.classList.remove('is-now')
        routed[m][i] = pick
        renderReqs()
      }, t0 + READ + 3 * SWEEP + SETTLE)
    })
    ctx.later(() => {
      busy = false
      why.removeAttribute('aria-busy')
      renderCards()
      renderReqs()
      if (m === mode) {
        why.append(h('p', { class: 'xs-illus' }, C.pickHint))
        down()
        ctx.done(m)
      }
    }, 150 + 4 * EACH)
  }

  const modeSeg = seg(L.group, L.modes, (i) => {
    mode = i
    open = -1
    why.replaceChildren(h('p', { class: 'xs-illus' }, routed[i].every((r) => r != null) ? C.pickHint : i ? C.idleClear : C.idle))
    art.set(lampArt(-1, false))
    renderCards()
    renderReqs()
  })
  renderCards()
  renderReqs()

  const sim = h('div', { class: 'xs-sim-b2' },
    win(C.inbox, 'xs-inbox', h('ol', { class: 'xs-reqs', role: 'list' }, ...reqs.map((r) => h('li', null, r.btn))),
      h('div', { class: 'xs-inbox-foot' }, runBtn, score)),
    win(C.list, 'xs-router',
      h('div', { class: 'xs-router-top' }, h('span', { class: 'xs-label' }, L.label), modeSeg),
      h('ol', { class: 'xs-skills', role: 'list' }, ...cards),
      why,
      h('p', { class: 'xs-illus' }, L.illus)))

  const desc = findTakeaway('xs-desc')
  return {
    sim,
    art: art.canvas,
    keep: [
      h('div', { class: 'xs-rules' }, h('h3', null, C.rules), h('ol', { role: 'list' }, ...T.rules.map((r, i) => h('li', null,
        h('span', { class: 'xs-rule-no', 'aria-hidden': 'true' }, String(i + 1)), h('b', null, r.t), h('p', null, r.d))))),
      desc ? takeaway(desc, null, ctx.onCleanup, 'below-title') : null,
    ],
  }
}
