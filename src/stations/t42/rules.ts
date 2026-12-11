import { s } from '../../core/dom'
import type { Pt } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { backdrop, brushD, dry, gate, mai, shop, tone, wash } from '../../ui/part3/art'
import { moveTo } from '../../ui/part3/kit'
import { sheetScene, type SheetCopy } from '../../ui/part3/sheet'
import { T } from './content'

const R = T.rules
const MAI: Pt = [380, 600]
const sealAt = (i: number): Pt => [480 + i * 140, 662]

/** Take home: Mai writes one sheet of house rules in plain words for the gate; the real settings file is on its back. */
export function rulesScene(ctx: SceneCtx) {
  const mi = mai('is-writing')
  const gt = gate()
  const board = s('g', { class: 'p3-board' },
    tone(brushD([[458, 622], [460, 112]], 11, 0.03, 0.05, 0.7, 0.08) + brushD([[742, 622], [740, 112]], 11, 0.03, 0.05, 0.7, 0.08), 'k', 0.8),
    dry(tone(brushD([[457, 620], [459, 118]], 6, 0.05, 0.1, 0.4, 0.3) + brushD([[741, 620], [739, 118]], 6, 0.05, 0.1, 0.4, 0.3), 'k2', 0.5)),
    s('rect', { class: 'p3-board-face', x: 440, y: 104, width: 320, height: 380, rx: 2 }),
    dry(tone([470, 512, 548, 590, 628, 668, 712, 742].map((x, i) => brushD([[x, 110], [x + (i % 3) - 1, 300], [x + (i % 2), 478]], 1.4 + (i % 3) * 0.5, 0.1, 0.2, 0.3, 0.3)).join(''), 'k', 0.16)),
    s('path', { class: 'p3-board-grain', d: [504, 568, 632, 696].map((x) => `M${x} 106V482`).join('') }),
    // the frame one side at a time (a brush through a corner would round it into a loop): heavier on the shaded left and foot
    tone(brushD([[440, 104], [440, 484]], 3.2, 0.05, 0.1, 0.5, 0.06) + brushD([[438, 484], [762, 484]], 3.2, 0.05, 0.1, 0.5, 0.06) + brushD([[440, 104], [760, 104]], 1.4, 0.05, 0.1, 0.5, 0.06) + brushD([[760, 104], [760, 484]], 1.4, 0.05, 0.1, 0.5, 0.06), 'k', 0.75),
    ...[[462, 126], [738, 126], [462, 462], [738, 462]].map(([cx, cy]) => s('circle', { class: 'p3-pin', cx, cy, r: 4 })),
    wash(tone('M408 112Q600 72 792 112L778 124Q600 92 422 124Z', 'k', 0.6)),
    tone(Array.from({ length: 27 }, (_, i) => { const x = 424 + i * 13.5, y = 121 - 30 * (1 - ((x - 600) / 178) ** 2); return `M${(x - 2.8).toFixed(1)} ${y.toFixed(1)}a2.8 2.4 0 1 0 5.6 0a2.8 2.4 0 1 0 -5.6 0Z` }).join(''), 'k', 0.75),
    tone(brushD([[402, 112], [500, 92], [600, 80], [700, 92], [798, 112]], 4, 0.08, 0.08, 0.3, 0.08), 'k', 0.88))
  moveTo(mi, ...MAI, 1.25)
  sheetScene(ctx, R as SheetCopy, {
    cls: 'p3-rules-scene', band: [330, 870], art: [backdrop({ fence: [[-400, 900], [1060, 1600]] }), shop(-260, 420),
      s('g', { transform: 'translate(980 470) scale(.8)' }, gt.g), board, mi],
    speaker: [MAI[0] + 10, MAI[1] - 118], sealAt, mark: 2,
    codeTitle: (i) => `.claude/settings.json · ${R.levels[i].name}`,
  })
}
