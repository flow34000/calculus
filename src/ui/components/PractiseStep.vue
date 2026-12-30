<template>
  <h1 class="title">{{ missing ? 'Quel est le nombre caché ?' : 'Combien ça fait ?' }}</h1>
  <p class="equation question" :class="{ 'question--long': digits > 2 }">
    <span v-if="missing">{{ writtenNumber(gap.known) }} {{ gap.sign }}</span>
    <span v-else>{{ written(step.calculation) }} =</span>
    <output class="box" aria-label="Ta réponse">{{ writtenNumber(typed) || '?' }}</output>
    <span v-if="missing">= {{ writtenNumber(gap.total) }}</span>
  </p>
  <div class="feedback" aria-live="polite">
    <template v-if="step.status === 'correct'">
      <span>Oui, c’est {{ writtenNumber(expectedAnswer(step.calculation, step.format)) }}.</span>
      <button type="button" class="primary action" @click="$emit('next')">Suivant</button>
    </template>
    <template v-else-if="step.status === 'incorrect'">
      <span>Pas tout à fait. Regardons !</span>
      <button type="button" class="primary action" @click="$emit('help')">Montre-moi</button>
    </template>
  </div>
  <template v-if="step.status === 'answering'">
    <Keypad @digit="type" @erase="erase" @submit="submit" />
    <button type="button" class="link" @click="$emit('help')">Je veux voir {{ picture }}</button>
  </template>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { expectedAnswer, type Step } from '../../application/Mission'
import { gapOf, written, writtenNumber } from '../../domain/calculation/Calculation'
import type { Strategy } from '../../domain/calculation/strategy'
import { answerDigits } from '../answerDigits'
import { useTypedNumber } from '../composables/useTypedNumber'
import Keypad from './Keypad.vue'

const props = defineProps<{ step: Extract<Step, { kind: 'practise' }> }>()
const emit = defineEmits<{ answer: [value: number]; help: []; next: [] }>()

const missing = computed(() => props.step.format === 'missing')
const gap = computed(() => gapOf(props.step.calculation))
/** Ce que l'aide montre. */
const PICTURES: Record<Strategy, string> = {
  makeTen: 'la fusée',
  downToTen: 'la fusée',
  missingPart: 'la fusée',
  halfOfTen: 'le rectangle',
  cutRows: 'le rectangle',
  slideDigits: 'le tableau',
}
const picture = computed(() => PICTURES[props.step.strategy])

const digits = answerDigits(props.step.strategy)
const { typed, type, erase, submit: submitTyped } = useTypedNumber(digits)
const submit = () => submitTyped((value) => emit('answer', value))
</script>

<style scoped>
.title {
  font-size: 1.3rem;
  text-align: center;
}

.question {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
}

.box {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 5rem;
  height: min(5.25rem, 11dvh);
  border: 4px solid var(--cobalt);
  border-radius: 1.125rem;
  background: var(--white);
}

/* « 999 × ? = 9 990 » tient sur une ligne d'un petit téléphone. */
.question--long {
  font-size: min(2.4rem, 8vw);
}

.question--long .box {
  min-width: 4.5rem;
}

.feedback {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  align-items: center;
  min-height: 3.5rem;
  font-size: 1.2rem;
  text-align: center;
}

.action {
  margin-top: 0;
}

.link {
  min-height: 3rem;
  border: 0;
  background: transparent;
  color: var(--cobalt);
  text-decoration: underline;
}
</style>
