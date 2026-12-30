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
        <td v-for="(digit, place) in digits" :key="place">
          <button
            v-if="place === free"
            type="button"
            class="free"
            aria-label="Place libre des unités : mettre un zéro"
            @click="$emit('fill')"
          />
          <span
            v-else-if="digit"
            class="digit"
            :class="{ 'digit--slid': slid && place !== UNITS }"
            >{{ digit }}</span
          >
        </td>
      </tr>
    </tbody>
  </table>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const PLACE_NAMES = ['Milliers', 'Centaines', 'Dizaines', 'Unités']
const UNITS = PLACE_NAMES.length - 1

const props = defineProps<{
  number: number
  /** Les chiffres ont glissé d'un rang vers la gauche : les unités sont libres. */
  slid?: boolean
  /** La place libre a reçu son zéro. */
  zero?: boolean
}>()
defineEmits<{ fill: [] }>()

/** Un chiffre par colonne, des milliers aux unités ; rien à gauche du nombre. */
const digits = computed(() => {
  const shown = `${props.number}${props.slid ? (props.zero ? '0' : ' ') : ''}`
  return shown
    .padStart(PLACE_NAMES.length)
    .split('')
    .map((digit) => digit.trim())
})
const free = computed(() => (props.slid && !props.zero ? UNITS : -1))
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

/* Chaque chiffre du nombre arrive de la colonne à sa droite ; le zéro, lui, est posé sur place. */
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
