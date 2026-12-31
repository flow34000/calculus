import { h, type Component, type VNode } from 'vue'
import type { Step } from '../application/Mission'
import type { Strategy } from '../domain/calculation/strategy'
import HelpStep from './components/HelpStep.vue'
import LineHelpStep from './components/LineHelpStep.vue'
import LineStep from './components/LineStep.vue'
import MissingPartHelpStep from './components/MissingPartHelpStep.vue'
import MissingPartStep from './components/MissingPartStep.vue'
import MissionDone from './components/MissionDone.vue'
import PlacementStep from './components/PlacementStep.vue'
import PractiseStep from './components/PractiseStep.vue'
import RectangleHelpStep from './components/RectangleHelpStep.vue'
import RectangleStep from './components/RectangleStep.vue'
import SlideHelpStep from './components/SlideHelpStep.vue'
import SlideStep from './components/SlideStep.vue'
import SplitStep from './components/SplitStep.vue'
import TakeAwayHelpStep from './components/TakeAwayHelpStep.vue'
import TakeAwaySplitStep from './components/TakeAwaySplitStep.vue'
import TakeAwayStep from './components/TakeAwayStep.vue'
import TensStep from './components/TensStep.vue'
import UnderstandStep from './components/UnderstandStep.vue'

/** Ce que l'enfant peut faire pendant une mission. */
export interface Actions {
  readonly answer: (value: number) => void
  readonly pair: (first: number, second: number) => void
  readonly split: (first: number) => void
  readonly help: () => void
  readonly retry: () => void
  readonly next: () => void
}

/** Les activités propres à chaque stratégie. `split` est absent quand elle ne propose pas de coupes. */
const BY_STRATEGY: Record<
  Strategy,
  { readonly understand: Component; readonly split?: Component; readonly help: Component }
> = {
  makeTen: { understand: UnderstandStep, split: SplitStep, help: HelpStep },
  downToTen: { understand: TakeAwayStep, split: TakeAwaySplitStep, help: TakeAwayHelpStep },
  missingPart: { understand: MissingPartStep, help: MissingPartHelpStep },
  halfOfTen: { understand: RectangleStep, help: RectangleHelpStep },
  cutRows: { understand: RectangleStep, help: RectangleHelpStep },
  slideDigits: { understand: SlideStep, help: SlideHelpStep },
  overshoot: { understand: LineStep, help: LineHelpStep },
}

type ActivityOf<Kind extends Step['kind']> = (
  step: Extract<Step, { kind: Kind }>,
  actions: Actions,
  /** La carte à retrouver après la mission. */
  map: string,
) => VNode

const ACTIVITIES: { readonly [Kind in Step['kind']]: ActivityOf<Kind> } = {
  placement: (step, { answer }) => h(PlacementStep, { step, onAnswer: answer }),
  tens: (step, { pair, answer, next }) =>
    h(TensStep, { step, onPair: pair, onAnswer: answer, onNext: next }),
  understand: ({ calculation, strategy }, { next }) =>
    h(BY_STRATEGY[strategy].understand, { calculation, onNext: next }),
  split: (step, { split, next }) =>
    h(BY_STRATEGY[step.strategy].split!, { step, onSplit: split, onNext: next }),
  practise: (step, { answer, help, next }) =>
    h(PractiseStep, { step, onAnswer: answer, onHelp: help, onNext: next }),
  help: ({ calculation, strategy, format }, { retry }) =>
    h(BY_STRATEGY[strategy].help, { calculation, format, onRetry: retry }),
  done: ({ lit, warm }, _, map) => h(MissionDone, { lit, warm, map }),
}

/** Le composant à afficher pour l'étape en cours. */
export function activityOf(step: Step, actions: Actions, map: string): VNode {
  const activity = ACTIVITIES[step.kind] as ActivityOf<Step['kind']>
  return activity(step, actions, map)
}
