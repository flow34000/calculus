<template>
  <div>
    <h1 class="title">Retire les jetons</h1>
    <p>Commence par ceux qui sont dehors.</p>
  </div>
  <p class="equation">{{ written(calculation) }}</p>
  <Rocket
    :blue="inRocket"
    takeable="blue"
    :interactive="outside === 0 && !done"
    @take="removed++"
  />
  <section class="outside" aria-label="Jetons dehors">
    <span>Dehors</span>
    <div class="tokens">
      <button
        v-for="index in parts.toTen"
        :key="index"
        type="button"
        class="slot"
        :class="{ 'slot--empty': index > outside }"
        :disabled="index > outside"
        :aria-label="index > outside ? 'Place libre' : 'Retirer un jeton dehors'"
        @click="removed++"
      >
        <Token v-if="index <= outside" color="blue" />
      </button>
    </div>
  </section>
  <div class="card" aria-live="polite">
    <span>{{ message }}</span>
    <span class="result">{{ rewriting }}</span>
  </div>
  <button v-if="done" type="button" class="primary" @click="$emit('next')">Continuer</button>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { resultOf, written, type Calculation } from '../../domain/calculation/Calculation'
import { downToTen } from '../../domain/calculation/downToTen'
import Rocket from './Rocket.vue'
import Token from './Token.vue'

const props = defineProps<{ calculation: Calculation }>()
defineEmits<{ next: [] }>()

const parts = downToTen(props.calculation)
const removed = ref(0)
const outside = computed(() => Math.max(0, parts.toTen - removed.value))
const inRocket = computed(() => Math.min(10, parts.start - removed.value))
const done = computed(() => removed.value === parts.taken)

const message = computed(() => {
  if (done.value) return `Tu as retiré ${parts.taken}. Il reste ${resultOf(props.calculation)}.`
  const left = parts.taken - removed.value
  const remaining = `Encore ${left} ${left > 1 ? 'jetons' : 'jeton'} à retirer.`
  return removed.value === parts.toTen ? `Tu es à 10. ${remaining}` : remaining
})

/** Le calcul se transforme sous ses yeux : 13 − 5, puis 12 − 4, …, puis 10 − 2. */
const rewriting = computed(() => {
  const asked = written(props.calculation)
  if (removed.value === 0) return `${asked} = ?`
  if (done.value) return `${asked} = 10 − ${parts.rest} = ${resultOf(props.calculation)}`
  return `${asked} = ${parts.start - removed.value} − ${parts.taken - removed.value}`
})
</script>

<style scoped>
.title {
  font-size: 1.6rem;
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

.slot {
  width: 3.25rem;
  height: 3.25rem;
  padding: 2px;
  border: 2px dashed transparent;
  border-radius: 50%;
  background: transparent;
}

.slot--empty {
  border-color: var(--edge);
}

.slot:disabled {
  cursor: default;
}

.result {
  font-size: 1.75rem;
  font-weight: 700;
}
</style>
