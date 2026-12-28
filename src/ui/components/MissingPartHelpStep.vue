<template>
  <h1 class="title">Regarde la fusée</h1>
  <p class="equation">{{ question }}</p>
  <Rocket :blue="parts.known" :orange="parts.toTen" />
  <div class="outside">
    <div class="tokens" role="img" :aria-label="`${parts.rest} jetons orange dehors`">
      <Token v-for="index in parts.rest" :key="index" color="orange" class="token" />
    </div>
  </div>
  <div class="card">
    <p>De {{ parts.known }} à 10, il manque {{ parts.toTen }}.</p>
    <p>De 10 à {{ parts.total }}, il manque encore {{ parts.rest }}.</p>
    <p class="result">{{ parts.toTen }} + {{ parts.rest }} = {{ parts.missing }}</p>
    <p>Donc {{ parts.total }} − {{ parts.known }} = {{ parts.missing }}.</p>
    <p>Et {{ parts.known }} + {{ parts.missing }} = {{ parts.total }}.</p>
  </div>
  <button type="button" class="primary" @click="$emit('retry')">Je le refais</button>
</template>

<script setup lang="ts">
import type { Format } from '../../application/Mission'
import { written, type Calculation } from '../../domain/calculation/Calculation'
import { missingPart } from '../../domain/calculation/missingPart'
import Rocket from './Rocket.vue'
import Token from './Token.vue'

const props = defineProps<{ calculation: Calculation; format: Format }>()
defineEmits<{ retry: [] }>()

const parts = missingPart(props.calculation)
/** Le calcul comme il a été posé. */
const question =
  props.format === 'missing' ? `${parts.known} + ? = ${parts.total}` : written(props.calculation)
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
