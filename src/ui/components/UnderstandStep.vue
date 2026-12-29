<template>
  <div>
    <h1 class="title">Remplis la fusée</h1>
    <p>Elle a 10 places. Touche un jeton orange.</p>
  </div>
  <p class="equation">{{ calculation.left }} + {{ calculation.right }}</p>
  <SwapHint :calculation="calculation" :first="parts.big" reason="on part du plus grand" />
  <Rocket :blue="parts.big" :orange="placed" interactive @take="placed--" />
  <section class="outside" aria-label="Jetons dehors">
    <span>Dehors</span>
    <div class="tokens">
      <button
        v-for="index in parts.small"
        :key="index"
        type="button"
        class="slot"
        :class="{ 'slot--empty': index <= placed }"
        :disabled="index <= placed || full"
        :aria-label="index <= placed ? 'Place libre' : 'Mettre un jeton orange dans la fusée'"
        @click="placed++"
      >
        <Token v-if="index > placed" color="orange" />
      </button>
    </div>
  </section>
  <div class="card" aria-live="polite">
    <span>{{ message }}</span>
    <span class="result">{{ rewriting }}</span>
  </div>
  <button v-if="full" type="button" class="primary" @click="$emit('next')">Continuer</button>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Calculation } from '../../domain/calculation/Calculation'
import { makeTen } from '../../domain/calculation/makeTen'
import Rocket from './Rocket.vue'
import SwapHint from './SwapHint.vue'
import Token from './Token.vue'

const props = defineProps<{ calculation: Calculation }>()
defineEmits<{ next: [] }>()

const parts = makeTen(props.calculation)
const placed = ref(0)
const full = computed(() => placed.value === parts.toTen)

const message = computed(() => {
  if (full.value) return `La fusée est pleine : 10. Il reste ${parts.rest} dehors.`
  const free = parts.toTen - placed.value
  return free > 1 ? `Il reste ${free} places.` : 'Encore 1 place !'
})

/** Le calcul se transforme sous ses yeux : 8 + 5, puis 9 + 4, puis 10 + 3. */
const rewriting = computed(() => {
  const { left, right } = props.calculation
  const asked = `${left} + ${right}`
  if (full.value) return `${asked} = 10 + ${parts.rest} = ${left + right}`
  if (placed.value === 0) return `${asked} = ?`
  return `${asked} = ${parts.big + placed.value} + ${parts.small - placed.value}`
})
</script>

<style scoped>
.title {
  font-size: 1.6rem;
}

.outside {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  align-items: center;
}

.tokens {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  justify-content: center;
}

.slot {
  width: 3.25rem;
  height: 3.25rem;
  padding: 2px;
  border: 2px dashed transparent;
  border-radius: 50%;
  background: transparent;
}

.slot--empty {
  border-color: var(--edge);
}

.slot:disabled {
  cursor: default;
}

.result {
  font-size: 1.75rem;
  font-weight: 700;
}
</style>
