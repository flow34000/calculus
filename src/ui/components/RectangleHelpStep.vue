<template>
  <h1 class="title">Regarde le rectangle</h1>
  <p class="equation">{{ question }}</p>
  <SwapHint
    :calculation="calculation"
    :first="parts.rows"
    :reason="`on fait ${parts.rows} rangées`"
  />
  <Rectangle :rows="parts.wholeRows" :columns="parts.columns" cut compact />
  <div class="card">
    <p>10 rangées de {{ parts.columns }}, c’est {{ parts.whole }}.</p>
    <p>{{ parts.rows }} × {{ parts.columns }} est la moitié de {{ parts.whole }}.</p>
    <p class="result">{{ written(calculation) }} = {{ parts.product }}</p>
    <p v-if="format === 'missing'">Dans {{ question }}, le nombre caché est {{ gap.hidden }}.</p>
  </div>
  <button type="button" class="primary" @click="$emit('retry')">Je le refais</button>
</template>

<script setup lang="ts">
import type { Format } from '../../application/Mission'
import { gapOf, written, type Calculation } from '../../domain/calculation/Calculation'
import { halfOfTen } from '../../domain/calculation/halfOfTen'
import Rectangle from './Rectangle.vue'
import SwapHint from './SwapHint.vue'

const props = defineProps<{ calculation: Calculation; format: Format }>()
defineEmits<{ retry: [] }>()

const parts = halfOfTen(props.calculation)
const gap = gapOf(props.calculation)
/** Le calcul comme il a été posé. */
const question =
  props.format === 'missing'
    ? `${gap.known} ${gap.sign} ? = ${gap.total}`
    : written(props.calculation)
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

/* Petits écrans : on resserre pour garder le bouton visible sans défiler. */
@media (max-height: 720px) {
  .title {
    font-size: 1.3rem;
  }

  .card {
    gap: 0;
    padding: 0.5rem;
    font-size: 0.95rem;
  }

  .result {
    font-size: 1.4rem;
  }
}
</style>
