<template>
  <main class="screen screen--night home">
    <h1 class="title">Où partons-nous ?</h1>
    <p v-if="notice" class="notice" role="status">{{ notice }}</p>
    <p v-if="unreadable" class="alert" role="alert">
      La sauvegarde n’a pas pu être relue. Elle est conservée de côté.
    </p>
    <nav class="tiles" aria-label="Mondes">
      <Tile
        v-for="world in worlds"
        :key="world.id"
        :to="world.path"
        :name="world.title"
        :lit="world.lit"
        :total="world.total"
      >
        <svg class="planet" viewBox="-48 -48 96 96" aria-hidden="true">
          <Planet :world="world.id" />
        </svg>
      </Tile>
    </nav>
    <a
      v-if="last"
      :href="$router.resolve(last.mapPath).href"
      class="primary resume"
      @click.prevent="resume"
    >
      Reprendre&nbsp;: {{ last.course.title }}
    </a>
    <RouterLink to="/adulte" class="adult">Espace adulte</RouterLink>
  </main>
</template>

<script setup lang="ts">
import { RouterLink, useRouter } from 'vue-router'
import { countLit } from '../../domain/mastery/countLit'
import Planet from '../components/Planet.vue'
import Tile from '../components/Tile.vue'
import { takeNotice } from '../notice'
import { PLACES, WORLD_PLACES } from '../places'
import { useServices } from '../services'

const { repository } = useServices()
const router = useRouter()
const { records, lastCourse } = repository.load()
const unreadable = repository.hasUnreadableData()
const notice = takeNotice()

const worlds = WORLD_PLACES.map((world) => {
  const calculations = world.places.flatMap((place) => place.course.calculations)
  return { ...world, lit: countLit(calculations, records), total: calculations.length }
})
const last = PLACES.find((place) => place.course.id === lastCourse)

/** Par le monde : le retour d'Android remonte ensuite de la carte au monde, puis à l'accueil. */
async function resume() {
  if (!last) return
  await router.push(last.worldPath)
  await router.push(last.mapPath)
}
</script>

<style scoped>
.title {
  font-size: 1.6rem;
  text-align: center;
}

.tiles {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.planet {
  flex: none;
  width: 3.5rem;
  height: 3.5rem;
}

.resume {
  padding-block: 0.75rem;
  line-height: 1.25;
  text-align: center;
  text-wrap: balance;
}

.adult {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  align-self: center;
  min-height: 2.75rem;
  padding: 0 1rem;
  color: var(--soft);
  font-size: 0.9rem;
}

/* Sans « Reprendre », l'Espace adulte reste en bas. */
.tiles + .adult {
  margin-top: auto;
}

.notice {
  padding: 0.5rem;
  border: 2px solid var(--soft);
  border-radius: 0.75rem;
  text-align: center;
}

.alert {
  padding: 0.75rem;
  border: 2px solid var(--comet);
  border-radius: 0.75rem;
}
</style>
