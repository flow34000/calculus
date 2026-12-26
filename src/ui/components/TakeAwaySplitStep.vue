<template>
  <div>
    <h1 class="title">Découpe maligne</h1>
    <p class="lead">Comment couper {{ parts.taken }} pour redescendre à 10&nbsp;?</p>
  </div>
  <p class="equation">{{ written(step.calculation) }}</p>
  <Rocket :blue="10" />
  <div class="outside">
    <div class="tokens" role="img" :aria-label="outsideLabel">
      <Token
        v-for="index in parts.toTen"
        :key="index"
        :color="done ? 'removed' : 'blue'"
        class="token"
      />
    </div>
  </div>
  <div v-if="!done" class="choices" role="group" aria-label="Les découpes possibles">
    <button
      v-for="first in step.choices"
      :key="first"
      type="button"
      class="choice"
      @click="$emit('split', first)"
    >
      {{ first }} et {{ parts.taken - first }}
    </button>
  </div>
  <p class="feedback" aria-live="polite">{{ feedback }}</p>
  <template v-if="done">
    <div class="card">
      <span>{{ parts.start }} − {{ parts.toTen }} − {{ parts.rest }}</span>
      <span class="result">10 − {{ parts.rest }} = {{ 10 - parts.rest }}</span>
    </div>
    <button type="button" class="primary" @click="$emit('next')">Continuer</button>
  </template>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Step } from '../../application/Mission'
import { written } from '../../domain/calculation/Calculation'
import { downToTen } from '../../domain/calculation/downToTen'
import Rocket from './Rocket.vue'
import Token from './Token.vue'

const props = defineProps<{ step: Extract<Step, { kind: 'split' }> }>()
defineEmits<{ split: [first: number]; next: [] }>()

const parts = downToTen(props.step.calculation)
const done = computed(() => props.step.status === 'correct')

const outsideLabel = computed(() => {
  const tokens = parts.toTen > 1 ? 'jetons' : 'jeton'
  const removed = parts.toTen > 1 ? 'retirés' : 'retiré'
  return done.value
    ? `${parts.toTen} ${tokens} ${removed} dehors`
    : `${parts.toTen} ${tokens} dehors`
})

const feedback = computed(() => {
  const { chosen, status } = props.step
  if (status === 'correct') return 'Oui ! Tu es à 10.'
  if (status !== 'incorrect' || chosen === undefined) return ''
  return chosen < parts.toTen
    ? `Avec ${chosen}, on reste au-dessus de 10.`
    : `Avec ${chosen}, on passe en dessous de 10.`
})
</script>

<style scoped>
.title {
  font-size: 1.6rem;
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
