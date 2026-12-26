<template>
  <h1 class="title">Chasse aux dizaines</h1>
  <p class="lead">Touche les deux nombres qui font 10.</p>
  <div class="numbers" role="group" aria-label="Les trois nombres">
    <button
      v-for="(number, index) in step.numbers"
      :key="index"
      type="button"
      class="number"
      :class="{ 'number--on': isSelected(index) }"
      :aria-pressed="isSelected(index)"
      :disabled="!!step.pair"
      @click="toggle(index)"
    >
      {{ number }}
    </button>
  </div>
  <p class="feedback" aria-live="polite">{{ feedback }}</p>
  <template v-if="step.pair">
    <output class="equation answer" aria-label="Ta réponse">{{ typed || '?' }}</output>
    <button v-if="step.status === 'correct'" type="button" class="primary" @click="$emit('next')">
      Continuer
    </button>
    <Keypad v-else @digit="type" @erase="erase" @submit="submit" />
  </template>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Step } from '../../application/Mission'
import { useTypedNumber } from '../composables/useTypedNumber'
import Keypad from './Keypad.vue'

const props = defineProps<{ step: Extract<Step, { kind: 'tens' }> }>()
const emit = defineEmits<{
  pair: [first: number, second: number]
  answer: [value: number]
  next: []
}>()

const picked = ref<number[]>([])
const isSelected = (index: number) => (props.step.pair ?? picked.value).includes(index)

function toggle(index: number) {
  if (picked.value.includes(index)) {
    picked.value = []
    return
  }
  picked.value = [...picked.value, index].slice(-2)
  const [first, second] = picked.value
  if (first === undefined || second === undefined) return
  emit('pair', first, second)
  picked.value = []
}

const feedback = computed(() => {
  const { numbers, pair, status } = props.step
  if (!pair) return status === 'incorrect' ? 'Ces deux-là ne font pas 10. Cherche encore.' : ''
  const [first, second] = pair
  const other = numbers[3 - first - second]!
  const found = `${numbers[first]} + ${numbers[second]} = 10`
  if (status === 'correct') return `Oui ! ${found}, et 10 + ${other} = ${10 + other}.`
  if (status === 'incorrect') return `${found}. Ajoute encore ${other} à 10.`
  return `${found}. Et avec ${other} en plus ?`
})

const { typed, type, erase, submit: submitTyped } = useTypedNumber()
const submit = () => submitTyped((value) => emit('answer', value))
</script>

<style scoped>
.title {
  font-size: 1.5rem;
  text-align: center;
}

.lead,
.feedback {
  text-align: center;
}

.feedback {
  min-height: 1.6em;
}

.numbers {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.number {
  width: 5.5rem;
  height: 5.5rem;
  border: 4px solid var(--cobalt);
  border-radius: 50%;
  background: var(--white);
  color: var(--night);
  font-size: 2.5rem;
  font-weight: 700;
}

.number--on {
  background: var(--cobalt);
  color: var(--white);
}

.number:disabled {
  cursor: default;
}

.answer {
  display: block;
}
</style>
