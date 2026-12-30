<template>
  <h1 class="title">{{ title }}</h1>
  <p class="equation">{{ written(calculation) }}</p>
  <SwapHint
    :calculation="calculation"
    :first="number"
    :reason="`on fait glisser les chiffres de ${writtenNumber(number)}`"
  />
  <PlaceTable
    :number="number"
    :slid="slid"
    :zeros="zeros"
    :fillable="slid === ranks"
    @fill="zeros.push($event)"
  />
  <div class="card" aria-live="polite">
    <span>{{ message }}</span>
    <span class="result">{{ rewriting }}</span>
  </div>
  <button v-if="slid < ranks" key="slide" type="button" class="primary" @click="slid++">
    Glisser d’un rang
  </button>
  <button v-else-if="done" key="next" type="button" class="primary" @click="$emit('next')">
    Continuer
  </button>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { written, writtenNumber, type Calculation } from '../../domain/calculation/Calculation'
import { slideDigits } from '../../domain/calculation/slideDigits'
import { PLACE_NAMES } from './placeNames'
import PlaceTable from './PlaceTable.vue'
import SwapHint from './SwapHint.vue'

const props = defineProps<{ calculation: Calculation }>()
defineEmits<{ next: [] }>()

const { number, by, ranks, product } = slideDigits(props.calculation)
/** Les rangs déjà glissés, puis les colonnes qui ont reçu leur zéro. */
const slid = ref(0)
const zeros = ref<number[]>([])
/** Les colonnes libérées qui attendent encore leur zéro. */
const empty = computed(() =>
  PLACE_NAMES.map((name, place) => ({ name: name.toLowerCase(), place })).filter(
    ({ place }) => place >= PLACE_NAMES.length - ranks && !zeros.value.includes(place),
  ),
)
const done = computed(() => empty.value.length === 0)

const title = computed(() => {
  if (slid.value === 0) return 'Fais glisser les chiffres'
  if (slid.value < ranks) return 'Encore un rang'
  if (done.value) return 'Les chiffres ont glissé'
  return empty.value.length > 1 ? 'Deux places sont libres' : 'Une place est libre'
})

const message = computed(() => {
  if (slid.value === 0) {
    return by === 100
      ? '100 fois plus : 10 fois plus, puis encore 10 fois plus.'
      : '10 fois plus : chaque chiffre glisse d’un rang.'
  }
  if (slid.value < ranks) return 'C’est 10 fois plus. Encore un rang pour 100 fois plus.'
  if (done.value) return `Chaque chiffre vaut ${by} fois plus.`
  const names = empty.value.map(({ name }) => `des ${name}`)
  return names.length > 1
    ? `Touche les places ${names.join(' et ')} : elles sont vides.`
    : `Touche la place ${names[0]} : elle est vide.`
})

const rewriting = computed(
  () => `${written(props.calculation)} = ${done.value ? writtenNumber(product) : '?'}`,
)
</script>

<style scoped>
.title {
  font-size: 1.6rem;
  text-align: center;
}

.result {
  font-size: 1.75rem;
  font-weight: 700;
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

  .result {
    font-size: 1.4rem;
  }
}
</style>
