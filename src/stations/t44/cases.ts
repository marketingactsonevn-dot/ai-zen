import { s } from '../../core/dom'
import type { SceneCtx } from '../types'
import { brushD, tone } from '../../ui/part3/art'
import { casesScene as cases } from '../../ui/part3/cases'
import { T } from './content'

const C = T.cases

/** What lies on the counter at each hour: a stack of product photos, the order sheet with Monday's column marked, the plan's blank page and last year's figures. */
function props(day: number) {
  if (day === 0) return s('g', { class: 'p3-prop' },
    ...[[434, 480, -9], [446, 476, -2], [458, 478, 6]].map(([x, y, r]) => s('rect', { class: 'p3-prop-paper', x, y, width: 30, height: 24, rx: 1, transform: `rotate(${r} ${x + 15} ${y + 12})` })),
    tone(brushD([[466, 488], [474, 482], [482, 490]], 1.2, 0.1, 0.2, 0.4, 0) + brushD([[464, 494], [484, 494]], 0.9, 0.1, 0.1, 0.5, 0), 'k', 0.6))
  if (day === 1) return s('g', { class: 'p3-prop' },
    s('rect', { class: 'p3-prop-paper', x: 428, y: 480, width: 80, height: 34, rx: 1.5 }),
    s('path', { class: 'p3-prop-rule', d: 'M448 480V514M468 480V514M488 480V514M428 491H508M428 502H508' }),
    s('path', { class: 'p3-prop-mark', d: 'M432 486V511' }))
  return s('g', { class: 'p3-prop' },
    s('rect', { class: 'p3-prop-paper', x: 430, y: 478, width: 40, height: 36, rx: 1.5 }),
    tone(brushD([[436, 488], [462, 488]], 0.8, 0.1, 0.1, 0.5, 0) + brushD([[436, 496], [458, 496]], 0.8, 0.1, 0.1, 0.5, 0) + brushD([[436, 504], [464, 504]], 0.8, 0.1, 0.1, 0.5, 0), 'k', 0.5),
    s('rect', { class: 'p3-prop-paper', x: 478, y: 486, width: 30, height: 28, rx: 1.5 }),
    s('path', { class: 'p3-prop-rule', d: 'M478 495H508M478 504H508M493 486V514' }))
}

/** Three hours at the shop, each card naming a worker and a fire: rename the photos, the Monday mismatch, the Tết plan. */
export const casesScene = (ctx: SceneCtx) => cases(ctx, C, props)
