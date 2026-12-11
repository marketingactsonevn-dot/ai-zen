import { s } from '../../core/dom'
import type { SceneCtx } from '../types'
import { casesScene as cases } from '../../ui/part3/cases'
import { T } from './content'

const C = T.cases

/** What lies on the counter each day: a heap of messages, a box of photos, a parcel from a stranger. */
function props(day: number) {
  if (day === 0) return s('g', { class: 'p3-prop' }, ...Array.from({ length: 7 }, (_, i) =>
    s('rect', { class: 'p3-prop-paper', x: 440 + (i % 4) * 14, y: 494 - Math.floor(i / 4) * 9 - (i % 2) * 3, width: 30, height: 20, rx: 2, transform: `rotate(${(i * 23) % 17 - 8} ${455 + (i % 4) * 14} 504)` })))
  if (day === 1) return s('g', { class: 'p3-prop' },
    s('rect', { class: 'p3-prop-box', x: 430, y: 482, width: 70, height: 34, rx: 3 }),
    ...[0, 1, 2, 3].map((i) => s('rect', { class: 'p3-prop-photo', x: 438 + i * 14, y: 470 - (i % 2) * 5, width: 18, height: 22, rx: 1.5 })))
  return s('g', { class: 'p3-prop' },
    s('rect', { class: 'p3-prop-box odd', x: 432, y: 474, width: 62, height: 42, rx: 3 }),
    s('path', { class: 'p3-prop-tape', d: 'M432 492H494M463 474V516' }),
    s('circle', { class: 'p3-prop-seal', cx: 484, cy: 482, r: 7 }))
}

/** Three days at Mai's shop: a heap of price questions, a box of photos, a parcel from a stranger. */
export const casesScene = (ctx: SceneCtx) => cases(ctx, C, props)
