<template>
  <h1 class="title">{{ TITLES[state] }}</h1>
  <p class="equation">{{ written(calculation) }}</p>
  <SwapHint
    v-if="state !== 'turned'"
    :calculation="calculation"
    :first="lesson.rows"
    :reason="`on fait ${lesson.rows} rangées`"
  />
  <Rectangle
    v-if="state === 'turned'"
    key="turned"
    :rows="lesson.columns"
    :columns="lesson.rows"
    turned
  />
  <Rectangle
    v-else
    :rows="lesson.drawnRows"
    :columns="lesson.columns"
    :cut-after="state === 'cut' ? lesson.cutAfter : undefined"
  />
  <div class="card" aria-live="polite">
    <span v-for="message in messages" :key="message">{{ message }}</span>
  </div>
  <button v-if="state === 'whole'" key="cut" type="button" class="primary" @click="state = 'cut'">
    Couper
  </button>
  <button
    v-else-if="state === 'cut' && !square"
    key="turn"
    type="button"
    class="primary"
    @click="state = 'turned'"
  >
    Tourner
  </button>
  <button v-else key="next" type="button" class="primary" @click="$emit('next')">Continuer</button>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { written, type Calculation } from '../../domain/calculation/Calculation'
import Rectangle from './Rectangle.vue'
import { rectangleLesson } from './rectangleLesson'
import SwapHint from './SwapHint.vue'

type State = 'whole' | 'cut' | 'turned'

const props = defineProps<{ calculation: Calculation }>()
defineEmits<{ next: [] }>()

const lesson = rectangleLesson(props.calculation)
const TITLES: Record<State, string> = {
  whole: 'Coupe le rectangle',
  cut: lesson.afterCutTitle,
  turned: 'Le rectangle tourné',
}
/** Un carré tourné reste le même : on ne le propose pas. */
const square = lesson.rows === lesson.columns
const state = ref<State>('whole')

const messages = computed(() => {
  const { rows, columns, product, beforeCut, afterCut } = lesson
  if (state.value === 'whole') return [beforeCut]
  if (state.value === 'cut') return afterCut
  return [
    `${columns} rangées de ${rows} : ${columns} × ${rows} = ${product}, comme ${rows} × ${columns}.`,
  ]
})
</script>

<style scoped>
.title {
  font-size: 1.6rem;
  text-align: center;
}

/* Très petits écrans : on resserre pour garder le bouton visible sans défiler. */
@media (max-height: 600px) {
  .title {
    font-size: 1.3rem;
  }

  .card {
    padding: 0.5rem;
    font-size: 0.95rem;
  }
}
</style>
