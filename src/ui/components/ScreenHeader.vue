<template>
  <header class="header">
    <UpLink :to="to" class="back" :aria-label="label">
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M15 5l-7 7 7 7" />
      </svg>
    </UpLink>
    <slot />
  </header>
</template>

<script setup lang="ts">
import UpLink from './UpLink.vue'

/** `to` : le niveau où mène le bouton de retour, que `label` nomme. */
defineProps<{ to: string; label: string }>()
</script>

<style scoped>
.header {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

/* Le lien est rendu par `UpLink` : le sélecteur doit traverser le composant. */
.header :deep(.back) {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  background: var(--white);
}

.header :deep(path) {
  fill: none;
  stroke: var(--night);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
