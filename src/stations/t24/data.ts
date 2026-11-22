import raw from '../../content/tram-24.json'
import type { Fact, StationContent } from '../../core/content'

export interface T24 extends StationContent {
  scenes: {
    flowers: {
      label: string; art: string; prompt: string; beats: string[]; decode: string; prompt2: string; question: string; options: { text: string; aria: string; short: string }[]
      lean: string; repeat: string; swap: string; swapAria: string; scroll: string; rules: string[]; insight: Fact; detail: Fact; constitution: Fact; caiNote: Fact
    }
    flattery: {
      label: string; art: string; prompt1: string; likeAria: string; prompt: string; decode: string; pruneAria: string; pruneAction: string; pruneDone: string; userSays: string; flatter: string; honest: string; flatterShort: string; honestShort: string
      flatterLabel: string; honestLabel: string; insight: Fact; detail: Fact; cause: Fact
    }
    shortcut: {
      label: string; art: string; prompt: string; prompt2: string; count: string; lampAria: string; lampValue: string; task: string; decode: string; long: string
      bell: string; claim: string; reveal: string; insight: Fact; detail: Fact; takeaway: string
    }
    incense: {
      label: string; bridge: string; art: string; prompt: string; prompt2: string; decode: string; slider: string; sliderAria: string; valueText: string; ends: string[]; notches: string[]
      puzzle: string; check: string; quick: string; right: string; puzzleNote: Fact; insight: Fact; detail: Fact; far: Fact
    }
    diary: {
      label: string; art: string; prompt: string; question: string; decode: string; pebbleAria: string; pebbleWrong: string
      answer: { label: string; before: string; after: string }; flip: string; flipNext: string; flipAria: string; pageCount: string; pages: string[]
      illustrationSummary: string; researchLabel: string; data: Fact; insight: Fact; detail: Fact
    }
  }
}
export const C = raw as unknown as T24
