<template>
  <!-- Les jetons se distinguent aussi par la forme : plein, avec un anneau, ou barré. -->
  <svg v-if="color === 'removed'" viewBox="0 0 40 40" aria-hidden="true">
    <circle
      cx="20"
      cy="20"
      r="17"
      fill="none"
      stroke="var(--edge)"
      stroke-width="3"
      stroke-dasharray="6 5"
    />
    <path d="M12 12l16 16M28 12L12 28" stroke="var(--edge)" stroke-width="4" />
  </svg>
  <svg v-else viewBox="0 0 40 40" aria-hidden="true">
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
export type TokenColor = 'blue' | 'orange' | 'removed'

defineProps<{ color: TokenColor }>()
</script>
