import raw from '../../content/tram-42.json'
import type { StationContent } from '../../core/content'
import type { StationModule } from '../types'
import { basketsScene } from './baskets'
import { bellScene } from './bell'
import { casesScene } from './cases'
import { fenceScene } from './fence'
import { latchScene } from './latch'
import { orderScene } from './order'
import { rulesScene } from './rules'

const S = raw.scenes

/** III·03 How far can the helper go? Mai's soap shop: when to be asked, three baskets, never wins, the latch, the fence, house rules. */
const station: StationModule = {
  content: raw as unknown as StationContent,
  scenes: [
    { label: S.bell.label, mount: bellScene },
    { label: S.baskets.label, mount: basketsScene },
    { label: S.order.label, mount: orderScene },
    { label: S.latch.label, mount: latchScene },
    { label: S.fence.label, mount: fenceScene },
    { label: S.cases.label, mount: casesScene },
    { label: S.rules.label, mount: rulesScene },
  ],
}
export default station
