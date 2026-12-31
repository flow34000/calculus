# AGENTS.md

## Agent skills

### Issue tracker

Les tickets sont des issues GitHub (dépôt public), gérées avec `gh api`. Voir `docs/agents/issue-tracker.md`.

Le commit qui livre un ticket porte `Closes #<n>` dans son message, et la description de la PR le reprend : GitHub ferme l'issue à la fusion dans `main`. Une ligne par ticket, le parent compris quand on livre son dernier enfant. `(#<n>)` seul fait un lien sans fermer.

### Triage labels

Les cinq labels par défaut. Voir `docs/agents/triage-labels.md`.

### Domain docs

Un seul contexte : `CONTEXT.md` et `docs/adr/` à la racine. Voir `docs/agents/domain.md`.
