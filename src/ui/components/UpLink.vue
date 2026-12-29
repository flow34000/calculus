<template>
  <RouterLink v-slot="{ href }" :to="to" custom>
    <a :href="href" v-bind="$attrs" @click.prevent="goUp($router, to)"><slot /></a>
  </RouterLink>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { goUp } from '../navigation'

/** Un lien vers un niveau au-dessus : il se comporte comme le retour d'Android. */
defineOptions({ inheritAttrs: false })
defineProps<{ to: string }>()
</script>
