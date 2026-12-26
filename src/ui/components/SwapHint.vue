<template>
  <p v-if="calculation.left < calculation.right" class="hint">
    {{ calculation.left }} + {{ calculation.right }}, c’est pareil que {{ calculation.right }} +
    {{ calculation.left }} : on part du plus grand.
  </p>
</template>

<script setup lang="ts">
import type { Calculation } from '../../domain/calculation/Calculation'

defineProps<{ calculation: Calculation }>()
</script>

<style scoped>
.hint {
  text-align: center;
}
</style>
