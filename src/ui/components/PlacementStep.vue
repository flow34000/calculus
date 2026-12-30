<template>
  <div>
    <h1 class="title">Test de départ</h1>
    <p class="lead">Question {{ step.rank }} sur {{ step.total }}. Réponds si tu sais.</p>
  </div>
  <p class="equation" :class="{ 'equation--long': digits > 2 }">
    {{ written(step.calculation) }} =
    <output class="box" aria-label="Ta réponse">{{ writtenNumber(typed) || '?' }}</output>
  </p>
  <Keypad @digit="type" @erase="erase" @submit="submit" />
  <button type="button" class="link" @click="$emit('answer', -1)">Je ne sais pas encore</button>
</template>

<script setup lang="ts">
import type { Step } from '../../application/Mission'
import { written, writtenNumber } from '../../domain/calculation/Calculation'
import { strategyOf } from '../../domain/calculation/strategy'
import { answerDigits } from '../answerDigits'
import { useTypedNumber } from '../composables/useTypedNumber'
import Keypad from './Keypad.vue'

const props = defineProps<{ step: Extract<Step, { kind: 'placement' }> }>()
const emit = defineEmits<{ answer: [value: number] }>()

const digits = answerDigits(strategyOf(props.step.calculation))
const { typed, type, erase, submit: submitTyped } = useTypedNumber(digits)
const submit = () => submitTyped((value) => emit('answer', value))
</script>

<style scoped>
.title {
  font-size: 1.6rem;
  text-align: center;
}

.lead {
  text-align: center;
}

.equation--long {
  font-size: min(2.4rem, 8vw);
}

.box {
  display: inline-block;
  min-width: 6rem;
  border: 4px solid var(--cobalt);
  border-radius: 1.125rem;
  background: var(--white);
}

.link {
  min-height: 3rem;
  border: 0;
  background: transparent;
  color: var(--cobalt);
  text-decoration: underline;
}
</style>
