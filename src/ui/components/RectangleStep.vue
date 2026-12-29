<template>
  <h1 class="title">{{ TITLES[state] }}</h1>
  <p class="equation">{{ written(calculation) }}</p>
  <SwapHint
    v-if="state !== 'turned'"
    :calculation="calculation"
    :first="parts.rows"
    :reason="`on fait ${parts.rows} rangées`"
  />
  <Rectangle
    v-if="state === 'turned'"
    key="turned"
    :rows="parts.columns"
    :columns="parts.rows"
    turned
  />
  <Rectangle v-else :rows="parts.wholeRows" :columns="parts.columns" :cut="state === 'cut'" />
  <div class="card" aria-live="polite">
    <span>{{ message }}</span>
  </div>
  <button v-if="state === 'whole'" key="cut" type="button" class="primary" @click="state = 'cut'">
    Couper
  </button>
  <button
    v-else-if="state === 'cut' && !square"
    key="turn"
    type="button"
    class="primary"
    @click="state = 'turned'"
  >
    Tourner
  </button>
  <button v-else key="next" type="button" class="primary" @click="$emit('next')">Continuer</button>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { written, type Calculation } from '../../domain/calculation/Calculation'
import { halfOfTen } from '../../domain/calculation/halfOfTen'
import Rectangle from './Rectangle.vue'
import SwapHint from './SwapHint.vue'

type State = 'whole' | 'cut' | 'turned'
const TITLES: Record<State, string> = {
  whole: 'Coupe le rectangle',
  cut: 'Prends la moitié',
  turned: 'Le rectangle tourné',
}

const props = defineProps<{ calculation: Calculation }>()
defineEmits<{ next: [] }>()

const parts = halfOfTen(props.calculation)
/** Un carré tourné reste le même : on ne le propose pas. */
const square = parts.rows === parts.columns
const state = ref<State>('whole')

const message = computed(() => {
  const { rows, columns, whole, product } = parts
  if (state.value === 'whole') return `10 rangées de ${columns}, c’est ${whole}.`
  if (state.value === 'cut') return `${rows} × ${columns} est la moitié de ${whole} : ${product}.`
  return `${columns} rangées de ${rows} : ${columns} × ${rows} = ${product}, comme ${rows} × ${columns}.`
})
</script>

<style scoped>
.title {
  font-size: 1.6rem;
  text-align: center;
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
}
</style>
