<template>
  <p v-if="calculation.left !== first" class="hint">
    {{ written(calculation) }}, c’est pareil que {{ written(swapped(calculation)) }} : {{ reason }}.
  </p>
</template>

<script setup lang="ts">
import { swapped, written, type Calculation } from '../../domain/calculation/Calculation'

/** Dit qu'on commence par `first` quand le calcul est posé dans l'autre sens, et pourquoi. */
defineProps<{ calculation: Calculation; first: number; reason: string }>()
</script>

<style scoped>
.hint {
  text-align: center;
}
</style>
