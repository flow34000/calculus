<template>
  <!-- La boîte de dix : deux rangées de cinq places dans le corps de la fusée. -->
  <div class="rocket">
    <svg class="fins" viewBox="0 0 30 124" aria-hidden="true">
      <path d="M30 8L4 0v40l26 10zM30 116L4 124V84l26-10z" fill="var(--cobalt)" />
      <path
        v-if="full"
        d="M30 46L2 62l28 16z"
        fill="var(--comet)"
        stroke="var(--flame)"
        stroke-width="2"
        stroke-linejoin="round"
      />
    </svg>
    <div class="hold" :role="interactive ? 'group' : 'img'" :aria-label="label">
      <component
        :is="interactive ? 'button' : 'span'"
        v-for="(cell, index) in cells"
        :key="index"
        class="cell"
        :type="interactive ? 'button' : undefined"
        :aria-label="interactive ? cellLabel(cell) : undefined"
        @click="interactive && cell === takeable && $emit('take', index)"
      >
        <Token v-if="cell" :color="cell" class="token" />
      </component>
    </div>
    <svg class="nose" viewBox="0 0 38 124" aria-hidden="true">
      <path d="M0 4C22 16 36 40 37 62C36 84 22 108 0 120z" fill="var(--cobalt)" />
    </svg>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import Token, { type TokenColor } from './Token.vue'

const props = withDefaults(
  defineProps<{
    blue: number
    orange?: number
    /** Jetons qu'on a sortis, encore dessinés à leur place. */
    removed?: number
    interactive?: boolean
    /** La couleur des jetons qu'on peut sortir. */
    takeable?: TokenColor
  }>(),
  { orange: 0, removed: 0, takeable: 'orange' },
)
defineEmits<{ take: [index: number] }>()

const cells = computed<(TokenColor | null)[]>(() =>
  Array.from({ length: 10 }, (_, index) => {
    if (index < props.blue) return 'blue'
    if (index < props.blue + props.orange) return 'orange'
    return index < props.blue + props.orange + props.removed ? 'removed' : null
  }),
)

const full = computed(() => props.blue + props.orange === 10)

const label = computed(() => {
  const added = props.orange > 0 ? ` et ${props.orange} jetons orange` : ''
  const gone = props.removed > 0 ? ` et ${props.removed} jetons retirés` : ''
  return `Fusée de 10 places : ${props.blue} jetons bleus${added}${gone}`
})

function cellLabel(cell: TokenColor | null): string {
  if (cell === null) return 'Place vide'
  if (cell === 'removed') return 'Jeton retiré'
  if (cell === 'blue') {
    return props.takeable === 'blue' ? 'Retirer un jeton de la fusée' : 'Jeton bleu'
  }
  return props.takeable === 'orange' ? 'Jeton orange, toucher pour le sortir' : 'Jeton orange'
}
</script>

<style scoped>
.rocket {
  --cell: min(52px, 12.5vw, 7dvh);
  display: flex;
  align-items: center;
  justify-content: center;
}

.hold {
  display: grid;
  grid-template-columns: repeat(5, var(--cell));
  gap: 4px;
  padding: 8px;
  border: 3px solid var(--night);
  border-radius: 14px;
  background: var(--night);
}

.cell {
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--cell);
  height: var(--cell);
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--white);
}

.token {
  width: 77%;
}

.fins {
  width: 30px;
  height: 124px;
}

.nose {
  width: 38px;
  height: 124px;
}
</style>
