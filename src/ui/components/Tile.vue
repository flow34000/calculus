<template>
  <RouterLink :to="to" class="tile">
    <slot />
    <span class="tile-name">{{ name }}</span>
    <span class="count">
      <StarIcon state="known" class="star" />
      <span aria-hidden="true">{{ lit }} sur {{ total }}</span>
      <span class="visually-hidden">{{ litSummary(lit, total) }}</span>
    </span>
  </RouterLink>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { litSummary } from '../litSummary'
import StarIcon from './StarIcon.vue'

/** Un monde ou un parcours à choisir, avec ses étoiles allumées. */
defineProps<{ to: string; name: string; lit: number; total: number }>()
</script>

<style scoped>
.tile {
  display: flex;
  gap: 0.875rem;
  align-items: center;
  min-height: 5.5rem;
  padding: 0.75rem 1rem;
  border: 2px solid var(--dim);
  border-radius: 1.25rem;
  color: var(--white);
  text-decoration: none;
}

.tile-name {
  flex: 1;
  font-size: 1.2rem;
  font-weight: 700;
  line-height: 1.25;
}

.count {
  display: flex;
  flex: none;
  gap: 0.375rem;
  align-items: center;
  color: var(--soft);
}

.star {
  width: 1.25rem;
  height: 1.25rem;
}
</style>
