<template>
  <g>
    <circle :r="planet.radius" :fill="planet.fill" />
    <path v-if="planet.land" :d="planet.land" :fill="planet.detail" />
    <circle
      v-for="[x, y, r] in planet.craters"
      :key="`${x} ${y}`"
      :cx="x"
      :cy="y"
      :r="r"
      :fill="planet.detail"
    />
  </g>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { WorldId } from '../../domain/course/catalogue'

interface Drawing {
  readonly radius: number
  readonly fill: string
  readonly detail: string
  readonly land?: string
  readonly craters: readonly (readonly [number, number, number])[]
}

/** Centré sur (0, 0), pour la carte comme pour la tuile d'un monde. */
const PLANETS: Record<WorldId, Drawing> = {
  moon: {
    radius: 40,
    fill: '#e9ecf8',
    detail: '#c3cae6',
    craters: [
      [-13, -12, 9],
      [14, 10, 12],
      [9, -22, 5],
    ],
  },
  earth: {
    radius: 46,
    fill: '#4e8fe8',
    detail: '#8fd6a8',
    land: 'M-22-34c12-6 26-4 30 4s-6 12-16 11-20-9-14-15z',
    craters: [],
  },
  mars: {
    radius: 40,
    fill: '#e2714a',
    detail: '#b54a2c',
    craters: [
      [-15, -14, 8],
      [13, -20, 4],
      [10, 11, 11],
      [-16, 17, 4],
    ],
  },
}

const props = defineProps<{ world: WorldId }>()
const planet = computed(() => PLANETS[props.world])
</script>
