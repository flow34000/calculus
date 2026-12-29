<template>
  <div>
    <h1 class="title">Découpe maligne</h1>
    <p class="lead">Comment couper {{ parts.small }} pour remplir la fusée ?</p>
  </div>
  <p class="equation">{{ step.calculation.left }} + {{ step.calculation.right }}</p>
  <SwapHint :calculation="step.calculation" :first="parts.big" reason="on part du plus grand" />
  <Rocket :blue="parts.big" :orange="done ? parts.toTen : 0" />
  <div v-if="!done" class="choices" role="group" aria-label="Les découpes possibles">
    <button
      v-for="first in step.choices"
      :key="first"
      type="button"
      class="choice"
      @click="$emit('split', first)"
    >
      {{ first }} et {{ parts.small - first }}
    </button>
  </div>
  <p class="feedback" aria-live="polite">{{ feedback }}</p>
  <template v-if="done">
    <div class="card">
      <span>{{ parts.big }} + {{ parts.toTen }} + {{ parts.rest }}</span>
      <span class="result">10 + {{ parts.rest }} = {{ 10 + parts.rest }}</span>
    </div>
    <button type="button" class="primary" @click="$emit('next')">Continuer</button>
  </template>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Step } from '../../application/Mission'
import { makeTen } from '../../domain/calculation/makeTen'
import Rocket from './Rocket.vue'
import SwapHint from './SwapHint.vue'

const props = defineProps<{ step: Extract<Step, { kind: 'split' }> }>()
defineEmits<{ split: [first: number]; next: [] }>()

const parts = makeTen(props.step.calculation)
const done = computed(() => props.step.status === 'correct')

const feedback = computed(() => {
  const { chosen, status } = props.step
  if (status === 'correct') return 'Oui ! La fusée est pleine.'
  if (status !== 'incorrect' || chosen === undefined) return ''
  return chosen < parts.toTen
    ? `Avec ${chosen}, il reste des places vides.`
    : `Avec ${chosen}, ça déborde de la fusée.`
})
</script>

<style scoped>
.title {
  font-size: 1.6rem;
}

.choices {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.6rem;
}

.choice {
  min-height: 4rem;
  border: 3px solid var(--cobalt);
  border-radius: 1.125rem;
  background: var(--white);
  color: var(--night);
  font-size: 1.4rem;
  font-weight: 700;
}

.feedback {
  min-height: 1.6em;
  text-align: center;
}

.result {
  font-size: 1.75rem;
  font-weight: 700;
}
</style>
