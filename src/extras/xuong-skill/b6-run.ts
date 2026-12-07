// Bench 06 · the real library: watch one real-work skill run (agent log on the left; the screen it is working on, on
// the right: the sheet, TikTok's hashtag page, the script runner, the approval dialog, the report), then the shelf of
// eight downloadable skill folders, opened in a file-browser dialog.
import T from '../../content/xuong-skill.json'
import P from '../../content/xuong-skill-packs.json'
import { fill, h } from '../../core/dom'
import { download, zip } from '../../core/zip'
import { findTakeaway, takeaway } from '../../ui/part2/takeaway'
import { shelfArt } from '../../ui/station-ink-skill'
import { chip, codeView, copyTo, seg, spin, typeTerm, win, type Bench, type Ctx } from './kit'

interface Pack { id: string; team: number; title: string; job: string; needs: string; gates: number; manual?: boolean; files: { path: string; body: string }[] }
interface Run {
  ask: string
  steps: { t: string; d: string; tool?: string; file?: string; gate?: boolean }[]
  stats: { label: string; at: [number, string][] }[]
  rowsStat: number
  tagStep: number
  old: { h: string; id: string; d: string; tag: string; v: string; ok: boolean }[]
  rows: { h: string; id: string; d: string; tag: string; v: string; ok: boolean; at: number }[]
}
const PACKS = P.packs as Pack[], RUN = P.run as Run, R = T.run, LIB = T.lib, C = T.b6
/** the screen each step of RUN.steps works on, in order */
const SCREEN = ['sheet', 'tiktok', 'tiktok', 'term', 'tiktok', 'profile', 'sheet', 'sheet', 'report'] as const
const LAST = RUN.steps.length - 1
const GATE = RUN.steps.findIndex((s) => s.gate)
const valueAt = (at: [number, string][], i: number) => at.filter(([from]) => from <= i).pop()?.[1]

export function bench6(ctx: Ctx): Bench {
  const art = ctx.art(shelfArt, 79)

  /* ───── run ───── */
  // The agent plays itself: each step works for a moment (spinner), then shows its screen and moves on after a dwell.
  // It stops at the approval step until you approve. Under Reduce Motion it goes one step per press instead.
  const WORK = 750, DWELL = 2200
  let step = -1, ready = true, playing = false, gen = 0
  let shown: Record<string, string> = {}
  const log = h('ol', { class: 'xs-log', role: 'list', 'aria-live': 'polite' })
  const stats = h('dl', { class: 'xs-run-stats' })
  const screen = h('div', { class: 'xs-screen' })
  const where = h('span')
  const auto = () => !ctx.reduced()
  const playBtn = h('button', { class: 'btn primary', type: 'button', onClick: () => toggle() })
  const reset = h('button', { class: 'btn ghost', type: 'button', onClick: () => {
    gen++
    playing = false
    step = -1
    ready = true
    shown = {}
    render()
    paint()
    playBtn.focus()
  } }, R.reset)
  function toggle() {
    if (!auto() || step < 0) { playing = auto(); return advance() }
    playing = !playing
    if (playing && ready && step !== GATE) advance()
    else render()
  }
  function advance() {
    if (step >= LAST) return
    const g = ++gen
    step++
    ready = false
    if (step >= GATE) ctx.done(0)
    if (step > GATE) ctx.done(1)
    render()
    ctx.later(() => {
      if (g !== gen) return
      ready = true
      render()
      paint()
      if (playing && step !== GATE && step < LAST) ctx.later(() => { if (g === gen && playing) advance() }, DWELL)
      if (step === LAST) playing = false
    }, WORK)
  }
  const url = (hd: string, id: string) => h('span', { class: 'xs-url', title: `https://www.tiktok.com/${hd}/video/${id}` }, `…/video/${id}`)

  function sheet() {
    const written = step > GATE, checked = step >= RUN.tagStep
    const rows = step >= GATE ? RUN.rows : []
    const more = Number(valueAt(RUN.stats[RUN.rowsStat].at, step) ?? 0) - rows.length
    const anim = step === GATE ? ' is-in' : step === GATE + 1 ? ' is-write' : ''
    return h('div', { class: 'xs-gsheet' },
      h('div', { class: 'xs-gs-tabs', 'aria-hidden': 'true' }, ...C.sheetTabs.map((t, i) => h('span', { class: i === 1 ? 'is-on' : null }, t))),
      h('div', { class: 'xs-gs-wrap' }, h('table', null,
        h('thead', null, h('tr', null, h('th', { class: 'xs-gs-n' }, ''), ...R.cols.map((t) => h('th', { scope: 'col' }, t)))),
        h('tbody', null,
          ...RUN.old.map((r, i) => h('tr', { class: 'is-old' }, h('td', { class: 'xs-gs-n' }, String(i + 2)), h('td', null, r.h), h('td', null, url(r.h, r.id)), h('td', null, r.d), h('td', null, r.tag), h('td', null, r.v))),
          ...rows.map((r, i) => h('tr', { class: (written ? 'is-new' : 'is-draft') + anim, style: `--i:${i}` }, h('td', { class: 'xs-gs-n' }, String(RUN.old.length + i + 2)),
            h('td', null, r.h), h('td', null, url(r.h, r.id)), h('td', null, r.d),
            h('td', { class: checked && !r.ok ? 'is-miss' : null }, checked ? r.tag : R.pending), h('td', null, checked ? r.v : R.pending))),
          rows.length ? h('tr', { class: 'xs-run-more' }, h('td', { colspan: '6' }, fill(written ? R.moreDone : R.moreDraft, { n: more }))) : null))),
      step === GATE ? h('div', { class: 'xs-approve', role: 'dialog', 'aria-label': C.gateTitle },
        h('p', { class: 'xs-approve-t' }, C.gateTitle), h('p', null, C.gateText),
        h('div', { class: 'xs-actions' }, h('button', { class: 'btn primary', type: 'button', onClick: () => { advance(); playBtn.focus() } },
          fill(R.approve, { n: valueAt(RUN.stats[RUN.rowsStat].at, GATE) ?? '' })))) : null)
  }
  function tiktok() {
    const filtered = step >= 2, tagged = step >= RUN.tagStep
    const anim = step === 1 ? ' is-in' : step === 2 ? ' is-filter' : step === RUN.tagStep ? ' is-tag' : ''
    return h('div', { class: 'xs-tt' },
      h('div', { class: 'xs-tt-search' }, h('span', { 'aria-hidden': 'true' }, '⌕'), h('b', null, C.search),
        h('span', null, fill(C.found, { n: filtered ? valueAt(RUN.stats[2].at, step) ?? '' : valueAt(RUN.stats[1].at, step) ?? '' }), filtered ? ` · ${C.kocOnly}` : '')),
      h('ul', { class: 'xs-tt-grid' + anim, role: 'list' }, ...C.grid.map((g, i) => h('li', { class: 'xs-tt-tile' + (filtered && !g.koc ? ' is-out' : '') + (tagged && g.koc ? g.tag ? ' is-ok' : ' is-miss' : ''), style: `--hue:${(i * 47) % 360};--i:${i}` },
        h('span', { class: 'xs-tt-thumb', 'aria-hidden': 'true' }),
        h('span', { class: 'xs-tt-h' }, ...g.h.split(/(?<=\.)/).flatMap((p, k) => k ? [h('wbr'), p] : [p])),
        h('span', { class: 'xs-tt-v' }, `▶ ${g.v}`),
        filtered && !g.koc ? h('span', { class: 'xs-tt-flag' }, C.outside) : null,
        tagged && g.koc ? h('span', { class: 'xs-tt-flag' }, g.tag ? `✓ ${C.tagOk}` : C.tagMiss) : null))))
  }
  function paint() {
    const kind = step < 0 ? 'idle' : SCREEN[step], g = gen
    screen.className = `xs-screen is-${kind}`
    if (kind === 'idle') {
      where.textContent = C.browser
      screen.replaceChildren(h('div', { class: 'xs-run-idle' }, h('p', { class: 'xs-label' }, R.idle.label), h('h4', null, R.idle.t), h('p', null, R.idle.d)))
    } else if (kind === 'sheet') { where.textContent = C.sheetTitle; screen.replaceChildren(sheet()) }
    else if (kind === 'tiktok') { where.textContent = C.tiktokTitle; screen.replaceChildren(tiktok()) }
    else if (kind === 'term') {
      where.textContent = C.termTitle
      const pre = h('pre', { class: 'xs-term', tabindex: '0' })
      screen.replaceChildren(pre)
      typeTerm(ctx, pre, C.term, { alive: () => g === gen })
    } else if (kind === 'profile') {
      where.textContent = C.profileTitle
      screen.replaceChildren(h('ul', { class: 'xs-profiles is-in', role: 'list' }, ...C.profiles.map((p, i) => h('li', { class: p.late ? 'is-late' : null, style: `--i:${i}` },
        h('span', { class: 'xs-avatar', 'aria-hidden': 'true' }, p.h.slice(5, 6).toUpperCase()), h('b', null, p.h), h('span', null, p.note))),
        h('li', { class: 'is-more', style: `--i:${C.profiles.length}` }, C.profilesMore)))
    } else {
      where.textContent = C.reportTitle
      screen.replaceChildren(h('div', { class: 'xs-report' }, h('h4', null, C.reportHead), h('ul', { role: 'list', class: 'is-in' }, ...C.report.map((r, i) => h('li', { style: `--i:${i}` }, r)))))
    }
  }
  function render() {
    log.replaceChildren(
      h('li', { class: 'xs-log-ask' }, h('span', { class: 'xs-label' }, R.ask), h('p', null, `“${RUN.ask}”`)),
      ...RUN.steps.slice(0, step + 1).map((s, i) => {
        const now = i === step, work = now && !ready
        return h('li', { class: 'xs-log-step' + (now ? ' now' : ' done') + (s.gate ? ' is-gate' : ''), 'aria-current': now ? 'step' : null },
          h('span', { class: 'xs-run-dot', 'aria-hidden': 'true' }, work ? spin() : i < step || (now && step === LAST) ? '✓' : String(i + 1)),
          h('div', null,
            h('p', { class: 'xs-log-t' }, s.t, s.gate ? h('span', { class: 'xs-run-gate' }, R.gate) : null, work ? h('span', { class: 'xs-log-work' }, R.working) : null),
            now && ready ? h('p', { class: 'xs-log-d' }, s.d) : null,
            now && ready && (s.tool || s.file) ? h('p', { class: 'xs-run-tags' },
              s.tool ? chip(fill(R.use, { x: s.tool }), 'is-read') : null, s.file ? chip(fill(R.open, { x: s.file }), 'is-file') : null) : null))
      }))
    log.scrollTop = log.scrollHeight // scroll the log itself, never the page
    const at = ready ? step : step - 1 // figures change once the step's work is done
    stats.replaceChildren(...RUN.stats.map((st) => {
      const v = valueAt(st.at, at) ?? '–', bump = shown[st.label] !== undefined && shown[st.label] !== v
      shown[st.label] = v
      return h('div', { class: (v === '–' ? 'is-empty' : '') + (bump ? ' is-bump' : '') }, h('dt', null, st.label), h('dd', null, v))
    }))
    const end = step === LAST && ready
    playBtn.textContent = end ? R.done : step < 0 ? R.start : !auto() ? R.next : playing ? R.pause : R.resume
    playBtn.hidden = step === GATE && ready
    playBtn.toggleAttribute('disabled', end)
    reset.hidden = step < 0
  }
  render()
  paint()
  const runView = h('div', { class: 'xs-run' },
    win(C.agent, 'xs-agent', log, h('div', { class: 'xs-agent-foot' }, playBtn, reset)),
    h('div', { class: 'xs-run-right' }, stats, win(where, 'xs-browser', screen)),
    h('p', { class: 'xs-illus' }, R.illus))

  /* ───── shelf ───── */
  const dlg = h('dialog', { class: 'xs-dlg', 'aria-labelledby': 'xs-dlg-t' })
  let opener: HTMLElement | null = null
  dlg.addEventListener('close', () => opener?.focus())
  ctx.onCleanup(() => dlg.open && dlg.close())
  const dirs = (p: Pack) => [...new Set(p.files.map((f) => f.path.includes('/') ? f.path.split('/')[0] + '/' : f.path))].join(' · ')
  const packCards = PACKS.map((p) => {
    const btn = h('button', { class: 'btn', type: 'button', 'aria-haspopup': 'dialog', onClick: () => { opener = btn; openPack(p) } }, LIB.open)
    const li = h('li', { class: 'xs-pack' },
      h('p', { class: 'xs-pack-team' }, P.teams[p.team]),
      h('h3', null, p.title),
      h('code', null, `${p.id}/`),
      h('p', { class: 'xs-pack-job' }, p.job),
      h('ul', { class: 'xs-pack-meta', role: 'list' },
        h('li', null, h('b', null, LIB.needs), p.needs),
        h('li', null, h('b', null, LIB.gates), fill(LIB.gatesN, { n: p.gates })),
        h('li', null, h('b', null, LIB.call), p.manual ? LIB.manual : LIB.auto)),
      h('p', { class: 'xs-pack-files' }, fill(LIB.files, { n: p.files.length, dirs: dirs(p) })),
      btn)
    return { li, p }
  })
  function openPack(p: Pack) {
    let cur = 0
    const pre = h('pre', { class: 'xs-code', tabindex: '0' })
    const path = h('span', { class: 'xs-file' })
    const done = h('span', { class: 'xs-status', role: 'status' })
    const fileBtns = p.files.map((f, i) => h('button', { class: 'xs-file-btn', type: 'button', 'aria-pressed': 'false', style: `--depth:${f.path.split('/').length - 1}`, onClick: () => show(i) }, f.path.split('/').pop()))
    const tree: HTMLElement[] = [h('li', { class: 'xs-tree-dir' }, `${p.id}/`)]
    let dir = ''
    p.files.forEach((f, i) => {
      const d = f.path.includes('/') ? f.path.split('/')[0] + '/' : ''
      if (d && d !== dir) tree.push(h('li', { class: 'xs-tree-dir is-sub' }, d))
      dir = d
      tree.push(h('li', null, fileBtns[i]))
    })
    function show(i: number) {
      cur = i
      fileBtns.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)))
      path.textContent = `${p.id}/${p.files[i].path}`
      pre.setAttribute('aria-label', path.textContent)
      codeView(pre, p.files[i].body)
    }
    dlg.replaceChildren(win(h('span', { id: 'xs-dlg-t' }, `${P.teams[p.team]} · ${p.title}`), 'xs-files',
      h('div', { class: 'xs-files-tools' },
        h('button', { class: 'btn primary', type: 'button', onClick: () => {
          download(`${p.id}.zip`, zip(p.files.map((f) => ({ path: `${p.id}/${f.path}`, body: f.body }))), 'application/zip')
          done.textContent = fill(LIB.zipped, { name: p.id })
          ctx.done(2)
        } }, LIB.zip),
        h('button', { class: 'btn', type: 'button', onClick: () => copyTo(p.files[cur].body, done, fill(LIB.copied, { file: p.files[cur].path })) }, LIB.copy),
        done,
        h('button', { class: 'btn ghost xs-dlg-x', type: 'button', onClick: () => dlg.close() }, T.stage.close)),
      h('div', { class: 'xs-files-body' },
        h('ul', { class: 'xs-tree', role: 'list', 'aria-label': LIB.tree }, ...tree),
        h('div', { class: 'xs-files-main' }, h('p', { class: 'xs-files-path' }, path), pre)),
      h('p', { class: 'xs-illus' }, LIB.illus)))
    show(0)
    dlg.showModal()
    fileBtns[0].focus()
  }
  const teamSeg = seg(LIB.filter, [LIB.all, ...P.teams], (i) => packCards.forEach((c) => { c.li.hidden = i > 0 && c.p.team !== i - 1 }))
  const shelf = h('div', { class: 'xs-shelf', hidden: true },
    h('div', { class: 'xs-shelf-top' }, teamSeg),
    h('ul', { class: 'xs-packs', role: 'list' }, ...packCards.map((c) => c.li)),
    dlg)

  const tabs = seg(C.tabsLabel, C.tabs, (i) => { runView.hidden = i !== 0; shelf.hidden = i !== 1 })
  const real = findTakeaway('xs-real-5')
  return {
    sim: h('div', { class: 'xs-sim-b6' }, h('div', { class: 'xs-sim-tabs' }, tabs), runView, shelf),
    art: art.canvas,
    keep: [real ? takeaway(real, null, ctx.onCleanup, 'below-title') : null],
  }
}
