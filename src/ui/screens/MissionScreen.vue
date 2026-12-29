<template>
  <main class="screen" :class="step.kind === 'done' ? 'screen--night' : 'screen--day'">
    <ScreenHeader v-if="step.kind !== 'done'" :to="place.mapPath" label="Revenir à la carte">
      <div v-if="stage" class="progress">
        <span>{{ stage.name }}, étape {{ stage.rank }} sur {{ phases.length }}</span>
        <div class="bars" aria-hidden="true">
          <span
            v-for="bar in phases.length"
            :key="bar"
            class="bar"
            :class="{ 'bar--on': bar <= stage.rank }"
          />
        </div>
      </div>
    </ScreenHeader>

    <component :is="activityOf(step, actions, place.mapPath)" :key="`${step.kind}-${turn}`" />
  </main>
</template>

<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue'
import { Mission, type Step } from '../../application/Mission'
import { phasesOf, type Phase } from '../../domain/session/sessionPlan'
import { activityOf, type Actions } from '../activities'
import ScreenHeader from '../components/ScreenHeader.vue'
import type { Place } from '../places'
import { useServices } from '../services'

const props = defineProps<{ place: Place }>()
const mission = new Mission(useServices(), props.place.course)
const step = shallowRef<Step>(mission.step)
/** Change à chaque nouvelle question, pour repartir d'un composant vierge. */
const turn = ref(mission.turn)

function apply(action: () => void) {
  action()
  step.value = mission.step
  turn.value = mission.turn
}

const actions: Actions = {
  answer: (value) => apply(() => mission.answer(value)),
  pair: (first, second) => apply(() => mission.choosePair(first, second)),
  split: (first) => apply(() => mission.chooseSplit(first)),
  help: () => apply(() => mission.showHelp()),
  retry: () => apply(() => mission.retry()),
  next: () => apply(() => mission.next()),
}

/** Le test de départ n’est pas une étape de la mission. */
const PHASE_OF_STEP: Record<Step['kind'], Phase | undefined> = {
  placement: undefined,
  tens: 'see',
  understand: 'understand',
  split: 'understand',
  practise: 'practise',
  help: 'practise',
  done: 'review',
}
const PHASE_NAMES: Record<Phase, string> = {
  see: 'Voir',
  understand: 'Comprendre',
  practise: 'S’exercer',
  review: 'Faire le point',
}
const phases = phasesOf(props.place.course.hasSee)
/** L’étape de la mission affichée dans l’en-tête. */
const stage = computed(() => {
  const current = PHASE_OF_STEP[step.value.kind]
  return current && { name: PHASE_NAMES[current], rank: phases.indexOf(current) + 1 }
})
</script>

<style scoped>
.progress {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.25rem;
  font-size: 0.9rem;
}

.bars {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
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
