<template>
  <div
    class="rectangle"
    :class="{ 'rectangle--turned': turned, 'rectangle--compact': compact }"
    role="img"
    :aria-label="label"
  >
    <div
      v-for="row in rows"
      :key="row"
      class="row"
      :class="{ 'row--below': half && row === half + 1 }"
    >
      <Token
        v-for="column in columns"
        :key="column"
        :color="half && row > half ? 'orange' : 'blue'"
        class="token"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import Token from './Token.vue'

const props = defineProps<{
  rows: number
  columns: number
  /** Coupé en deux moitiés : celle du bas change de couleur et s'écarte. */
  cut?: boolean
  /** Arrive en pivotant d'un quart de tour. */
  turned?: boolean
  /** Des jetons plus petits, quand le texte prend de la place. */
  compact?: boolean
}>()

/** Le nombre de rangées de la moitié du haut, ou 0 quand le rectangle est entier. */
const half = computed(() => (props.cut ? props.rows / 2 : 0))

const label = computed(() => {
  const tokens = `de ${props.columns} jetons`
  return props.cut
    ? `Deux moitiés de ${half.value} rangées ${tokens}`
    : `${props.rows} rangées ${tokens}`
})
</script>

<style scoped>
.rectangle {
  /* 10 rangées tiennent sans défiler sur un petit téléphone. */
  --token: min(1.75rem, 6.5vw, 2.9dvh);
  display: flex;
  flex-direction: column;
  gap: 2px;
  align-items: center;
}

.rectangle--compact {
  --token: min(1.5rem, 6.5vw, 2.5dvh);
}

.row {
  display: flex;
  gap: 4px;
}

/* La coupe : un espace et un trait entre les deux moitiés. */
.row--below {
  margin-top: 4px;
  padding-top: 6px;
  border-top: 3px dashed var(--night);
}

.token {
  width: var(--token);
  height: var(--token);
}

.rectangle--turned {
  animation: turn 0.6s ease-out;
}

@keyframes turn {
  from {
    transform: rotate(-90deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .rectangle--turned {
    animation: none;
  }
}
</style>
