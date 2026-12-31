<template>
  <h1 class="title">Regarde la ligne</h1>
  <p class="equation">{{ written(calculation) }}</p>
  <JumpLine :parts="parts" :jumps="2" />
  <div class="card">
    <p>{{ overshootEquation(parts) }}</p>
    <p>{{ signed(parts.jump) }}, c’est {{ Math.abs(parts.back) }} de trop : on revient.</p>
    <p class="result">{{ written(calculation) }} = {{ parts.result }}</p>
  </div>
  <button type="button" class="primary" @click="$emit('retry')">Je le refais</button>
</template>

<script setup lang="ts">
import type { Format } from '../../application/Mission'
import { written, type Calculation } from '../../domain/calculation/Calculation'
import { overshoot } from '../../domain/calculation/overshoot'
import JumpLine from './JumpLine.vue'
import { overshootEquation } from './overshootEquation'
import { signed } from './signed'

/** `format` est toujours « result » : cette stratégie n'a pas de calcul à trou. */
const props = defineProps<{ calculation: Calculation; format: Format }>()
defineEmits<{ retry: [] }>()

const parts = overshoot(props.calculation)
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
</style>
