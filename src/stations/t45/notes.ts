import { fill } from '../../core/dom'
import type { Pt } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { backdrop, gatePosts, mai, worker } from '../../ui/part3/art'
import { asDetail, asFact, grab, moveTo, paper, placeAt, stage, timers, voice } from '../../ui/part3/kit'
import { cloth, display, dust, SUN, tower, type Tower } from './art'
import { T } from './content'

const N = T.notes
const SHELF: [number, number] = [520, 760]
const GATE: [number, number] = [850, 930]
// the full brief is a wider paper, so it stays three lines and above the prompt on short screens
const NOTE_X = [430, 590, 775], NOTE_Y = 598, TILT = [-4, 1, 3]
const START: Pt = [800, 480], AT_SHELF: Pt = [640, 490], DOOR: Pt = [890, 480], MAI: Pt = [420, 482]
/** what each note does to the tower */
const SHAPE: Tower[] = ['row', 'corner', 'stack']

/** Three notes for one job: hand each to the new worker and watch the shelf; only the note that says everything keeps the gift tower. */
export function notesScene(ctx: SceneCtx) {
  const later = timers(ctx)
  const ms = (n: number) => (ctx.reduced ? 0 : n)
  const tw = tower()
  const dirt = dust(...SHELF)
  const wk = worker()
  wk.querySelector('.p3-wk-body')!.append(cloth())
  const mi = mai('is-writing')
  const st = stage(ctx, {
    cls: 'p3-notes-scene', band: [330, 900], aria: N.aria,
    art: [backdrop({ sun: SUN, fence: [[-400, GATE[0] - 26], [GATE[1] + 26, 1600]] }), gatePosts(...GATE), display(...SHELF), tw.g, dirt, mi, wk],
  })
  placeAt(wk, ...START, 1.05)
  placeAt(mi, ...MAI, 1.1)
  const v = voice(st)

  let busy = false, dirty = false
  const tried = new Set<number>()
  const notes = N.notes.map((n, i) => {
    const b = paper(n.t, i === 2 ? 'p3-note is-long p3-keep' : 'p3-note p3-keep')
    b.style.setProperty('--r', `${TILT[i]}deg`)
    st.put(b, NOTE_X[i], NOTE_Y)
    grab(st, b, {
      lift: () => !busy,
      // a note let go near the worker is handed over; anywhere else it goes back to the table
      drop: ([x, y]) => (Math.hypot(x - START[0], y - (START[1] - 50)) < 110 ? give(i) : st.put(b, NOTE_X[i], NOTE_Y)),
      tap: () => give(i),
    })
    return b
  })

  /** the shelf as it was before any note: tower stacked, dust on, the worker back by the gate */
  function restore() {
    tw.set('stack')
    dirt.classList.remove('is-clean')
    wk.classList.remove('is-carry', 'is-walk')
    placeAt(wk, ...START, 1.05)
    dirty = false
  }

  function give(i: number) {
    if (busy) return
    busy = true
    const b = notes[i]
    const wait = dirty ? ms(900) : 0
    if (dirty) v.say(N.reset), restore()
    later(() => {
      // the note goes into the worker's hand and comes back to the table to be tried again
      st.put(b, START[0] + 14, START[1] - 44)
      b.classList.add('is-in')
      later(() => (b.classList.remove('is-in'), st.put(b, NOTE_X[i], NOTE_Y)), ms(700))
      wk.classList.add('is-carry')
      v.say(N.working, 'wk')
      ctx.chime('tap')
      later(() => (wk.classList.add('is-walk'), moveTo(wk, ...AT_SHELF, 1.05)), ms(450))
      later(() => {
        wk.classList.remove('is-walk')
        dirt.classList.add('is-clean')
        tw.set(SHAPE[i])
        dirty = true
      }, ms(1350))
      later(() => done(i), ms(2100))
    }, wait)
  }

  function done(i: number) {
    const good = SHAPE[i] === 'stack'
    v.say(N.notes[i].say, 'wk', good ? 'yes' : 'no')
    ctx.chime(good ? 'ok' : 'low')
    // the full note ends with "call me": the worker goes to wait at the gate
    if (good) wk.classList.add('is-walk'), moveTo(wk, ...DOOR, 1.05), later(() => wk.classList.remove('is-walk'), ms(800))
    tried.add(i)
    notes[i].classList.add('is-tried')
    v.kicker(fill(N.count, { n: tried.size }))
    busy = false
    if (tried.size < 3) return void ctx.prompt(N.promptAgain)
    later(() => {
      v.say(N.done, 'mai')
      ctx.insight(asFact(N.insight), asDetail(N.detail))
    }, ms(1400))
  }

  v.task(N.task, fill(N.count, { n: 0 }))
  v.say(N.open, 'mai')
  ctx.prompt(N.prompt)
}
