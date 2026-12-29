<template>
  <h1 class="title">Regarde la fusée</h1>
  <p class="equation">{{ calculation.left }} + {{ calculation.right }}</p>
  <SwapHint :calculation="calculation" :first="parts.big" reason="on part du plus grand" />
  <Rocket :blue="parts.big" :orange="parts.toTen" />
  <div class="outside">
    <div class="tokens" role="img" :aria-label="`${parts.rest} jetons orange restent dehors`">
      <Token v-for="index in parts.rest" :key="index" color="orange" class="token" />
    </div>
    <span>{{ parts.rest > 1 ? `${parts.rest} restent dehors` : '1 reste dehors' }}</span>
  </div>
  <div class="card">
    <p>{{ parts.small }}, c’est {{ parts.toTen }} et encore {{ parts.rest }}.</p>
    <p>{{ parts.big }} + {{ parts.toTen }} remplit la fusée : 10.</p>
    <p class="result">10 + {{ parts.rest }} = {{ 10 + parts.rest }}</p>
    <p v-if="format === 'missing'">
      Dans {{ calculation.left }} + ? = {{ 10 + parts.rest }}, le nombre caché est
      {{ calculation.right }}.
    </p>
  </div>
  <button type="button" class="primary" @click="$emit('retry')">Je le refais</button>
</template>

<script setup lang="ts">
import type { Format } from '../../application/Mission'
import type { Calculation } from '../../domain/calculation/Calculation'
import { makeTen } from '../../domain/calculation/makeTen'
import Rocket from './Rocket.vue'
import SwapHint from './SwapHint.vue'
import Token from './Token.vue'

const props = defineProps<{ calculation: Calculation; format: Format }>()
defineEmits<{ retry: [] }>()

const parts = makeTen(props.calculation)
</script>

<style scoped>
.title {
  font-size: 1.6rem;
  text-align: center;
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

.token {
  width: 2.75rem;
  height: 2.75rem;
}

.result {
  font-size: 2rem;
  font-weight: 700;
}
</style>
