<template>
  <main class="screen screen--night adult">
    <header class="header">
      <RouterLink to="/" replace class="back" aria-label="Revenir à la carte">
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </RouterLink>
      <h1>Espace adulte</h1>
    </header>

    <template v-if="!pending">
      <p>
        La progression reste sur cet appareil. Un fichier exporté permet de la garder ou de la
        transférer.
      </p>
      <p v-if="refused" class="message" role="alert">
        Ce fichier n’est pas une progression Calculus. Rien n’a été changé.
      </p>
      <button type="button" class="action" @click="exportProgress">Exporter la progression</button>
      <button type="button" class="action" @click="fileInput?.click()">
        Importer une progression
      </button>
      <input
        ref="fileInput"
        type="file"
        accept=".json,application/json"
        class="visually-hidden"
        tabindex="-1"
        aria-hidden="true"
        @change="readFile"
      />
      <button type="button" class="action" @click="ask({ kind: 'reset' })">Réinitialiser</button>
    </template>

    <section v-else class="confirm" aria-labelledby="confirm-title">
      <h2 id="confirm-title" ref="confirmTitle" tabindex="-1">
        {{ pending.kind === 'import' ? 'Remplacer' : 'Effacer' }} la progression ?
      </h2>
      <p>Étoiles allumées</p>
      <p>Sur cet appareil : {{ litStars(repository.load()) }}</p>
      <p v-if="pending.kind === 'import'">
        Dans le fichier{{ datedFrom(pending.backup) }} : {{ litStars(pending.backup.progress) }}
      </p>
      <p v-else>Les étoiles, les tests de départ et la durée repartent de zéro.</p>
      <button type="button" class="action" @click="exportProgress">Exporter d’abord</button>
      <button type="button" class="primary" @click="confirm">
        {{ pending.kind === 'import' ? 'Remplacer' : 'Effacer' }}
      </button>
      <button type="button" class="action" @click="pending = undefined">Annuler</button>
    </section>

    <p v-if="exported" role="status">Export lancé : {{ exported }}</p>
  </main>
</template>

<script setup lang="ts">
import { nextTick, ref, shallowRef, useTemplateRef } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import type { Progress } from '../../application/ports'
import { readBackup, writeBackup, type Backup } from '../../application/progressFormat'
import { calculationId } from '../../domain/calculation/Calculation'
import { COURSES, WORLDS, type WorldId } from '../../domain/course/catalogue'
import { downloadFile } from '../download'
import { leaveNotice } from '../notice'
import { useServices } from '../services'

/** Ce qui attend une confirmation. */
type Pending = { readonly kind: 'reset' } | { readonly kind: 'import'; readonly backup: Backup }

const { repository, clock } = useServices()
const router = useRouter()
const fileInput = useTemplateRef('fileInput')
const confirmTitle = useTemplateRef('confirmTitle')
const pending = shallowRef<Pending>()
const refused = ref(false)
const exported = ref<string>()

function exportProgress() {
  const day = clock.today()
  const name = `calculus-progression-${day}.json`
  downloadFile(name, writeBackup(repository.load(), day), 'application/json')
  exported.value = name
}

async function readFile(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  const backup = readBackup(await file.text())
  // Pour que le même fichier puisse être choisi de nouveau.
  input.value = ''
  refused.value = !backup
  if (backup) await ask({ kind: 'import', backup })
}

async function ask(action: Pending) {
  refused.value = false
  exported.value = undefined
  pending.value = action
  await nextTick()
  confirmTitle.value?.focus()
}

function confirm() {
  const action = pending.value
  if (!action) return
  if (action.kind === 'import') {
    repository.replace(action.backup.progress)
    leaveNotice('Progression importée')
  } else {
    repository.reset()
    leaveNotice('Progression effacée')
  }
  void router.replace('/')
}

/** Les étoiles allumées de chaque monde, tous ses parcours réunis. */
function litStars({ records }: Progress): string {
  const litIn = (world: WorldId) =>
    COURSES.filter((course) => course.world === world)
      .flatMap((course) => course.calculations)
      .filter((c) => records[calculationId(c)]?.lit).length
  return (Object.keys(WORLDS) as WorldId[])
    .map((world) => `${litIn(world)} ${WORLDS[world].place}`)
    .join(', ')
}

function datedFrom({ exportedOn }: Backup): string {
  return exportedOn ? ` du ${exportedOn.split('-').reverse().join('/')}` : ''
}
</script>

<style scoped>
.header {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

h1 {
  font-size: 1.4rem;
}

h2 {
  font-size: 1.2rem;
}

.back {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  background: var(--white);
}

.back path {
  fill: none;
  stroke: var(--night);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.confirm {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 1rem;
}

.action {
  min-height: 3.25rem;
  border: 2px solid var(--dim);
  border-radius: 0.875rem;
  background: transparent;
  color: var(--white);
  font-weight: 700;
}

.message {
  padding: 0.75rem;
  border: 2px solid var(--comet);
  border-radius: 0.75rem;
}

.confirm .primary {
  margin-top: 0;
}
</style>
