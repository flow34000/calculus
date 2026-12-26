<template>
  <div>
    <h1 class="title">Test de départ</h1>
    <p class="lead">Question {{ step.rank }} sur {{ step.total }}. Réponds si tu sais.</p>
  </div>
  <p class="equation">
    {{ written(step.calculation) }} =
    <output class="box" aria-label="Ta réponse">{{ typed || '?' }}</output>
  </p>
  <Keypad @digit="type" @erase="erase" @submit="submit" />
  <button type="button" class="link" @click="$emit('answer', -1)">Je ne sais pas encore</button>
</template>

<script setup lang="ts">
import type { Step } from '../../application/Mission'
import { written } from '../../domain/calculation/Calculation'
import { useTypedNumber } from '../composables/useTypedNumber'
import Keypad from './Keypad.vue'

defineProps<{ step: Extract<Step, { kind: 'placement' }> }>()
const emit = defineEmits<{ answer: [value: number] }>()

const { typed, type, erase, submit: submitTyped } = useTypedNumber()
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
