<template>
  <h1 class="title">Regarde le tableau</h1>
  <p class="equation">{{ question }}</p>
  <SwapHint
    :calculation="calculation"
    :first="number"
    :reason="`on fait glisser les chiffres de ${writtenNumber(number)}`"
  />
  <PlaceTable :number="number" slid zero />
  <div class="card">
    <p>Les chiffres de {{ writtenNumber(number) }} ont glissé d’un rang.</p>
    <p class="result">{{ written(calculation) }} = {{ writtenNumber(product) }}</p>
    <p v-if="format === 'missing'">
      Dans {{ question }}, le nombre caché est {{ writtenNumber(gap.hidden) }}.
    </p>
  </div>
  <button type="button" class="primary" @click="$emit('retry')">Je le refais</button>
</template>

<script setup lang="ts">
import type { Format } from '../../application/Mission'
import {
  gapOf,
  written,
  writtenNumber,
  type Calculation,
} from '../../domain/calculation/Calculation'
import { slideDigits } from '../../domain/calculation/slideDigits'
import { gapQuestion } from './gapQuestion'
import PlaceTable from './PlaceTable.vue'
import SwapHint from './SwapHint.vue'

const props = defineProps<{ calculation: Calculation; format: Format }>()
defineEmits<{ retry: [] }>()

const { number, product } = slideDigits(props.calculation)
const gap = gapOf(props.calculation)
/** Le calcul comme il a été posé. */
const question = props.format === 'missing' ? gapQuestion(gap) : written(props.calculation)
</script>

<style scoped>
.title {
  font-size: 1.6rem;
  text-align: center;
}

.result {
  font-size: 2rem;
  font-weight: 700;
}

/* Très petits écrans : on resserre pour garder le bouton visible sans défiler. */
@media (max-height: 600px) {
  .title {
    font-size: 1.3rem;
  }

  .equation {
    font-size: 1.6rem;
  }

  .result {
    font-size: 1.35rem;
  }

  .card {
    padding: 0.5rem;
    font-size: 0.9rem;
  }
}
</style>
