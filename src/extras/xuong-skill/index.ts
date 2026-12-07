import './xuong-skill.css'
import T from '../../content/xuong-skill.json'
import { fill, h } from '../../core/dom'
import { PARTS, addSources } from '../../core/content'
import { prefs } from '../../core/prefs'
import { load, save } from '../../core/store'
import { setCrumb } from '../../ui/topbar'
import { icon } from '../../ui/icons'
import { heroArt, print, type Paint } from '../../ui/station-ink-skill'
import { put, type Bench, type Ctx } from './kit'
import { bench1 } from './b1-context'
import { bench2 } from './b2-router'
import { bench3 } from './b3-editor'
import { bench4 } from './b4-install'
import { bench5 } from './b5-test'
import { bench6 } from './b6-run'

const BUILD = [bench1, bench2, bench3, bench4, bench5, bench6]
const N = BUILD.length
const S = T.stage
const no = (i: number) => String(i + 1).padStart(2, '0')

/**
 * #/xuong-skill[/n] — Xưởng Skill: a workshop of six benches, one screen each. Every bench is a mock of the real tools
 * (a chat, an editor, a terminal, TikTok, a Google Sheet) with missions to finish; the panel beside it says what to do
 * and why. #/xuong-skill is the door, /1–/6 the benches, /7 the closing. Benches are built on first visit and kept;
 * the returned cleanup clears every timer, observer and print.
 */
export function render(root: HTMLElement): () => void {
  setCrumb(T.title)
  addSources(T.sources)
  root.classList.add('xs')
  const cleanups: (() => void)[] = []
  const timers = new Set<number>()
  const later = (fn: () => void, ms: number) => {
    if (prefs.reduced) return fn()
    const id = window.setTimeout(() => { timers.delete(id); fn() }, ms)
    timers.add(id)
  }
  const art = (paint: Paint, seed: number, cls = '') => {
    const p = print(paint, seed, cls)
    cleanups.push(p.dispose)
    return p
  }

  /* missions, kept between visits */
  const progress = load<Record<string, number[]>>('xs-missions', {})
  const doneOf = (b: number) => new Set(progress[b] ?? [])
  const total = (b: number) => T.benches[b].missions.length
  const complete = (b: number) => doneOf(b).size >= total(b)
  const announce = h('p', { class: 'visually-hidden', role: 'status' })

  /* ───────── door ───────── */
  const title = h('h1', { tabindex: '-1' }, T.title)
  const tiles = h('ol', { class: 'xs-door-benches', role: 'list' })
  const cta = h('div', { class: 'xs-hero-cta' })
  const door = h('section', { class: 'xs-door', 'aria-labelledby': 'xs-door-t' },
    h('div', { class: 'xs-door-grid' },
      h('div', { class: 'xs-door-text' },
        h('p', { class: 'eyebrow' }, PARTS[1].name, h('span', { class: 'xs-pill' }, T.pill)),
        Object.assign(title, { id: 'xs-door-t' }),
        h('p', { class: 'xs-lede' }, T.lede),
        h('ul', { class: 'xs-gains', role: 'list' }, ...T.gains.map((g) => h('li', null, h('b', null, g.b), g.t))),
        cta,
        h('p', { class: 'xs-meta' }, T.meta)),
      h('div', { class: 'xs-door-art' }, art(heroArt, 5, 'xs-hero-ink').canvas)),
    h('h2', { class: 'xs-door-h' }, T.rail),
    tiles)
  function renderDoor() {
    tiles.replaceChildren(...T.benches.map((b, i) => {
      const d = doneOf(i).size
      return h('li', null, h('a', { class: 'xs-tile' + (complete(i) ? ' is-done' : ''), href: `#/xuong-skill/${i + 1}`, onClick: go(i + 1) },
        h('span', { class: 'xs-tile-no' }, no(i)),
        h('span', { class: 'xs-tile-t' }, b.short),
        h('span', { class: 'xs-tile-m' }, b.mins, ' · ', fill(S.missionsOf, { n: d, total: total(i) })),
        h('span', { class: 'xs-tile-bar', 'aria-hidden': 'true' }, h('i', { style: `width:${(d / total(i)) * 100}%` }))))
    }))
    const resume = T.benches.findIndex((_, i) => !complete(i))
    const started = Object.keys(progress).length > 0
    put(cta,
      h('a', { class: 'btn primary', href: '#/xuong-skill/1', onClick: go(started && resume >= 0 ? resume + 1 : 1) },
        started && resume > 0 ? fill(S.resume, { n: no(resume) }) : T.start, icon('arrowR', 'icon sm')),
      started ? h('a', { class: 'btn ghost', href: `#/xuong-skill/${N}`, onClick: go(N) }, S.toLibrary) : null)
  }

  /* ───────── stage: panel + simulation ───────── */
  const benchNo = h('p', { class: 'xs-no' })
  const h2 = h('h2', { id: 'xs-bench-t', tabindex: '-1' })
  const artBox = h('div', { class: 'xs-panel-art' })
  const why = h('p', { class: 'xs-why' })
  const missionCount = h('span', { class: 'xs-mission-n' })
  const missionList = h('ol', { class: 'xs-missions', role: 'list' })
  const extra = h('div', { class: 'xs-panel-extra' })
  const keepBtn = h('button', { class: 'btn xs-keep-btn', type: 'button', 'aria-haspopup': 'dialog', onClick: () => openKeep() })
  const panel = h('aside', { class: 'xs-panel', 'aria-labelledby': 'xs-bench-t' },
    h('div', { class: 'xs-panel-head' }, h('div', null, benchNo, h2), artBox),
    why,
    h('section', { class: 'xs-mission-box', 'aria-label': S.missions },
      h('p', { class: 'xs-mission-head' }, h('span', null, S.missions), missionCount), missionList),
    extra,
    keepBtn)
  const simBox = h('div', { class: 'xs-sim' })
  const stage = h('section', { class: 'xs-stage', hidden: true }, panel, simBox)

  /* closing */
  const E = T.end
  const endSum = h('p', { class: 'xs-lede' })
  const end = h('section', { class: 'xs-end', hidden: true, 'aria-labelledby': 'xs-end-t' },
    h('div', { class: 'xs-end-text' },
      h('p', { class: 'eyebrow' }, E.eyebrow),
      h('h2', { id: 'xs-end-t', tabindex: '-1' }, E.title),
      endSum),
    h('div', { class: 'xs-end-art' }, art(heroArt, 9, 'xs-hero-ink').canvas),
    h('ol', { class: 'xs-week', role: 'list' }, ...E.week.map(([d, t]) => h('li', null, h('b', null, d), t))),
    h('div', { class: 'xs-end-links' },
      h('a', { class: 'btn primary', href: '#/tram/35' }, E.station),
      h('a', { class: 'btn', href: '#/do-nghe' }, E.toolkit),
      h('a', { class: 'btn ghost', href: '#/xuong-skill', onClick: go(0) }, S.toDoor)))

  /* nav bar */
  const prevBtn = h('button', { class: 'icon-btn xs-nav-step', type: 'button', onClick: () => show(cur - 1) }, icon('arrowL'))
  const nextBtn = h('button', { class: 'btn primary xs-nav-next', type: 'button', onClick: () => show(cur + 1) })
  const dots = T.benches.map((b, i) => h('a', { class: 'xs-dot', href: `#/xuong-skill/${i + 1}`, onClick: go(i + 1), 'aria-label': `${fill(T.benchNo, { n: no(i) })} · ${b.short}` },
    h('span', { 'aria-hidden': 'true' }, no(i)), h('span', { class: 'xs-dot-t', 'aria-hidden': 'true' }, b.short)))
  const nav = h('nav', { class: 'xs-nav', 'aria-label': T.rail, hidden: true },
    prevBtn, h('ol', { class: 'xs-dots', role: 'list' }, ...dots.map((d) => h('li', null, d))), nextBtn)

  const keepDlg = h('dialog', { class: 'xs-dlg xs-keep-dlg', 'aria-labelledby': 'xs-keep-t' })
  keepDlg.addEventListener('close', () => keepBtn.focus())
  cleanups.push(() => keepDlg.open && keepDlg.close())

  root.append(door, stage, end, nav, keepDlg, announce)

  /* benches, built on first visit */
  const built: (Bench | undefined)[] = []
  let cur = 0
  function bench(i: number): Bench {
    return built[i] ??= BUILD[i]({
      later,
      art,
      reduced: () => prefs.reduced,
      onCleanup: (fn) => cleanups.push(fn),
      done: (m) => {
        const d = doneOf(i)
        if (d.has(m)) return
        d.add(m)
        progress[i] = [...d].sort()
        save('xs-missions', progress)
        announce.textContent = fill(S.missionDone, { x: T.benches[i].missions[m] })
        if (cur === i + 1) renderMissions(i)
      },
    } satisfies Ctx)
  }
  function renderMissions(i: number) {
    const d = doneOf(i)
    missionList.replaceChildren(...T.benches[i].missions.map((m, j) => h('li', { class: d.has(j) ? 'is-done' : null },
      h('span', { class: 'xs-tick', 'aria-hidden': 'true' }, d.has(j) ? '✓' : String(j + 1)), m,
      h('span', { class: 'visually-hidden' }, d.has(j) ? S.doneMark : ''))))
    missionCount.textContent = fill(S.missionsOf, { n: d.size, total: total(i) })
    missionCount.classList.toggle('ok', complete(i))
    dots[i].classList.toggle('is-done', complete(i))
  }
  function openKeep() {
    const b = bench(cur - 1)
    keepDlg.replaceChildren(
      h('div', { class: 'xs-keep-head' }, h('h2', { id: 'xs-keep-t' }, fill(S.keepTitle, { n: no(cur - 1) })),
        h('button', { class: 'btn ghost', type: 'button', onClick: () => keepDlg.close() }, S.close)),
      h('div', { class: 'xs-keep-body' }, ...b.keep))
    keepDlg.showModal()
  }

  function show(i: number, focus = true) {
    cur = Math.max(0, Math.min(N + 1, i))
    const address = cur ? `#/xuong-skill/${cur}` : '#/xuong-skill'
    if (location.hash !== address) history.replaceState(null, '', address)
    door.hidden = cur !== 0
    stage.hidden = cur === 0 || cur > N
    end.hidden = cur <= N
    nav.hidden = cur === 0
    root.classList.toggle('is-door', cur === 0)
    dots.forEach((d, j) => d.toggleAttribute('aria-current', j === cur - 1))
    const here = dots[cur - 1], list = here?.closest('ol')
    if (here && list) list.scrollLeft = here.offsetLeft - (list.clientWidth - here.offsetWidth) / 2 // phones: keep the current bench in the strip
    prevBtn.setAttribute('aria-label', cur <= 1 ? S.toDoor : S.prev)
    nextBtn.replaceChildren(cur < N ? S.next : cur === N ? S.finish : S.toDoor, icon('arrowR', 'icon sm'))
    nextBtn.hidden = cur > N
    if (cur === 0) {
      renderDoor()
      if (focus) title.focus({ preventScroll: true })
    } else if (cur <= N) {
      const b = bench(cur - 1), meta = T.benches[cur - 1]
      benchNo.replaceChildren(h('span', null, fill(T.benchNo, { n: no(cur - 1) })), h('span', { class: 'xs-mins' }, meta.mins))
      h2.textContent = meta.title
      why.textContent = meta.why
      artBox.replaceChildren(...(b.art ? [b.art] : []))
      extra.replaceChildren(...(b.panel ? [b.panel] : []))
      extra.hidden = !b.panel
      stage.classList.toggle('has-form', !!b.panel)
      const n = b.keep.filter(Boolean).length
      keepBtn.hidden = n === 0
      keepBtn.replaceChildren(fill(S.keep, { n }))
      simBox.replaceChildren(b.sim)
      stage.dataset.bench = String(cur)
      renderMissions(cur - 1)
      if (focus) h2.focus({ preventScroll: true })
    } else {
      const d = T.benches.reduce((s, _, j) => s + doneOf(j).size, 0), all = T.benches.reduce((s, _, j) => s + total(j), 0)
      endSum.textContent = fill(S.endSum, { n: d, total: all })
      if (focus) end.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
    }
    root.scrollTop = 0
  }
  function go(i: number) {
    return (e: Event) => { e.preventDefault(); show(i) } // the hash is the app's router: switch benches in place
  }

  const m = location.hash.match(/^#\/xuong-skill\/(\d+)/)
  show(m ? Number(m[1]) : 0)
  return () => {
    timers.forEach((id) => clearTimeout(id))
    timers.clear()
    cleanups.forEach((fn) => fn())
  }
}
