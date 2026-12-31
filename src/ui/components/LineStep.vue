<template>
  <div>
    <h1 class="title">La ligne à sauts</h1>
    <p class="lead">{{ prompt }}</p>
  </div>
  <p class="equation">{{ written(calculation) }}</p>
  <JumpLine :parts="parts" :jumps="found" />
  <div v-if="!done" class="choices" role="group" aria-label="Les sauts possibles">
    <button
      v-for="choice in found === 0 ? choices.jump : choices.back"
      :key="choice"
      type="button"
      class="choice"
      @click="choose(choice)"
    >
      {{ signed(choice) }}
    </button>
  </div>
  <p class="feedback" aria-live="polite">{{ feedback }}</p>
  <template v-if="done">
    <div class="card">
      <span>{{ rewritten(parts) }}</span>
      <span class="result">{{ written(calculation) }} = {{ parts.result }}</span>
    </div>
    <button type="button" class="primary" @click="$emit('next')">Continuer</button>
  </template>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { written, type Calculation } from '../../domain/calculation/Calculation'
import { overshoot } from '../../domain/calculation/overshoot'
import { jumpChoices } from '../../domain/exercise/jumpChoices'
import JumpLine from './JumpLine.vue'
import { rewritten } from './rewritten'
import { signed } from './signed'

const props = defineProps<{ calculation: Calculation }>()
defineEmits<{ next: [] }>()

const parts = overshoot(props.calculation)
const choices = jumpChoices(parts)
/** Les sauts déjà trouvés : le grand, puis le retour. */
const found = ref<0 | 1 | 2>(0)
/** Le dernier mauvais choix pour le saut à trouver. */
const missed = ref<number>()
const done = computed(() => found.value === 2)

function choose(choice: number) {
  const right = choice === (found.value === 0 ? parts.jump : -parts.back)
  missed.value = right ? undefined : choice
  if (right) found.value = found.value === 0 ? 1 : 2
}

const prompt = computed(() => {
  if (found.value === 0) return 'Quel grand saut, pour aller un peu trop loin ?'
  if (found.value === 1) return `Tu as ajouté ${parts.jump} au lieu de ${parts.added}.`
  return 'Tu y es !'
})

const feedback = computed(() => {
  const choice = missed.value
  if (choice === undefined) return found.value === 1 ? 'Comment revenir ?' : ''
  if (found.value === 0) {
    return choice < parts.added
      ? `${signed(choice)}, c’est moins que ${signed(parts.added)} : on veut aller un peu trop loin.`
      : `${signed(choice)}, c’est beaucoup trop : prends la dizaine juste après ${parts.added}.`
  }
  return choice > 0
    ? `${signed(choice)} t’emmène encore plus loin : il faut revenir en arrière.`
    : `Pas ${signed(choice)}. De ${parts.added} à ${parts.jump}, combien y a-t-il\u00a0? C’est ce que tu as ajouté en trop.`
})
</script>

<style scoped>
.title {
  font-size: 1.6rem;
  text-align: center;
}

.lead {
  text-align: center;
}

.choices {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.6rem;
}

.choice {
  min-height: 4rem;
  border: 3px solid var(--cobalt);
  border-radius: 1.125rem;
  background: var(--white);
  color: var(--night);
  font-size: 1.4rem;
  font-weight: 700;
}

.feedback {
  min-height: 1.6em;
  text-align: center;
}

.result {
  font-size: 1.75rem;
  font-weight: 700;
}

/* Très petits écrans : on resserre pour garder le bouton visible sans défiler. */
@media (max-height: 600px) {
  .title {
    font-size: 1.3rem;
  }

  .choice {
    min-height: 3.25rem;
  }

  .card {
    padding: 0.5rem;
  }

  .result {
    font-size: 1.4rem;
  }
}
</style>
