import raw from '../../content/tram-45.json'
import type { StationContent } from '../../core/content'
import type { StationModule } from '../types'
import { batchScene } from './batch'
import { casesScene } from './cases'
import { measureScene } from './measure'
import { notesScene } from './notes'
import { pathScene } from './path'
import { planScene } from './plan'
import { rulesScene } from './rules'

const S = raw.scenes

/** III·06 Briefing a new hand: the three notes, six stones for the path, the plan in the sand, the ruler, one small batch, three requests, the sheet. */
const station: StationModule = {
  content: raw as unknown as StationContent,
  scenes: [
    { label: S.notes.label, mount: notesScene },
    { label: S.path.label, mount: pathScene },
    { label: S.plan.label, mount: planScene },
    { label: S.measure.label, mount: measureScene },
    { label: S.batch.label, mount: batchScene },
    { label: S.cases.label, mount: casesScene },
    { label: S.rules.label, mount: rulesScene },
  ],
}
export default station
