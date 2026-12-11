import raw from '../../content/tram-44.json'
import type { StationContent } from '../../core/content'
import type { StationModule } from '../types'
import { casesScene } from './cases'
import { insideScene } from './inside'
import { potsScene } from './pots'
import { rescueScene } from './rescue'
import { rulesScene } from './rules'
import { stagesScene } from './stages'
import { sweetScene } from './sweet'

const S = raw.scenes

/** III·05 Small fire, big fire: three pots on the stove, inside the pot, the sweet spot, the pot that lacks ingredients, fire by stage, three dishes, the sheet. */
const station: StationModule = {
  content: raw as unknown as StationContent,
  scenes: [
    { label: S.pots.label, mount: potsScene },
    { label: S.inside.label, mount: insideScene },
    { label: S.sweet.label, mount: sweetScene },
    { label: S.rescue.label, mount: rescueScene },
    { label: S.stages.label, mount: stagesScene },
    { label: S.cases.label, mount: casesScene },
    { label: S.rules.label, mount: rulesScene },
  ],
}
export default station
