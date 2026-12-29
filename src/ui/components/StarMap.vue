<template>
  <svg class="map" viewBox="0 0 362 470" role="img" :aria-label="summary">
    <path :d="fullRoute" class="route" />
    <path :d="routeTo(frontier === -1 ? stars.length - 1 : frontier)" class="travelled" />
    <circle cx="46" cy="492" r="46" fill="#4e8fe8" />
    <path d="M24 458c12-6 26-4 30 4s-6 12-16 11-20-9-14-15z" fill="#8fd6a8" />
    <circle cx="181" cy="56" r="40" fill="#e9ecf8" />
    <g fill="#c3cae6">
      <circle cx="168" cy="44" r="9" />
      <circle cx="195" cy="66" r="12" />
      <circle cx="190" cy="34" r="5" />
    </g>
    <text x="232" y="62" fill="var(--white)" font-size="18" font-weight="700">La Lune</text>
    <StarIcon
      v-for="(state, index) in stars"
      :key="index"
      :state="state"
      :data-star="state"
      :x="point(index).x - 14"
      :y="point(index).y - 14"
      width="28"
      height="28"
    />
    <g
      v-if="frontier !== -1"
      :transform="`translate(${point(frontier).x} ${point(frontier).y}) scale(${point(frontier).heading} 1)`"
    >
      <path
        d="M-28 -8L-4 -5M-34 0H-6M-28 8L-4 5"
        stroke="var(--white)"
        stroke-width="3"
        stroke-linecap="round"
      />
      <circle r="13" fill="var(--white)" />
      <circle r="6" fill="var(--comet)" />
    </g>
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { StarState } from '../../domain/mastery/CalculationRecord'
import StarIcon from './StarIcon.vue'

/** `toEarth` : le trajet du retour, de la Lune vers la Terre. */
const props = defineProps<{ stars: readonly StarState[]; toEarth?: boolean }>()

/** La largeur et la hauteur que les étoiles occupent. */
const SPAN = 270

/**
 * Une grille à peu près carrée, pour que 36, 20 ou 16 étoiles remplissent la carte et que le trajet
 * finisse du même côté. À 1 ou 2 étoiles, elle n'a qu'une ligne, à mi-hauteur.
 */
const grid = computed(() => {
  const perRow = Math.ceil(Math.sqrt(props.stars.length))
  const rows = Math.ceil(props.stars.length / perRow)
  const gap = (count: number) => (count > 1 ? SPAN / (count - 1) : 0)
  return { perRow, rows, column: gap(perRow), row: gap(rows) }
})

/** La route serpente entre la Terre (en bas) et la Lune (en haut), une étoile par calcul. */
function point(index: number) {
  const { perRow, rows, column: columnGap, row: rowGap } = grid.value
  const row = Math.floor(index / perRow)
  const offset = columnGap * (index % perRow)
  const heading = row % 2 === 0 ? 1 : -1
  const fromEdge = heading === 1 ? 46 + offset : 46 + SPAN - offset
  const fromStart = props.toEarth ? 150 + rowGap * row : 420 - rowGap * row
  return {
    row,
    heading,
    x: perRow === 1 ? 46 + SPAN / 2 : fromEdge,
    y: rows === 1 ? 150 + SPAN / 2 : fromStart,
  }
}

/** Du point de départ à la première étoile. */
function departure(): string {
  if (grid.value.rows > 1) return props.toEarth ? 'M141 56C90 56 46 90 46 150' : 'M46 446V420'
  const { x, y } = point(0)
  return props.toEarth ? `M181 96C181 150 ${x} 150 ${x} ${y}` : `M46 446C46 ${y} 46 ${y} ${x} ${y}`
}

/** De la dernière étoile au point d'arrivée. */
function arrival(): string {
  // La dernière ligne ne finit pas toujours à gauche, au-dessus de la Terre.
  if (grid.value.rows > 1) return props.toEarth ? 'Q46 420 46 446' : 'C46 90 90 56 141 56'
  const { x } = point(props.stars.length - 1)
  return props.toEarth ? `C${x} 400 46 365 46 446` : `C${x} 150 181 150 181 96`
}

function routeTo(last: number): string {
  let path = departure()
  for (let index = 1; index <= last; index++) {
    const from = point(index - 1)
    const to = point(index)
    const bend = from.x + 36 * from.heading
    path += from.row === to.row ? `H${to.x}` : `C${bend} ${from.y} ${bend} ${to.y} ${to.x} ${to.y}`
  }
  return path
}

/** Toutes les étoiles, puis l'arrivée. */
const fullRoute = computed(() => `${routeTo(props.stars.length - 1)}${arrival()}`)

/** La comète attend sur la première étoile à découvrir. */
const frontier = computed(() => props.stars.indexOf('new'))

const summary = computed(() => {
  const count = (state: StarState) => props.stars.filter((s) => s === state).length
  const known = count('known')
  const warm = count('warm')
  const lit = `${known} ${known === 1 ? 'étoile allumée' : 'étoiles allumées'}`
  const heating = `${warm} ${warm === 1 ? 'qui chauffe' : 'qui chauffent'}`
  return `Carte : ${lit}, ${heating}, ${count('new')} à découvrir`
})
</script>

<style scoped>
.map {
  width: 100%;
  min-height: 0;
  flex: 1;
}

.route,
.travelled {
  fill: none;
  stroke-linecap: round;
}

.route {
  stroke: var(--trail);
  stroke-width: 3;
  stroke-dasharray: 3 9;
}

.travelled {
  stroke: var(--comet);
  stroke-width: 4;
}
</style>
