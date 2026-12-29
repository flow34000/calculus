<template>
  <p v-if="calculation.left !== first" class="hint">
    {{ written(calculation) }}, c’est pareil que {{ written(swapped) }} : {{ reason }}.
  </p>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { written, type Calculation } from '../../domain/calculation/Calculation'

/** Dit qu'on commence par `first` quand le calcul est posé dans l'autre sens, et pourquoi. */
const props = defineProps<{ calculation: Calculation; first: number; reason: string }>()

const swapped = computed(() => ({
  ...props.calculation,
  left: props.calculation.right,
  right: props.calculation.left,
}))
</script>

<style scoped>
.hint {
  text-align: center;
}
</style>
