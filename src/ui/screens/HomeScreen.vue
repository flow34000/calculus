<template>
  <main class="screen screen--night home">
    <header>
      <h1 class="visually-hidden">{{ place.title }}</h1>
      <nav class="tabs" aria-label="Destinations">
        <RouterLink
          v-for="tab in TABS"
          :key="tab.mapPath"
          :to="tab.mapPath"
          replace
          class="tab"
          :aria-current="tab.title === place.title ? 'true' : undefined"
        >
          {{ tab.title }}
        </RouterLink>
      </nav>
      <nav v-if="courses.length" class="courses" aria-label="Parcours">
        <RouterLink
          v-for="choice in courses"
          :key="choice.mapPath"
          :to="choice.mapPath"
          replace
          class="course"
        >
          {{ choice.course }}
        </RouterLink>
      </nav>
      <p class="count">{{ summary }}</p>
    </header>
    <p v-if="notice" class="notice" role="status">{{ notice }}</p>
    <p v-if="unreadable" class="alert" role="alert">
      La sauvegarde n’a pas pu être relue. Elle est conservée de côté.
    </p>
    <StarMap :stars="stars" :to-earth="place.destination.operator === 'subtract'" />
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
    <RouterLink to="/adulte" class="adult">Espace adulte</RouterLink>
  </main>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { calculationId } from '../../domain/calculation/Calculation'
import { NEW_RECORD, starState, type StarState } from '../../domain/mastery/CalculationRecord'
import type { Duration } from '../../domain/session/sessionPlan'
import StarIcon from '../components/StarIcon.vue'
import StarMap from '../components/StarMap.vue'
import { takeNotice } from '../notice'
import { coursesOf, TABS, type Place } from '../places'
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
const unreadable = repository.hasUnreadableData()

const courses = computed(() => coursesOf(props.place))
const notice = ref(takeNotice())
watch(
  () => props.place,
  () => (notice.value = undefined),
)

/** Recalculées au changement d'onglet ou de parcours : l'écran est réutilisé. */
const stars = computed(() =>
  props.place.destination.calculations.map((c) =>
    starState(records[calculationId(c)] ?? NEW_RECORD),
  ),
)
const summary = computed(() => {
  const lit = stars.value.filter((state) => state === 'known').length
  return `${lit} ${lit > 1 ? 'étoiles allumées' : 'étoile allumée'} sur ${stars.value.length}`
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

/* Le choix du parcours ne doit pas être pris sur la carte : on laisse défiler. */
.home:has(.courses) {
  min-height: 40rem;
}

.tabs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.25rem;
  margin-bottom: 0.5rem;
  border-bottom: 2px solid var(--trail);
}

.tab {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 3rem;
  border-bottom: 5px solid transparent;
  color: var(--soft);
  font-size: 1.15rem;
  font-weight: 700;
  text-align: center;
  text-decoration: none;
}

.tab[aria-current] {
  border-color: var(--comet);
  color: var(--white);
}

.courses {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.625rem;
  margin-bottom: 0.5rem;
}

.course {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 2.75rem;
  padding: 0.25rem 0.5rem;
  border: 2px solid var(--dim);
  border-radius: 0.875rem;
  color: var(--white);
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.2;
  text-align: center;
  text-decoration: none;
}

.course[aria-current='page'] {
  background: var(--white);
  color: var(--night);
}

.count,
.legend {
  color: var(--soft);
}

.adult {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  align-self: center;
  min-height: 2.75rem;
  padding: 0 1rem;
  color: var(--soft);
  font-size: 0.9rem;
}

.notice {
  padding: 0.5rem;
  border: 2px solid var(--soft);
  border-radius: 0.75rem;
  text-align: center;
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
