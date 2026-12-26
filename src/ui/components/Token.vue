<template>
  <!-- Les deux couleurs se distinguent aussi par la forme : plein, ou avec un anneau. -->
  <svg viewBox="0 0 40 40" aria-hidden="true">
    <circle cx="20" cy="20" r="19" :fill="color === 'blue' ? 'var(--cobalt)' : 'var(--flame)'" />
    <circle
      v-if="color === 'orange'"
      cx="20"
      cy="20"
      r="8"
      fill="none"
      stroke="var(--white)"
      stroke-width="4"
    />
  </svg>
</template>

<script setup lang="ts">
export type TokenColor = 'blue' | 'orange'

defineProps<{ color: TokenColor }>()
</script>
