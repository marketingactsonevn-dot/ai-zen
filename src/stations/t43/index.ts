import raw from '../../content/tram-43.json'
import type { StationContent } from '../../core/content'
import type { StationModule } from '../types'
import { blindScene } from './blind'
import { bowlScene } from './bowl'
import { bridgeScene } from './bridge'
import { casesScene } from './cases'
import { jarScene } from './jar'
import { rulesScene } from './rules'
import { stepsScene } from './steps'

const S = raw.scenes

/** III·04 Choosing the worker: three workers and a rice jar, rice by the word, the stone steps, a blind tasting, the bridge, three mornings, the sheet. */
const station: StationModule = {
  content: raw as unknown as StationContent,
  scenes: [
    { label: S.jar.label, mount: jarScene },
    { label: S.bowl.label, mount: bowlScene },
    { label: S.steps.label, mount: stepsScene },
    { label: S.blind.label, mount: blindScene },
    { label: S.bridge.label, mount: bridgeScene },
    { label: S.cases.label, mount: casesScene },
    { label: S.rules.label, mount: rulesScene },
  ],
}
export default station
