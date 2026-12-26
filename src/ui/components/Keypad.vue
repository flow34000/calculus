<template>
  <div class="keypad">
    <button
      v-for="digit in 9"
      :key="digit"
      type="button"
      class="key"
      @click="$emit('digit', digit)"
    >
      {{ digit }}
    </button>
    <button type="button" class="key key--erase" @click="$emit('erase')">Effacer</button>
    <button type="button" class="key" @click="$emit('digit', 0)">0</button>
    <button type="button" class="key key--submit" @click="$emit('submit')">Valider</button>
  </div>
</template>

<script setup lang="ts">
defineEmits<{ digit: [value: number]; erase: []; submit: [] }>()
</script>

<style scoped>
.keypad {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.6rem;
  margin-top: auto;
}

.key {
  height: min(4.25rem, 8.5dvh);
  min-height: 3rem;
  border: 0;
  border-radius: 1.125rem;
  background: var(--white);
  color: var(--night);
  font-size: 1.9rem;
  font-weight: 700;
}

.key--erase {
  border: 2px solid var(--edge);
  background: transparent;
  font-size: 1.05rem;
  font-weight: 400;
}

.key--submit {
  background: var(--cobalt);
  color: var(--white);
  font-size: 1.2rem;
}
</style>
