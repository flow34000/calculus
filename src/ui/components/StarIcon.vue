<template>
  <svg viewBox="0 0 28 28" aria-hidden="true">
    <path
      v-if="state === 'known'"
      d="M14 1l3.8 8.4 9.2 1-6.9 6.2 1.9 9.1L14 21.1l-8 4.6 1.9-9.1L1 10.4l9.2-1z"
      fill="var(--comet)"
    />
    <template v-else-if="state === 'warm'">
      <circle cx="14" cy="14" r="10" fill="var(--night)" stroke="var(--comet)" stroke-width="3" />
      <circle cx="14" cy="14" r="4" fill="var(--comet)" />
    </template>
    <circle
      v-else
      cx="14"
      cy="14"
      r="7"
      fill="var(--night)"
      stroke="var(--dim)"
      stroke-width="2.5"
    />
  </svg>
</template>

<script setup lang="ts">
import type { StarState } from '../../domain/mastery/CalculationRecord'

defineProps<{ state: StarState }>()
</script>
