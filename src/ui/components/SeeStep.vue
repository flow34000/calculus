<template>
  <h1 class="title">Combien de places vides ?</h1>
  <Rocket :blue="step.filled" />
  <output class="equation answer" aria-label="Ta réponse">{{ typed || '?' }}</output>
  <p class="feedback" aria-live="polite">
    <template v-if="step.status === 'correct'">
      Oui ! {{ step.filled }} et {{ 10 - step.filled }} font 10.
    </template>
    <template v-else-if="step.status === 'incorrect'">
      Compte les places blanches et essaie encore.
    </template>
  </p>
  <button v-if="step.status === 'correct'" type="button" class="primary" @click="$emit('next')">
    Continuer
  </button>
  <Keypad v-else @digit="type" @erase="erase" @submit="submit" />
</template>

<script setup lang="ts">
import type { Step } from '../../application/Mission'
import { useTypedNumber } from '../composables/useTypedNumber'
import Keypad from './Keypad.vue'
import Rocket from './Rocket.vue'

defineProps<{ step: Extract<Step, { kind: 'see' }> }>()
const emit = defineEmits<{ answer: [value: number]; next: [] }>()

const { typed, type, erase, submit: submitTyped } = useTypedNumber()
const submit = () => submitTyped((value) => emit('answer', value))
</script>

<style scoped>
.title {
  font-size: 1.5rem;
  text-align: center;
}

.answer {
  display: block;
}

.feedback {
  min-height: 1.6em;
  text-align: center;
}
</style>
