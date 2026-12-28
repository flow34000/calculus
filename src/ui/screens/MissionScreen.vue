<template>
  <main class="screen" :class="step.kind === 'done' ? 'screen--night' : 'screen--day'">
    <header v-if="step.kind !== 'done'" class="header">
      <RouterLink :to="place.mapPath" replace class="back" aria-label="Revenir à la carte">
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </RouterLink>
      <div v-if="phase" class="progress">
        <span>{{ phase.name }}, étape {{ phase.rank }} sur 4</span>
        <div class="bars" aria-hidden="true">
          <span v-for="bar in 4" :key="bar" class="bar" :class="{ 'bar--on': bar <= phase.rank }" />
        </div>
      </div>
    </header>

    <PlacementStep v-if="step.kind === 'placement'" :key="turn" :step="step" @answer="answer" />
    <TensStep
      v-else-if="step.kind === 'tens'"
      :key="`tens-${turn}`"
      :step="step"
      @pair="pair"
      @answer="answer"
      @next="next"
    />
    <component
      :is="UNDERSTAND[strategyOf(step.calculation)]"
      v-else-if="step.kind === 'understand'"
      :key="`understand-${turn}`"
      :calculation="step.calculation"
      @next="next"
    />
    <component
      :is="strategyOf(step.calculation) === 'makeTen' ? SplitStep : TakeAwaySplitStep"
      v-else-if="step.kind === 'split'"
      :key="`split-${turn}`"
      :step="step"
      @split="split"
      @next="next"
    />
    <PractiseStep
      v-else-if="step.kind === 'practise'"
      :key="`practise-${turn}`"
      :step="step"
      @answer="answer"
      @help="help"
      @next="next"
    />
    <HelpStep
      v-else-if="step.kind === 'help' && strategyOf(step.calculation) === 'makeTen'"
      :calculation="step.calculation"
      :format="step.format"
      @retry="retry"
    />
    <MissingPartHelpStep
      v-else-if="step.kind === 'help' && strategyOf(step.calculation) === 'missingPart'"
      :calculation="step.calculation"
      :format="step.format"
      @retry="retry"
    />
    <TakeAwayHelpStep
      v-else-if="step.kind === 'help'"
      :calculation="step.calculation"
      @retry="retry"
    />
    <MissionDone v-else :lit="step.lit" :warm="step.warm" :map="place.mapPath" />
  </main>
</template>

<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue'
import { RouterLink } from 'vue-router'
import { Mission, type Step } from '../../application/Mission'
import { strategyOf } from '../../domain/calculation/strategy'
import HelpStep from '../components/HelpStep.vue'
import MissingPartHelpStep from '../components/MissingPartHelpStep.vue'
import MissingPartStep from '../components/MissingPartStep.vue'
import MissionDone from '../components/MissionDone.vue'
import PlacementStep from '../components/PlacementStep.vue'
import PractiseStep from '../components/PractiseStep.vue'
import SplitStep from '../components/SplitStep.vue'
import TakeAwayHelpStep from '../components/TakeAwayHelpStep.vue'
import TakeAwaySplitStep from '../components/TakeAwaySplitStep.vue'
import TakeAwayStep from '../components/TakeAwayStep.vue'
import TensStep from '../components/TensStep.vue'
import UnderstandStep from '../components/UnderstandStep.vue'
import type { Place } from '../places'
import { useServices } from '../services'

const UNDERSTAND = {
  makeTen: UnderstandStep,
  downToTen: TakeAwayStep,
  missingPart: MissingPartStep,
}

const props = defineProps<{ place: Place }>()
const mission = new Mission(useServices(), props.place.destination)
const step = shallowRef<Step>(mission.step)
/** Change à chaque nouvelle question, pour repartir d'un composant vierge. */
const turn = ref(mission.turn)

function apply(action: () => void) {
  action()
  step.value = mission.step
  turn.value = mission.turn
}

const answer = (value: number) => apply(() => mission.answer(value))
const pair = (first: number, second: number) => apply(() => mission.choosePair(first, second))
const split = (first: number) => apply(() => mission.chooseSplit(first))
const help = () => apply(() => mission.showHelp())
const retry = () => apply(() => mission.retry())
const next = () => apply(() => mission.next())

const PHASES = {
  placement: undefined,
  tens: { name: 'Voir', rank: 1 },
  understand: { name: 'Comprendre', rank: 2 },
  split: { name: 'Comprendre', rank: 2 },
  practise: { name: 'S’exercer', rank: 3 },
  help: { name: 'S’exercer', rank: 3 },
  done: { name: 'Faire le point', rank: 4 },
} as const
const phase = computed(() => PHASES[step.value.kind])
</script>

<style scoped>
.header {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.back {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  background: var(--white);
}

.back path {
  fill: none;
  stroke: var(--night);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.progress {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.25rem;
  font-size: 0.9rem;
}

.bars {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 5px;
}

.bar {
  height: 8px;
  border: 1px solid var(--edge);
  border-radius: 4px;
  background: var(--white);
}

.bar--on {
  border-color: var(--cobalt);
  background: var(--cobalt);
}
</style>
