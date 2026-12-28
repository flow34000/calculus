<template>
  <div>
    <h1 class="title">Trouve ce qui manque</h1>
    <p>Ajoute des jetons jusqu’à {{ parts.total }}.</p>
  </div>
  <p class="equation">{{ written(calculation) }}</p>
  <Rocket :blue="parts.known" :orange="inRocket" />
  <section class="outside" aria-label="Jetons dehors">
    <span>Dehors</span>
    <div class="tokens" role="img" :aria-label="outsideLabel">
      <Token v-for="index in outside" :key="index" color="orange" class="token" />
    </div>
  </section>
  <button v-if="!done" type="button" class="add" @click="added++">
    <Token color="orange" class="icon" />Ajouter un jeton
  </button>
  <div class="card" aria-live="polite">
    <span>{{ message }}</span>
    <span class="result">{{ rewriting }}</span>
  </div>
  <button v-if="done" type="button" class="primary" @click="$emit('next')">Continuer</button>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { written, type Calculation } from '../../domain/calculation/Calculation'
import { missingPart } from '../../domain/calculation/missingPart'
import Rocket from './Rocket.vue'
import Token from './Token.vue'

const props = defineProps<{ calculation: Calculation }>()
defineEmits<{ next: [] }>()

const parts = missingPart(props.calculation)
const added = ref(0)
const inRocket = computed(() => Math.min(parts.toTen, added.value))
const outside = computed(() => added.value - inRocket.value)
const done = computed(() => added.value === parts.missing)

const tokens = (count: number) => `${count} ${count > 1 ? 'jetons' : 'jeton'}`
const outsideLabel = computed(() => `${tokens(outside.value)} dehors`)

const message = computed(() => {
  if (done.value) return `Il manquait ${parts.toTen} + ${parts.rest}, donc ${parts.missing}.`
  if (added.value >= parts.toTen) {
    return `Tu es à 10. Encore ${tokens(parts.missing - added.value)}.`
  }
  const free = parts.toTen - added.value
  return free > 1 ? `Il reste ${free} places jusqu’à 10.` : 'Encore 1 place jusqu’à 10 !'
})

/** Le calcul se construit sous ses yeux : 9 + ? = 12, puis 9 + 1 = 10, puis 9 + 1 + 1 = 11. */
const rewriting = computed(() => {
  const { known, toTen, total, missing } = parts
  if (done.value) return `${written(props.calculation)} = ${missing}`
  if (added.value === 0) return `${known} + ? = ${total}`
  if (added.value <= toTen) return `${known} + ${added.value} = ${known + added.value}`
  return `${known} + ${toTen} + ${outside.value} = ${known + added.value}`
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
  min-height: 2.75rem;
}

.token {
  width: 2.75rem;
  height: 2.75rem;
}

.add {
  display: flex;
  gap: 0.6rem;
  align-items: center;
  align-self: center;
  min-height: 3.5rem;
  padding: 0 1.25rem;
  border: 3px solid var(--cobalt);
  border-radius: 1.75rem;
  background: var(--white);
  color: var(--night);
  font-weight: 700;
}

.icon {
  width: 2rem;
  height: 2rem;
}

.result {
  font-size: 1.75rem;
  font-weight: 700;
}
</style>
