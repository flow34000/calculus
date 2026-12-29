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
      :class="{ 'row--below': cutAfter && row === cutAfter + 1 }"
    >
      <Token
        v-for="column in columns"
        :key="column"
        :color="cutAfter && row > cutAfter ? 'orange' : 'blue'"
        class="token"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { rowsLabel } from './rowsLabel'
import Token from './Token.vue'

const props = defineProps<{
  rows: number
  columns: number
  /** Coupé sous cette rangée : le morceau du bas change de couleur et s'écarte. */
  cutAfter?: number | undefined
  /** Arrive en pivotant d'un quart de tour. */
  turned?: boolean
  /** Des jetons plus petits, quand le texte prend de la place. */
  compact?: boolean
}>()

const label = computed(() => {
  const { rows, columns, cutAfter: top } = props
  const tokens = `de ${columns} jetons`
  if (!top) return `${rowsLabel(rows)} ${tokens}`
  const bottom = rows - top
  return top === bottom
    ? `Deux moitiés de ${rowsLabel(top)} ${tokens}`
    : `${rowsLabel(top)} et ${rowsLabel(bottom)} ${tokens}`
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

@media (max-height: 600px) {
  .rectangle--compact {
    --token: 2dvh;
  }
}

/* La coupe : un espace et un trait entre les deux morceaux. */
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
