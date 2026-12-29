<template>
  <main class="screen screen--night">
    <ScreenHeader to="/" label="Revenir à l’accueil">
      <h1 class="title">{{ world.title }}</h1>
    </ScreenHeader>
    <nav class="tiles" aria-label="Parcours">
      <Tile
        v-for="course in courses"
        :key="course.mapPath"
        :to="course.mapPath"
        :name="course.title"
        :lit="course.lit"
        :total="course.total"
      />
    </nav>
  </main>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { countLit } from '../../domain/mastery/countLit'
import ScreenHeader from '../components/ScreenHeader.vue'
import Tile from '../components/Tile.vue'
import type { WorldPlace } from '../places'
import { useServices } from '../services'

const props = defineProps<{ world: WorldPlace }>()
const { records } = useServices().repository.load()

const courses = computed(() =>
  props.world.places.map(({ course, mapPath }) => ({
    mapPath,
    title: course.title,
    lit: countLit(course.calculations, records),
    total: course.calculations.length,
  })),
)
</script>

<style scoped>
.title {
  font-size: 1.4rem;
}

.tiles {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
</style>
