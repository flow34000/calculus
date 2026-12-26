/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

// Le vérificateur de `vp check` ne lit pas les fichiers .vue : `vue-tsc` s'en charge.
declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent
  export default component
}
