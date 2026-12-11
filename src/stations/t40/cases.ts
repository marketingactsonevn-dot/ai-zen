import { s } from '../../core/dom'
import type { SceneCtx } from '../types'
import { casesScene as cases } from '../../ui/part3/cases'
import { T } from './content'

const C = T.cases

/** What lies on the counter each day: a box of original photos, the logo and its colours, a heap of downloads. */
function props(day: number) {
  if (day === 0) return s('g', { class: 'p3-prop' },
    s('rect', { class: 'p3-prop-box', x: 430, y: 482, width: 70, height: 34, rx: 3 }),
    ...[0, 1, 2, 3, 4].map((i) => s('rect', { class: 'p3-prop-photo', x: 434 + i * 12, y: 468 - (i % 2) * 5, width: 18, height: 22, rx: 1.5 })))
  if (day === 1) return s('g', { class: 'p3-prop' },
    s('rect', { class: 'p3-prop-paper', x: 432, y: 488, width: 64, height: 26, rx: 2 }),
    ...[0, 1, 2].map((i) => s('circle', { class: i ? 'p3-prop-photo' : 'p3-prop-seal', cx: 446 + i * 18, cy: 501, r: 7 })))
  return s('g', { class: 'p3-prop' },
    s('rect', { class: 'p3-prop-box', x: 428, y: 486, width: 44, height: 30, rx: 2 }),
    s('rect', { class: 'p3-prop-box odd', x: 462, y: 494, width: 36, height: 22, rx: 2 }),
    ...[0, 1, 2, 3].map((i) => s('rect', { class: 'p3-prop-paper', x: 436 + i * 11, y: 474 - (i % 2) * 4, width: 22, height: 14, rx: 1, transform: `rotate(${i * 11 - 14} ${447 + i * 11} 481)` })))
}

/** Three mornings, three jobs: where to open the worker each time. */
export const casesScene = (ctx: SceneCtx) => cases(ctx, C, props)
