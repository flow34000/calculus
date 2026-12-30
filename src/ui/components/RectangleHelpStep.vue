<template>
  <h1 class="title">Regarde le rectangle</h1>
  <p class="equation">{{ question }}</p>
  <SwapHint
    :calculation="calculation"
    :first="lesson.rows"
    :reason="`on fait ${lesson.rows} rangées`"
  />
  <Rectangle
    :rows="lesson.drawnRows"
    :columns="lesson.columns"
    :cut-after="lesson.cutAfter"
    compact
  />
  <div class="card">
    <p v-for="line in lesson.help" :key="line">{{ line }}</p>
    <p class="result">{{ written(calculation) }} = {{ lesson.writtenResult }}</p>
    <p v-if="format === 'missing'">Dans {{ question }}, le nombre caché est {{ gap.hidden }}.</p>
  </div>
  <button type="button" class="primary" @click="$emit('retry')">Je le refais</button>
</template>

<script setup lang="ts">
import type { Format } from '../../application/Mission'
import { gapOf, written, type Calculation } from '../../domain/calculation/Calculation'
import { gapQuestion } from './gapQuestion'
import Rectangle from './Rectangle.vue'
import { rectangleLesson } from './rectangleLesson'
import SwapHint from './SwapHint.vue'

const props = defineProps<{ calculation: Calculation; format: Format }>()
defineEmits<{ retry: [] }>()

const lesson = rectangleLesson(props.calculation)
const gap = gapOf(props.calculation)
/** Le calcul comme il a été posé. */
const question = props.format === 'missing' ? gapQuestion(gap) : written(props.calculation)
</script>

<style scoped>
.title {
  font-size: 1.6rem;
  text-align: center;
}

.result {
  font-size: 2rem;
  font-weight: 700;
}

/* Petits écrans : on resserre pour garder le bouton visible sans défiler. */
@media (max-height: 720px) {
  .title {
    font-size: 1.3rem;
  }

  .card {
    gap: 0;
    padding: 0.5rem;
    font-size: 0.95rem;
  }

  .result {
    font-size: 1.4rem;
  }
}

/* Très petits écrans : l'aide la plus longue, à trou et posée dans l'autre sens, y tient aussi. */
@media (max-height: 600px) {
  .equation {
    font-size: 1.6rem;
  }

  .result {
    font-size: 1.35rem;
  }

  .hint,
  .card {
    font-size: 0.9rem;
  }

  .card {
    padding: 0.25rem 0.5rem;
  }
}
</style>
