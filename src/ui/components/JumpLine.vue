<template>
  <svg class="line" viewBox="0 0 320 132" role="img" :aria-label="description">
    <path d="M8 100H312" class="axis" />
    <g v-for="arc in arcs" :key="arc.label" class="jump">
      <path :d="arc.path" class="arc" />
      <path d="M0 0L-11 -6V6Z" :transform="arc.head" class="head" />
      <text :x="arc.x" :y="arc.y">{{ arc.label }}</text>
    </g>
    <g v-if="hundred" class="hundred">
      <path :d="`M${hundred} 84v30`" />
      <text :x="hundred" y="126">100</text>
    </g>
    <g v-for="mark in marks" :key="mark.x" class="mark">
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

/**
 * La ligne n'est pas à l'échelle : un retour de 1 ou 2 serait trop court pour se voir. Les nombres
 * y croissent vers la droite : en retirant, tout se place en miroir.
 */
const place = (x: number) => (props.parts.jump > 0 ? x : 320 - x)
const startX = computed(() => place(40))
const landingX = computed(() => place(280))
const resultX = computed(() => place(180))
/** Le repère 100, entre les deux nombres qu'il sépare. */
const beforeResult = computed(() => (startX.value + resultX.value) / 2)
const afterResult = computed(() => (resultX.value + landingX.value) / 2)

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
    arc(startX.value, landingX.value, -50, signed(jump), 18),
    arc(landingX.value, resultX.value, 62, signed(back), 74),
  ].slice(0, props.jumps)
})

const marks = computed(() => {
  const { start, landing, result } = props.parts
  return [
    { x: startX.value, number: start },
    { x: landingX.value, number: landing },
    { x: resultX.value, number: result },
  ].slice(0, props.jumps + 1)
})

/**
 * Le grand saut franchit 100 à l'aller, et le retour peut le repasser. Partir de 100 ou y arriver
 * n'est pas le franchir, même si un palier compte 100 avec les nombres au-dessus (ADR 0006).
 */
const crosses = computed(() => {
  const { start, landing, result } = props.parts
  const going = (start - 100) * (landing - 100) < 0
  return { going, returning: going && (result - 100) * (landing - 100) < 0 }
})

/** Où marquer 100, une fois le grand saut tracé, s'il n'est pas déjà l'un des nombres écrits. */
const hundred = computed(() => {
  const written = marks.value.some((mark) => mark.number === 100)
  if (props.jumps === 0 || !crosses.value.going || written) return undefined
  return crosses.value.returning ? afterResult.value : beforeResult.value
})

const description = computed(() => {
  const { start, jump, back, landing, result } = props.parts
  const { going, returning } = crosses.value
  const move = (by: number) => `on ${by > 0 ? 'ajoute' : 'retire'} ${Math.abs(by)}`
  const jumped = `, ${move(jump)} et on arrive à ${landing}${going ? ' en passant 100' : ''}`
  const cameBack = `, puis ${move(back)}${returning ? ' en repassant 100' : ''} : ${result}`
  return [
    `Ligne : on part de ${start}`,
    props.jumps > 0 ? jumped : '',
    props.jumps > 1 ? cameBack : '',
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

.hundred path {
  stroke: var(--edge);
  stroke-width: 3;
  stroke-dasharray: 5 4;
}

.hundred text {
  fill: var(--edge);
  font-weight: 400;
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
