<template>
  <svg class="map" viewBox="0 0 362 470" role="img" :aria-label="summary">
    <path :d="fullRoute" class="route" />
    <path :d="routeTo(frontier === -1 ? stars.length - 1 : frontier)" class="travelled" />
    <Planet world="earth" transform="translate(46 492)" />
    <Planet :world="journey.top" transform="translate(181 56)" />
    <text x="232" y="62" fill="var(--white)" font-size="18" font-weight="700">
      {{ journey.label }}
    </text>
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
    <text
      v-for="(label, index) in labels"
      :key="index"
      :y="label.y"
      :text-anchor="label.anchor"
      class="name"
    >
      <tspan v-for="(line, row) in label.lines" :key="line" :x="label.x" :dy="row ? LINE : 0">
        {{ line }}
      </tspan>
    </text>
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
import type { WorldId } from '../../domain/course/catalogue'
import type { StarState } from '../../domain/mastery/CalculationRecord'
import { STATE_NAMES } from '../starStates'
import Planet from './Planet.vue'
import StarIcon from './StarIcon.vue'

/** La Terre est toujours en bas. */
interface Journey {
  /** La planète du haut, et son nom. */
  readonly top: WorldId
  readonly label: string
  /** La route descend vers la Terre au lieu d'en partir. */
  readonly homeward: boolean
}

const MOON = { top: 'moon', label: 'La Lune' } as const
/** Le trajet de la carte de chaque monde. */
const JOURNEYS: Record<WorldId, Journey> = {
  moon: { ...MOON, homeward: false },
  earth: { ...MOON, homeward: true },
  mars: { top: 'mars', label: 'Mars', homeward: false },
}

const props = defineProps<{
  stars: readonly StarState[]
  world: WorldId
  /** Le nom de chaque étoile, quand la carte les nomme. */
  names?: readonly string[] | undefined
}>()
const journey = computed(() => JOURNEYS[props.world])

/** La largeur et la hauteur que les étoiles occupent. */
const SPAN = 270
/** Le milieu de la place qu'elles occupent. */
const MIDDLE = { x: 46 + SPAN / 2, y: 150 + SPAN / 2 }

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

/** La route serpente entre la Terre (en bas) et la planète du haut, dans l'ordre des étoiles. */
function point(index: number) {
  const { perRow, rows, column: columnGap, row: rowGap } = grid.value
  const row = Math.floor(index / perRow)
  const offset = columnGap * (index % perRow)
  const heading = row % 2 === 0 ? 1 : -1
  const fromEdge = heading === 1 ? 46 + offset : 46 + SPAN - offset
  const fromStart = journey.value.homeward ? 150 + rowGap * row : 420 - rowGap * row
  return {
    row,
    heading,
    x: perRow === 1 ? MIDDLE.x : fromEdge,
    y: rows === 1 ? MIDDLE.y : fromStart,
  }
}

/** La hauteur d'une ligne de nom. */
const LINE = 22

/**
 * Les noms des étoiles : sur deux lignes quand ils ont une virgule, sous l'étoile dans le haut de la carte
 * et au-dessus dans le bas, pour éviter la Terre. Ils s'alignent vers l'intérieur de la carte.
 */
const labels = computed(() =>
  (props.names ?? []).map((name, index) => {
    const { x, y } = point(index)
    const lines = name.split(', ')
    const below = y <= MIDDLE.y
    const side = Math.sign(x - MIDDLE.x)
    return {
      lines,
      anchor: side < 0 ? 'start' : side > 0 ? 'end' : 'middle',
      // Au-delà de l'étoile, pour laisser un blanc entre les deux noms d'une même ligne.
      x: x + side * 28,
      y: below ? y + 38 : y - 24 - (lines.length - 1) * LINE,
    }
  }),
)

/** Du point de départ à la première étoile. */
function departure(): string {
  const { homeward } = journey.value
  if (grid.value.rows > 1) return homeward ? 'M141 56C90 56 46 90 46 150' : 'M46 446V420'
  const { x, y } = point(0)
  return homeward ? `M181 96C181 150 ${x} 150 ${x} ${y}` : `M46 446C46 ${y} 46 ${y} ${x} ${y}`
}

/** De la dernière étoile au point d'arrivée. */
function arrival(): string {
  const { homeward } = journey.value
  // La dernière ligne ne finit pas toujours à gauche, au-dessus de la Terre.
  if (grid.value.rows > 1) return homeward ? 'Q46 420 46 446' : 'C46 90 90 56 141 56'
  const { x } = point(props.stars.length - 1)
  return homeward ? `C${x} 400 46 365 46 446` : `C${x} 150 181 150 181 96`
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
  const counts = `Carte : ${lit}, ${heating}, ${count('new')} à découvrir`
  if (!props.names) return counts
  const named = props.names.map((name, index) => `${name} : ${STATE_NAMES[props.stars[index]!]}`)
  return `${counts}. ${named.join(', ')}`
})
</script>

<style scoped>
.map {
  width: 100%;
  min-height: 0;
  flex: 1;
}

/* Le halo garde le nom lisible quand la route passe derrière. */
.name {
  fill: var(--white);
  stroke: var(--night);
  stroke-width: 8;
  paint-order: stroke;
  font-size: 20px;
  font-weight: 700;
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
