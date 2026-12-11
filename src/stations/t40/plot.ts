import type { Pt } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { backdrop, chest, fenceRun, mai, shed } from '../../ui/part3/art'
import { moveTo } from '../../ui/part3/kit'
import { sheetScene, type SheetCopy } from '../../ui/part3/sheet'
import { T } from './content'

const R = T.plot
const MAI: Pt = [380, 600]
const sealAt = (i: number): Pt => [480 + i * 140, 662]

/** Take home: Mai draws the plot for your kind of work; the real commands that make it are folded underneath. */
export function plotScene(ctx: SceneCtx) {
  const mi = mai('is-writing')
  moveTo(mi, ...MAI, 1.25)
  sheetScene(ctx, R as SheetCopy, {
    cls: 'p3-plot-scene', band: [330, 870],
    art: [backdrop({ fence: [[-400, 440], [1080, 1600]], maple: true }), fenceRun(470, 900, 31), ...[560, 700, 840].map(shed), chest(990, 480), mi],
    speaker: [MAI[0] + 10, MAI[1] - 118], sealAt, mark: 4,
    codeTitle: (i) => `Terminal · ${R.levels[i].name}`,
  })
}
