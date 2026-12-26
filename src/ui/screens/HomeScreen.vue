<template>
  <main class="screen screen--night home">
    <header>
      <h1>Cap sur la Lune</h1>
      <p class="count">{{ summary }}</p>
    </header>
    <p v-if="unreadable" class="alert" role="alert">
      La sauvegarde n’a pas pu être relue. Elle est conservée de côté.
    </p>
    <StarMap :stars="stars" />
    <ul class="legend">
      <li v-for="item in LEGEND" :key="item.state">
        <StarIcon :state="item.state" class="icon" />{{ item.label }}
      </li>
    </ul>
    <fieldset class="durations">
      <legend class="visually-hidden">Durée de la mission</legend>
      <button
        v-for="choice in DURATIONS"
        :key="choice"
        type="button"
        class="duration"
        :aria-pressed="choice === duration"
        @click="choose(choice)"
      >
        {{ choice }} minutes
      </button>
    </fieldset>
    <RouterLink to="/mission" class="primary">Décoller</RouterLink>
  </main>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { calculationId } from '../../domain/calculation/crossingTen'
import type { Destination } from '../../domain/destination/Destination'
import { NEW_RECORD, starState, type StarState } from '../../domain/mastery/CalculationRecord'
import type { Duration } from '../../domain/session/sessionPlan'
import StarIcon from '../components/StarIcon.vue'
import StarMap from '../components/StarMap.vue'
import { useServices } from '../services'

const DURATIONS: readonly Duration[] = [5, 10]
const LEGEND: readonly { state: StarState; label: string }[] = [
  { state: 'new', label: 'à découvrir' },
  { state: 'warm', label: 'ça chauffe' },
  { state: 'known', label: 'je le sais' },
]

const props = defineProps<{ destination: Destination }>()
const { repository } = useServices()
const { records, duration: savedDuration } = repository.load()
const unreadable = repository.hasUnreadableData()

const stars = props.destination.calculations.map((c) =>
  starState(records[calculationId(c)] ?? NEW_RECORD),
)
const summary = computed(() => {
  const lit = stars.filter((state) => state === 'known').length
  return `${lit} ${lit > 1 ? 'étoiles allumées' : 'étoile allumée'} sur ${stars.length}`
})

const duration = ref(savedDuration)
function choose(choice: Duration) {
  duration.value = choice
  repository.save({ ...repository.load(), duration: choice })
}
</script>

<style scoped>
.home {
  gap: 0.625rem;
  height: 100dvh;
  min-height: 36rem;
}

h1 {
  font-size: 1.8rem;
  line-height: 1.25;
}

.count,
.legend {
  color: var(--soft);
}

.alert {
  padding: 0.75rem;
  border: 2px solid var(--comet);
  border-radius: 0.75rem;
}

.legend {
  display: flex;
  justify-content: space-between;
  margin: 0;
  padding: 0 0.375rem;
  font-size: 0.9rem;
  list-style: none;
}

.legend li {
  display: flex;
  gap: 0.375rem;
  align-items: center;
}

.icon {
  width: 1.125rem;
  height: 1.125rem;
}

.durations {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.625rem;
  margin: 0;
  padding: 0;
  border: 0;
}

.duration {
  height: 3rem;
  border: 2px solid var(--dim);
  border-radius: 0.875rem;
  background: transparent;
  color: var(--white);
  font-weight: 700;
}

.duration[aria-pressed='true'] {
  background: var(--white);
  color: var(--night);
}

.primary {
  margin-top: 0;
}
</style>
