<template>
  <svg class="line" viewBox="0 0 320 132" role="img" :aria-label="description">
    <path d="M8 100H312" class="axis" />
    <g v-for="arc in arcs" :key="arc.label" class="jump">
      <path :d="arc.path" class="arc" />
      <path d="M0 0L-11 -6V6Z" :transform="arc.head" class="head" />
      <text :x="arc.x" :y="arc.y">{{ arc.label }}</text>
    </g>
    <g v-for="mark in marks" :key="mark.x">
      <path :d="`M${mark.x} 93v14`" class="axis" />
      <text :x="mark.x" y="126">{{ mark.number }}</text>
    </g>
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Overshoot } from '../../domain/calculation/overshoot'
import { signed } from './signed'

/** `jumps` : les sauts déjà tracés, le grand puis le retour. */
const props = defineProps<{ parts: Overshoot; jumps: 0 | 1 | 2 }>()

/** La ligne n'est pas à l'échelle : un retour de 1 ou 2 serait trop court pour se voir. */
const START = 40
const LANDING = 280
const RESULT = 180

/** Un arc au-dessus de la ligne, sa pointe dans la direction de l'arrivée. */
function arc(from: number, to: number, top: number, label: string, labelY: number) {
  const middle = (from + to) / 2
  const slope = (Math.atan2(100 - top, to - middle) * 180) / Math.PI
  return {
    path: `M${from} 100Q${middle} ${top} ${to} 100`,
    head: `translate(${to} 100) rotate(${slope})`,
    x: middle,
    y: labelY,
    label,
  }
}

const arcs = computed(() => {
  const { jump, back } = props.parts
  return [
    arc(START, LANDING, -50, signed(jump), 18),
    arc(LANDING, RESULT, 62, signed(-back), 74),
  ].slice(0, props.jumps)
})

const marks = computed(() => {
  const { start, landing, result } = props.parts
  return [
    { x: START, number: start },
    { x: LANDING, number: landing },
    { x: RESULT, number: result },
  ].slice(0, props.jumps + 1)
})

const description = computed(() => {
  const { start, jump, back, landing, result } = props.parts
  return [
    `Ligne : on part de ${start}`,
    props.jumps > 0 ? `, on ajoute ${jump} et on arrive à ${landing}` : '',
    props.jumps > 1 ? `, puis on retire ${back} : ${result}` : '',
    '.',
  ].join('')
})
</script>

<style scoped>
.line {
  display: block;
  flex: none;
  width: 100%;
}

.axis,
.arc {
  fill: none;
  stroke: var(--night);
  stroke-width: 3;
  stroke-linecap: round;
}

.jump .arc {
  stroke: var(--cobalt);
}

.jump:nth-of-type(2) .arc {
  stroke: var(--flame);
}

.jump .head {
  fill: var(--cobalt);
}

.jump:nth-of-type(2) .head {
  fill: var(--flame);
}

text {
  fill: var(--night);
  font-size: 20px;
  font-weight: 700;
  text-anchor: middle;
}
</style>
