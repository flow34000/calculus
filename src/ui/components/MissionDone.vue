<template>
  <!-- Une étoile pleine veut dire « je le sais » : on ne la montre que si elle est gagnée. -->
  <StarIcon :state="lit.length ? 'known' : 'warm'" class="big-star" />
  <h1 class="title">{{ title }}</h1>
  <ul v-if="lit.length" class="list list--lit">
    <li v-for="calculation in lit" :key="calculationId(calculation)">{{ solved(calculation) }}</li>
  </ul>
  <section v-if="warm.length" class="warm">
    <h2>{{ lit.length ? 'Et ceux-là chauffent' : 'Ces calculs chauffent' }}</h2>
    <ul class="list">
      <li v-for="calculation in warm" :key="calculationId(calculation)">
        <StarIcon state="warm" class="icon" />{{ written(calculation) }}
      </li>
    </ul>
  </section>
  <p class="note">La comète t’attend pour la prochaine mission.</p>
  <RouterLink :to="map" replace class="primary home">Voir ma carte</RouterLink>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { resultOf, written, type Calculation } from '../../domain/calculation/Calculation'
import { calculationId } from '../../domain/calculation/crossingTen'
import StarIcon from './StarIcon.vue'

const props = defineProps<{
  lit: readonly Calculation[]
  warm: readonly Calculation[]
  /** La carte à retrouver. */
  map: string
}>()

const title = computed(() => {
  if (props.lit.length === 1) return 'Tu as allumé une étoile'
  if (props.lit.length > 1) return `Tu as allumé ${props.lit.length} étoiles`
  return 'Mission terminée'
})

const solved = (c: Calculation) => `${written(c)} = ${resultOf(c)}`
</script>

<style scoped>
.big-star {
  width: 8rem;
  height: 8rem;
  margin: 1.5rem auto 0;
  animation: ignite 0.7s ease-out;
}

@keyframes ignite {
  from {
    transform: scale(0.3);
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .big-star {
    animation: none;
  }
}

.title {
  font-size: 1.9rem;
  text-align: center;
}

.warm {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem;
  border: 2px solid var(--trail);
  border-radius: 1.25rem;
}

.warm h2 {
  font-size: 1.2rem;
}

.list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 1.5rem;
  margin: 0;
  padding: 0;
  font-size: 1.6rem;
  font-weight: 700;
  list-style: none;
}

.list--lit {
  justify-content: center;
}

.list li {
  display: flex;
  gap: 0.6rem;
  align-items: center;
}

.icon {
  width: 1.75rem;
  height: 1.75rem;
}

.note {
  color: var(--soft);
  text-align: center;
}
</style>
