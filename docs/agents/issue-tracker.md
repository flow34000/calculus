# Issue tracker: GitHub

Les tickets et les spécifications de ce dépôt sont des issues GitHub. Le dépôt est public : n'y écrire aucune donnée personnelle, en particulier sur l'enfant qui utilise l'application.

Utiliser `gh api` (REST). Les commandes `gh issue` et `gh pr` sont refusées dans les sessions Claude Code cloud. `gh api` remplace `{owner}/{repo}` à partir du remote.

## Conventions

- **Créer** : `gh api repos/{owner}/{repo}/issues -f title="..." -F body=@fichier.md -f "labels[]=needs-triage"`
- **Lire** : `gh api repos/{owner}/{repo}/issues/<n>`, puis `.../issues/<n>/comments`
- **Lister** : `gh api "repos/{owner}/{repo}/issues?state=open&labels=<label>&per_page=100&page=1"`. La liste contient aussi les PR : écarter les entrées qui ont un champ `pull_request`.
- **Commenter** : `gh api repos/{owner}/{repo}/issues/<n>/comments -F body=@fichier.md`
- **Ajouter un label** : `gh api repos/{owner}/{repo}/issues/<n>/labels -f "labels[]=<label>"`
- **Retirer un label** : `gh api -X DELETE repos/{owner}/{repo}/issues/<n>/labels/<label>`
- **Fermer** : commenter, puis `gh api -X PATCH repos/{owner}/{repo}/issues/<n> -f state=closed`

## Pull requests as a triage surface

**PRs as a request surface: no.** (Passer à `yes` pour que `/triage` traite aussi les PR externes.)

Issues et PR partagent la même numérotation : pour un `#42` ambigu, lire l'issue et regarder si elle a un champ `pull_request`.

## Quand un skill dit « publish to the issue tracker »

Créer une issue GitHub.

## Quand un skill dit « fetch the relevant ticket »

Lire l'issue et ses commentaires.

## Wayfinding operations

Utilisées par `/wayfinder`. La **carte** est une issue dont les tickets sont des issues **enfants**.

- **Carte** : une issue avec le label `wayfinder:map`, qui contient les sections Notes, Decisions-so-far et Fog.
- **Ticket enfant** : une sous-issue (`.../issues/<carte>/sub_issues -F sub_issue_id=<id>`). À défaut, une liste de tâches dans la carte et `Part of #<carte>` en tête du ticket. Labels : `wayfinder:research`, `wayfinder:prototype`, `wayfinder:grilling` ou `wayfinder:task`.
- **Blocage** : `gh api -X POST repos/{owner}/{repo}/issues/<enfant>/dependencies/blocked_by -F issue_id=<id du bloquant>`. À défaut, une ligne `Blocked by: #<n>` en tête du ticket.
- `<id>` désigne l'identifiant de base de données (champ `id`), différent du numéro `#`.
- **Prochain ticket** : le premier enfant ouvert de la carte, sans bloquant ouvert ni personne assignée.
- **Réserver** : `.../issues/<n>/assignees -f "assignees[]=<login>"`, avant toute autre écriture.
- **Résoudre** : commenter avec la réponse, fermer, puis ajouter un résumé et un lien dans Decisions-so-far.
