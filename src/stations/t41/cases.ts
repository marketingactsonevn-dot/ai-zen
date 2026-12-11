import { s } from '../../core/dom'
import type { SceneCtx } from '../types'
import { casesScene as cases } from '../../ui/part3/cases'
import { notebook } from '../../ui/part3/art'
import { T } from './content'

const C = T.cases

/** What lies on the counter each day: the notebook with a vague line, photos mixed up again, two notebooks that disagree. */
function props(day: number) {
  if (day === 0) return s('g', { class: 'p3-prop' }, notebook(440, 474, 34), s('rect', { class: 'p3-prop-paper', x: 478, y: 494, width: 26, height: 20, rx: 1 }))
  if (day === 1) return s('g', { class: 'p3-prop' },
    ...[0, 1, 2, 3, 4].map((i) => s('rect', { class: 'p3-prop-photo', x: 432 + i * 13, y: 486 - (i % 2) * 6, width: 18, height: 22, rx: 1.5, transform: `rotate(${(i * 29) % 24 - 12} ${441 + i * 13} 497)` })))
  return s('g', { class: 'p3-prop' }, notebook(430, 476, 30), notebook(470, 474, 30))
}

/** Three days when the notebook didn't work, and how to mend the line. */
export const casesScene = (ctx: SceneCtx) => cases(ctx, C, props)
