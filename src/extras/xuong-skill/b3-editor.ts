// Bench 03 · write your first scroll: a three-step form in the panel writes SKILL.md live in a mock editor, with the
// lines of the field in focus lit, a "problems" panel of six checks, and download / copy / zip in the toolbar.
import T from '../../content/xuong-skill.json'
import { fill, h } from '../../core/dom'
import { load, save } from '../../core/store'
import { download, zip } from '../../core/zip'
import { deskArt } from '../../ui/station-ink-skill'
import { codeView, copyTo, slug, win, type Bench, type Ctx } from './kit'

type Preset = Record<'title' | 'what' | 'when' | 'not' | 'ask' | 'steps' | 'rules' | 'exIn' | 'exOut', string>
type Draft = { values: Record<string, string>; approve: boolean; named: boolean }
const B = T.builder, C = T.b3, M = B.md
const FL = B.fields
/** which lines of the file each field writes */
const GROUP: Record<string, string> = { title: 'title', name: 'name', what: 'desc', when: 'desc', not: 'desc', ask: 'ask', steps: 'steps', rules: 'rules', approve: 'rules', exIn: 'exIn', exOut: 'exOut' }
const STEPS = [['title', 'name', 'what', 'when', 'not'], ['ask', 'steps'], ['rules', 'exIn', 'exOut']] as const

export function bench3(ctx: Ctx): Bench {
  const art = ctx.art(deskArt, 41)
  const inp = (k: keyof typeof FL) => h('input', { class: 'xs-in', type: 'text', placeholder: FL[k].ph, autocomplete: 'off', 'data-f': k })
  const area = (k: keyof typeof FL, rows: number) => h('textarea', { class: 'xs-in', placeholder: FL[k].ph, rows: String(rows), 'data-f': k })
  const F = {
    title: inp('title'), name: inp('name'), what: inp('what'), when: area('when', 2), not: inp('not'),
    ask: area('ask', 2), steps: area('steps', 5), rules: area('rules', 3), exIn: inp('exIn'), exOut: area('exOut', 2),
  }
  const keys = Object.keys(F) as (keyof typeof F)[]
  const field = (k: keyof typeof F) => {
    const f: { l: string; hint?: string } = FL[k]
    return h('label', { class: 'xs-field' }, h('span', { class: 'xs-field-l' }, f.l), F[k], f.hint ? h('span', { class: 'xs-field-h' }, f.hint) : null)
  }
  const approve = h('input', { type: 'checkbox', checked: true, 'data-f': 'approve' })
  const draft = load<Draft | null>('xs-draft', null)
  let named = !!draft?.named, focus = '', mdText = ''
  if (draft) {
    for (const k of keys) F[k].value = typeof draft.values?.[k] === 'string' ? draft.values[k] : ''
    approve.checked = draft.approve !== false
  }
  F.name.addEventListener('input', () => (named = true))
  const lines = (el: HTMLTextAreaElement) => el.value.split('\n').map((s) => s.trim()).filter(Boolean)
  const or = (v: string, ph: string) => v.trim() || ph

  /* the editor */
  const title = h('span')
  const folder = h('li', { class: 'xs-tree-dir' })
  const code = h('pre', { class: 'xs-code', tabindex: '0', 'aria-label': B.preview })
  const seals = h('ul', { class: 'xs-problems', role: 'list' })
  const sealCount = h('span', { class: 'xs-seal-count' })
  const statusBar = h('span')
  const status = h('span', { class: 'xs-status', role: 'status' }, B.saved)
  const skillName = () => F.name.value.trim() || M.phName.toLowerCase().replace(/[^a-z-]/g, '')

  function compose() {
    if (!named) F.name.value = slug(F.title.value)
    const name = F.name.value.trim(), not = F.not.value.trim()
    const desc = `${or(F.what.value, M.phWhat).replace(/\.$/, '')}. ${M.use} ${or(F.when.value.replace(/\n/g, ', '), M.phWhen).replace(/\.$/, '')}.${not ? ` ${M.not} ${not.replace(/\.$/, '')}.` : ''}`
    const steps = lines(F.steps), ask = lines(F.ask), rules = lines(F.rules)
    if (approve.checked) rules.push(M.approveRule)
    const out: [string, string?][] = [
      ['---'], [`name: ${name || M.phName}`, 'name'], [`description: ${desc}`, 'desc'], ['---'], [''],
      [`# ${or(F.title.value, M.phTitle)}`, 'title'], [''],
      ...(ask.length ? [[`## ${M.ask}`, 'ask'], ...ask.map((a) => [`- ${a}`, 'ask']), ['']] as [string, string?][] : []),
      [`## ${M.steps}`, 'steps'], ...(steps.length ? steps : M.phSteps).map((s, i): [string, string] => [`${i + 1}. ${s}`, 'steps']), [''],
      [`## ${M.rules}`, 'rules'], ...(rules.length ? rules : M.phRules).map((r): [string, string] => [`- ${r}`, 'rules']), [''],
      [`## ${M.example}`, 'exIn'], [`${M.in}: ${or(F.exIn.value, M.phIn)}`, 'exIn'], [`${M.out}: ${or(F.exOut.value, M.phOut)}`, 'exOut'],
    ]
    mdText = out.map(([t]) => t).join('\n')
    const hot = new Set(out.flatMap(([, g], i) => g && g === GROUP[focus] ? [i] : []))
    title.textContent = `${name || M.phName.toLowerCase()}/SKILL.md`
    folder.textContent = `${name || M.phName.toLowerCase()}/`
    codeView(code, mdText, hot)
    const first = code.querySelector<HTMLElement>('.is-hot')
    if (first) code.scrollTop = Math.max(0, first.offsetTop - code.clientHeight / 3)
    const ok = [
      /^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) && name.length <= 64,
      !!F.what.value.trim() && !!F.when.value.trim(),
      desc.length <= 1024 && !!F.what.value.trim(),
      steps.length >= 3,
      !!F.exIn.value.trim() && !!F.exOut.value.trim(),
      approve.checked,
    ]
    seals.replaceChildren(...B.checks.map((t, i) => h('li', { class: ok[i] ? 'ok' : null },
      h('span', { class: 'xs-seal', 'aria-hidden': 'true' }, ok[i] ? '✓' : '!'), t, h('span', { class: 'visually-hidden' }, ok[i] ? B.pass : B.fail))))
    const n = ok.filter(Boolean).length
    sealCount.textContent = fill(B.seals, { n })
    sealCount.classList.toggle('full', n === ok.length)
    statusBar.textContent = fill(C.status, { lines: out.length, chars: desc.length })
    stepBtns.forEach((b, i) => b.classList.toggle('ok', [ok[0] && ok[1] && ok[2], ok[3], ok[4] && ok[5]][i]))
    if (ok[0] && ok[1] && ok[2]) ctx.done(0)
    if (ok[3]) ctx.done(1)
    if (ok[4] && ok[5]) ctx.done(2)
    save('xs-draft', { values: Object.fromEntries(keys.map((k) => [k, F[k].value])), approve: approve.checked, named } satisfies Draft)
  }

  /* the three-step form */
  let at = 0
  const sets = STEPS.map((ks, i) => h('fieldset', { class: 'xs-step', hidden: i > 0 },
    h('legend', { class: 'visually-hidden' }, `${i + 1} · ${C.stepTabs[i]}`), ...ks.map(field),
    i === 2 ? h('label', { class: 'xs-check' }, approve, h('span', null, B.approve)) : null))
  const stepBtns = C.stepTabs.map((t, i) => h('button', { type: 'button', class: 'xs-step-tab', 'aria-pressed': String(i === 0), onClick: () => goStep(i) },
    h('span', { class: 'xs-step-no', 'aria-hidden': 'true' }, String(i + 1)), t))
  const back = h('button', { class: 'btn ghost', type: 'button', onClick: () => goStep(at - 1) }, C.back)
  const next = h('button', { class: 'btn', type: 'button', onClick: () => goStep(at + 1) }, C.next)
  function goStep(i: number, move = true) {
    at = Math.max(0, Math.min(2, i))
    sets.forEach((s, j) => (s.hidden = j !== at))
    stepBtns.forEach((b, j) => b.setAttribute('aria-pressed', String(j === at)))
    back.toggleAttribute('disabled', at === 0)
    next.toggleAttribute('disabled', at === 2)
    if (move) sets[at].querySelector<HTMLElement>('input, textarea')?.focus({ preventScroll: true })
  }
  const presets = B.presets as Preset[]
  const preset = h('select', { class: 'xs-in xs-preset', 'aria-label': B.from },
    h('option', { value: '' }, B.blank), ...presets.map((p, i) => h('option', { value: String(i) }, p.title)))
  preset.addEventListener('change', () => {
    const p = presets[Number(preset.value)]
    named = false
    for (const k of keys) F[k].value = k === 'name' ? '' : p?.[k] ?? ''
    compose()
  })
  const form = h('form', { class: 'xs-form', onSubmit: (e: Event) => e.preventDefault() },
    h('label', { class: 'xs-form-top' }, h('span', { class: 'xs-label' }, B.from), preset),
    h('div', { class: 'xs-step-tabs', role: 'group', 'aria-label': C.stepsLabel }, ...stepBtns),
    ...sets,
    h('div', { class: 'xs-step-nav' }, back, next,
      h('button', { class: 'btn ghost xs-reset', type: 'button', onClick: () => {
        preset.value = ''
        preset.dispatchEvent(new Event('change'))
        goStep(0)
      } }, B.reset)))
  keys.forEach((k) => F[k].addEventListener('input', compose))
  approve.addEventListener('change', compose)
  form.addEventListener('focusin', (e) => {
    const f = (e.target as HTMLElement).dataset?.f ?? ''
    if (f !== focus) { focus = f; compose() }
  })

  const shipped = (msg: string) => { status.textContent = msg; ctx.done(3) }
  const sim = h('div', { class: 'xs-sim-b3' },
    win(title, 'xs-editor',
      h('div', { class: 'xs-ed-tools' },
        h('button', { class: 'btn primary', type: 'button', onClick: () => { download('SKILL.md', mdText, 'text/markdown'); shipped(B.downloaded) } }, B.download),
        h('button', { class: 'btn', type: 'button', onClick: async () => { await copyTo(mdText, status, B.copied); if (status.textContent === B.copied) ctx.done(3) } }, B.copy),
        h('button', { class: 'btn ghost', type: 'button', onClick: () => {
          const n = skillName()
          download(`${n}.zip`, zip([{ path: `${n}/SKILL.md`, body: mdText }]), 'application/zip')
          shipped(fill(B.zipped, { name: n }))
        } }, B.zip),
        status),
      h('div', { class: 'xs-ed-body' },
        h('ul', { class: 'xs-ed-tree', role: 'list', 'aria-label': C.tree },
          folder,
          h('li', { class: 'is-file is-open' }, 'SKILL.md'),
          ...C.optional.map((d) => h('li', { class: 'is-file is-ghost' }, d, h('small', null, C.opt)))),
        code),
      h('div', { class: 'xs-ed-problems' }, h('p', { class: 'xs-ed-head' }, h('span', null, C.problems), sealCount), seals),
      h('div', { class: 'xs-ed-status' }, statusBar, h('span', null, 'Markdown · UTF-8'))))

  compose()
  goStep(0, false)
  return { sim, art: art.canvas, panel: form, keep: [] }
}
