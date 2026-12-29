<template>
  <h1 class="title">Regarde la fusée</h1>
  <p class="equation">{{ written(calculation) }}</p>
  <Rocket :blue="result" :removed="parts.rest" />
  <div class="outside">
    <div class="tokens" role="img" :aria-label="`${parts.toTen} jetons retirés dehors`">
      <Token v-for="index in parts.toTen" :key="index" color="removed" class="token" />
    </div>
  </div>
  <div class="card">
    <p>{{ parts.taken }}, c’est {{ parts.toTen }} et encore {{ parts.rest }}.</p>
    <p>{{ parts.start }} − {{ parts.toTen }} : il reste la fusée pleine, 10.</p>
    <p class="result">10 − {{ parts.rest }} = {{ result }}</p>
    <p>Et {{ parts.taken }} + {{ result }} = {{ parts.start }}.</p>
  </div>
  <button type="button" class="primary" @click="$emit('retry')">Je le refais</button>
</template>

<script setup lang="ts">
import type { Format } from '../../application/Mission'
import { resultOf, written, type Calculation } from '../../domain/calculation/Calculation'
import { downToTen } from '../../domain/calculation/downToTen'
import Rocket from './Rocket.vue'
import Token from './Token.vue'

// Les aides reçoivent toutes la forme de la question, même quand elles n'en tiennent pas compte.
const props = defineProps<{ calculation: Calculation; format?: Format }>()
defineEmits<{ retry: [] }>()

const parts = downToTen(props.calculation)
const result = resultOf(props.calculation)
</script>

<style scoped>
.title {
  font-size: 1.6rem;
  text-align: center;
}

.tokens {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  justify-content: center;
}

.token {
  width: 2.75rem;
  height: 2.75rem;
}

.result {
  font-size: 2rem;
  font-weight: 700;
}
</style>
