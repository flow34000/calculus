<template>
  <h1 class="title">{{ TITLES[state] }}</h1>
  <p class="equation">{{ written(calculation) }}</p>
  <SwapHint
    :calculation="calculation"
    :first="number"
    :reason="`on fait glisser les chiffres de ${writtenNumber(number)}`"
  />
  <PlaceTable
    :number="number"
    :slid="state !== 'start'"
    :zero="state === 'done'"
    @fill="state = 'done'"
  />
  <div class="card" aria-live="polite">
    <span>{{ message }}</span>
    <span class="result">{{ rewriting }}</span>
  </div>
  <button
    v-if="state === 'start'"
    key="slide"
    type="button"
    class="primary"
    @click="state = 'slid'"
  >
    Glisser d’un rang
  </button>
  <button
    v-else-if="state === 'done'"
    key="next"
    type="button"
    class="primary"
    @click="$emit('next')"
  >
    Continuer
  </button>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { written, writtenNumber, type Calculation } from '../../domain/calculation/Calculation'
import { slideDigits } from '../../domain/calculation/slideDigits'
import PlaceTable from './PlaceTable.vue'
import SwapHint from './SwapHint.vue'

type State = 'start' | 'slid' | 'done'

const props = defineProps<{ calculation: Calculation }>()
defineEmits<{ next: [] }>()

const { number, product } = slideDigits(props.calculation)
const state = ref<State>('start')

const TITLES: Record<State, string> = {
  start: 'Fais glisser les chiffres',
  slid: 'Une place est libre',
  done: 'Les chiffres ont glissé',
}
const MESSAGES: Record<State, string> = {
  start: '10 fois plus : chaque chiffre glisse d’un rang.',
  slid: 'Touche la place des unités : elle est vide.',
  done: 'Chaque chiffre vaut 10 fois plus.',
}
const message = computed(() => MESSAGES[state.value])
const rewriting = computed(
  () => `${written(props.calculation)} = ${state.value === 'done' ? writtenNumber(product) : '?'}`,
)
</script>

<style scoped>
.title {
  font-size: 1.6rem;
  text-align: center;
}

.result {
  font-size: 1.75rem;
  font-weight: 700;
}

/* Très petits écrans : on resserre pour garder le bouton visible sans défiler. */
@media (max-height: 600px) {
  .title {
    font-size: 1.3rem;
  }

  .card {
    padding: 0.5rem;
    font-size: 0.95rem;
  }

  .result {
    font-size: 1.4rem;
  }
}
</style>
