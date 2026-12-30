<template>
  <table class="places">
    <caption class="visually-hidden">
      Le glisse-nombres
    </caption>
    <thead>
      <tr>
        <th v-for="name in PLACE_NAMES" :key="name" scope="col">{{ name }}</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td v-for="(cell, place) in cells" :key="place">
          <button
            v-if="cell.kind === 'free'"
            type="button"
            class="free"
            :aria-label="`Place libre des ${PLACE_NAMES[place]!.toLowerCase()} : mettre un zéro`"
            @click="$emit('fill', place)"
          />
          <!-- La clé relance l'animation à chaque rang. -->
          <span
            v-else
            :key="cell.kind === 'digit' ? slid : 'zero'"
            class="digit"
            :class="{ 'digit--slid': cell.kind === 'digit' && slid > 0 }"
            >{{ cell.text }}</span
          >
        </td>
      </tr>
    </tbody>
  </table>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { PLACE_NAMES } from './placeNames'

/** Une colonne : un chiffre du nombre, une place libre à toucher, ou un texte sans animation. */
type Cell = { kind: 'digit' | 'zero' | 'empty'; text: string } | { kind: 'free' }

const props = defineProps<{
  number: number
  /** De combien de rangs les chiffres ont glissé vers la gauche. */
  slid: number
  /** Les colonnes libérées qui ont reçu leur zéro, des milliers (0) aux unités (3). */
  zeros: readonly number[]
  /** Les places libres attendent leur zéro. */
  fillable?: boolean
}>()
defineEmits<{ fill: [place: number] }>()

/** Des milliers aux unités : rien à gauche du nombre, les places libérées à sa droite. */
const cells = computed<Cell[]>(() => {
  const number = String(props.number)
  const end = PLACE_NAMES.length - props.slid
  const start = end - number.length
  return PLACE_NAMES.map((_, place) => {
    if (place >= start && place < end) return { kind: 'digit', text: number[place - start]! }
    if (place < end) return { kind: 'empty', text: '' }
    if (props.zeros.includes(place)) return { kind: 'zero', text: '0' }
    return props.fillable ? { kind: 'free' } : { kind: 'empty', text: '' }
  })
})
</script>

<style scoped>
.places {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
  background: var(--white);
  text-align: center;
}

th,
td {
  border: 2px solid var(--edge);
}

th {
  padding: 0.25rem 0;
  font-size: 0.8rem;
}

td {
  height: 4.5rem;
  font-size: 2.75rem;
  font-weight: 700;
}

.digit {
  display: inline-block;
}

.digit--slid {
  animation: slide 0.6s ease-out;
}

/* Chaque chiffre du nombre arrive de la colonne à sa droite ; un zéro est posé sur place. */
@keyframes slide {
  from {
    transform: translateX(150%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .digit--slid {
    animation: none;
  }
}

.free {
  width: 3rem;
  height: 3.5rem;
  border: 3px dashed var(--cobalt);
  border-radius: 0.75rem;
  background: transparent;
}

@media (max-height: 600px) {
  td {
    height: 4rem;
    font-size: 2.25rem;
  }
}
</style>
