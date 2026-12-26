<template>
  <h1 class="title">Regarde la fusée</h1>
  <p class="equation">{{ written(calculation) }}</p>
  <Rocket :blue="result" />
  <div class="card">
    <p>{{ parts.taken }}, c’est {{ parts.toTen }} et encore {{ parts.rest }}.</p>
    <p>{{ parts.start }} − {{ parts.toTen }} : il reste la fusée pleine, 10.</p>
    <p class="result">10 − {{ parts.rest }} = {{ result }}</p>
    <p>Et {{ result }} + {{ parts.taken }} = {{ parts.start }}.</p>
  </div>
  <button type="button" class="primary" @click="$emit('retry')">Je le refais</button>
</template>

<script setup lang="ts">
import { resultOf, written, type Calculation } from '../../domain/calculation/Calculation'
import { downToTen } from '../../domain/calculation/downToTen'
import Rocket from './Rocket.vue'

const props = defineProps<{ calculation: Calculation }>()
defineEmits<{ retry: [] }>()

const parts = downToTen(props.calculation)
const result = resultOf(props.calculation)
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
