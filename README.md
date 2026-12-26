# Calculus

Application web installable de calcul mental, niveau CE2 : comprendre les nombres, puis s'exercer.
Sans compte ni serveur, les données restent sur l'appareil.
Un « Espace adulte », sous la carte, permet d'exporter, d'importer et de réinitialiser la progression.

## Développer

Prérequis : Node 22.18+ ou 24.11+, pnpm 10.

```sh
pnpm install
pnpm dev      # serveur de développement
pnpm test     # tests unitaires et de composants
pnpm check    # format, lint, types (dont les fichiers .vue)
pnpm e2e      # parcours complet (après `pnpm exec playwright install chromium`)
pnpm build    # version publiée dans dist/
```

## Architecture

Hexagonale, avec des dépendances dirigées vers le domaine :

- `src/domain` : règles métier en TypeScript pur ;
- `src/application` : cas d'usage et ports ;
- `src/adapters` : stockage local et horloge ;
- `src/ui` : écrans Vue.

Le lint interdit au domaine et à l'application d'importer les couches plus externes.

## Publication

Chaque fusion dans `main` publie sur GitHub Pages. À régler une fois :
**Settings → Pages → Source : GitHub Actions**.
