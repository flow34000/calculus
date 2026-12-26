import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vite-plus'
import type { DummyRuleMap } from 'vite-plus/lint'

/** Interdit à une couche d'importer les couches plus externes. */
function forbidImports(group: string[], message: string): DummyRuleMap {
  return { 'no-restricted-imports': ['error', { patterns: [{ group, message }] }] }
}

export default defineConfig({
  // GitHub Pages sert le site sous le nom du dépôt.
  base: '/calculus/',
  plugins: [
    vue(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: { globPatterns: ['**/*.{js,css,html,png,woff2}'] },
      manifest: {
        name: 'Calculus',
        short_name: 'Calculus',
        description: 'Calcul mental : comprendre les nombres, puis s’exercer',
        lang: 'fr',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#16235a',
        background_color: '#16235a',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
  fmt: {
    singleQuote: true,
    semi: false,
    printWidth: 100,
  },
  lint: {
    plugins: ['typescript', 'unicorn', 'oxc', 'vue'],
    options: { typeAware: true, typeCheck: true },
    overrides: [
      {
        files: ['src/domain/**'],
        rules: forbidImports(
          ['vue', 'vue-router', '**/application/**', '**/adapters/**', '**/ui/**'],
          'Le domaine ne dépend d’aucune autre couche ni d’aucun framework.',
        ),
      },
      {
        files: ['src/application/**'],
        rules: forbidImports(
          ['vue', 'vue-router', '**/adapters/**', '**/ui/**'],
          'L’application ne dépend que du domaine.',
        ),
      },
    ],
  },
  test: {
    environment: 'happy-dom',
    include: ['src/**/*.spec.ts'],
  },
})
