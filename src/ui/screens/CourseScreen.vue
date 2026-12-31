<template>
  <main class="screen screen--night course">
    <ScreenHeader :to="place.worldPath" label="Revenir aux parcours">
      <h1 class="title">{{ place.course.title }}</h1>
    </ScreenHeader>
    <p class="count">{{ summary }}</p>
    <p v-if="place.course.starsNote" class="count note">{{ place.course.starsNote }}</p>
    <StarMap :stars="states" :world="place.course.world" :names="names" />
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
    <RouterLink :to="place.missionPath" class="primary">Décoller</RouterLink>
  </main>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { starId, starName } from '../../domain/course/Star'
import { NEW_RECORD, starState, type StarState } from '../../domain/mastery/CalculationRecord'
import { countLit } from '../../domain/mastery/countLit'
import type { Duration } from '../../domain/session/sessionPlan'
import ScreenHeader from '../components/ScreenHeader.vue'
import StarIcon from '../components/StarIcon.vue'
import StarMap from '../components/StarMap.vue'
import { litSummary } from '../litSummary'
import type { Place } from '../places'
import { useServices } from '../services'

const DURATIONS: readonly Duration[] = [5, 10]
const LEGEND: readonly { state: StarState; label: string }[] = [
  { state: 'new', label: 'à découvrir' },
  { state: 'warm', label: 'ça chauffe' },
  { state: 'known', label: 'je le sais' },
]

const props = defineProps<{ place: Place }>()
const { repository } = useServices()
const { records, duration: savedDuration } = repository.load()

const states = computed(() =>
  props.place.course.stars.map((star) => starState(records[starId(star)] ?? NEW_RECORD)),
)
/** Les noms des étoiles, quand le parcours a une précision à donner à leur sujet. */
const names = computed(() => {
  const { starsNote, stars } = props.place.course
  return starsNote ? stars.map(starName) : undefined
})
const summary = computed(() => {
  const { stars } = props.place.course
  return litSummary(countLit(stars, records), stars.length)
})

const duration = ref(savedDuration)
function choose(choice: Duration) {
  duration.value = choice
  repository.save({ ...repository.load(), duration: choice })
}
</script>

<style scoped>
.title {
  font-size: 1.4rem;
  line-height: 1.2;
}

.course {
  gap: 0.625rem;
  height: 100dvh;
  min-height: 36rem;
}

.count,
.legend {
  color: var(--soft);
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

.note {
  font-size: 0.9rem;
  text-wrap: balance;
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
