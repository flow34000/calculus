# Calculus

Application web installable de calcul mental, niveau CE2 : comprendre les nombres, puis s'exercer.
Une fusée de 10 places sert à voir le passage par la dizaine, pour l'addition comme pour la
soustraction. Une ligne à sauts sert à voir l'ajout et le retrait de 9, 19 ou 38. Un rectangle de
jetons sert à voir la multiplication, et un glisse-nombres à voir × 10 et × 100.

Sans compte ni serveur : les données restent sur l'appareil, et l'application fonctionne hors
connexion.

**[Ouvrir l'application](https://flow34000.github.io/calculus/)**

## Aperçu

<table>
  <tr>
    <td align="center"><img src="docs/captures/accueil.png" width="240" alt="Accueil « Où partons-nous ? » : les tuiles « Cap sur la Lune », « Retour sur Terre » et « Cap sur Mars » avec leurs étoiles, et « Reprendre »"><br>L'accueil</td>
    <td align="center"><img src="docs/captures/carte-addition.png" width="240" alt="Carte « Compléter à 10 » : 36 étoiles de la Terre à la Lune, 9 allumées"><br>La carte des additions</td>
    <td align="center"><img src="docs/captures/carte-soustraction.png" width="240" alt="Carte « Redescendre à 10 » : 20 étoiles de la Lune à la Terre, 4 allumées"><br>La carte d'un parcours de soustraction</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/captures/retirer-les-jetons.png" width="240" alt="Calcul 11 − 4 : un jeton retiré, le calcul devient 10 − 3"><br>Comprendre : retirer les jetons</td>
    <td align="center"><img src="docs/captures/decoupe-maligne.png" width="240" alt="Calcul 13 − 5 coupé en 13 − 3 − 2, soit 10 − 2 = 8"><br>Comprendre : la découpe maligne</td>
    <td align="center"><img src="docs/captures/trouver-ce-qui-manque.png" width="240" alt="Calcul 12 − 8 : la fusée complétée à 10 puis deux jetons dehors, il manquait 4"><br>Comprendre : trouver ce qui manque</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/captures/chasse-aux-dizaines.png" width="240" alt="Chasse aux dizaines : toucher les deux nombres qui font 10 parmi 9, 5 et 5"><br>Voir : la chasse aux dizaines</td>
    <td align="center"><img src="docs/captures/couper-le-rectangle.png" width="240" alt="Calcul 5 × 8 : un rectangle de 10 rangées de 8 jetons coupé en deux moitiés, soit la moitié de 80"><br>Comprendre : couper le rectangle</td>
    <td align="center"><img src="docs/captures/couper-les-rangees.png" width="240" alt="Calcul 9 × 7 : 7 rangées de 9 jetons coupées en 5 et 2, soit 45 + 18 = 63"><br>Comprendre : couper les rangées</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/captures/glisser-les-chiffres.png" width="240" alt="Calcul 78 × 100 : les chiffres de 78 ont glissé d’un rang dans le tableau, il reste un rang à faire"><br>Comprendre : faire glisser les chiffres</td>
    <td align="center"><img src="docs/captures/espace-adulte.png" width="240" alt="Espace adulte : exporter, importer et réinitialiser la progression"><br>L'Espace adulte</td>
  </tr>
</table>

Les étoiles des captures viennent d'une progression fictive.

## Fonctionnalités disponibles

### Trois mondes et leurs parcours

| Monde            | Parcours              | Contenu                                                                  | Stratégie enseignée                                  |
| ---------------- | --------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------- |
| Cap sur la Lune  | Compléter à 10        | 36 additions qui passent la dizaine                                      | Compléter à 10 : 8 + 5 = 8 + 2 + 3                   |
| Cap sur la Lune  | Ajouter 9, 19, 29…    | 4 paliers : un nombre à deux chiffres, plus 8 à 39 finissant par 8 ou 9  | Aller trop loin puis revenir : 47 + 38 = 47 + 40 − 2 |
| Retour sur Terre | Redescendre à 10      | les 20 soustractions où l'on retire peu                                  | « Make 10 » : 13 − 5 = 13 − 3 − 2                    |
| Retour sur Terre | Trouver ce qui manque | les 16 où l'on retire plus qu'il ne reste                                | « Missing Part » : de 9 à 12, il manque 1 + 2 = 3    |
| Retour sur Terre | Retirer 9, 19, 29…    | 4 paliers : moins 8 à 39 finissant par 8 ou 9, en partant de 138 au plus | Aller trop loin puis revenir : 63 − 29 = 63 − 30 + 1 |
| Cap sur Mars     | Le 5                  | les 7 calculs avec 5, de 5 × 3 à 5 × 9                                   | La moitié de 10 rangées : 5 × 8 est la moitié de 80  |
| Cap sur Mars     | 3 et 4                | les 11 autres calculs avec 3 ou 4                                        | 2 rangées + 1, ou 2 + 2 : 3 × 8 = 16 + 8             |
| Cap sur Mars     | 6 à 9                 | les 10 calculs qui restent, de 6 × 6 à 9 × 9                             | 5 rangées + le reste : 7 × 8 = 40 + 16               |
| Cap sur Mars     | × 10 et × 100         | 4 paliers : des nombres de 2 à 999, fois 10 ou 100                       | Faire glisser les chiffres : 37 × 100 = 3 700        |

Tout est ouvert dès le début. Chaque parcours a sa carte, son compteur d'étoiles et son test de
départ.

Dans « Ajouter 9, 19, 29… », « Retirer 9, 19, 29… » et « × 10 et × 100 », les nombres sont tirés au sort : une étoile par
calcul n'aurait pas de sens. Chaque étoile récompense un **palier**, une famille de calculs de même
forme (voir l'[ADR 0005](docs/adr/0005-etoiles-par-palier.md)) :

- « × 10 et × 100 » : « Deux chiffres × 10 », « Trois chiffres × 10 », « Un chiffre × 100 » et
  « Deux chiffres × 100 ». Ses résultats vont jusqu'à 9 990.
- « Ajouter 9, 19, 29… » : « + 8 ou 9 », « + 18 à 39 » (seulement les nombres finissant par 8 ou 9),
  puis les mêmes « en passant 100 ». Le départ va de 11 à 99, sans finir par 0 ni par 1, et les
  résultats vont jusqu'à 138.
- « Retirer 9, 19, 29… » : les mêmes quatre paliers avec « − ». Le départ va de 11 à 137, sans finir
  par 8 ni par 9, et dépasse le nombre retiré. « En passant 100 » part d'au moins 100 et son grand
  saut arrive sous 100 (voir l'[ADR 0006](docs/adr/0006-aller-trop-loin-puis-revenir.md)).

« Faire le point » nomme alors les paliers, et non des calculs.

### La navigation

L'accueil montre une tuile par monde, avec ses étoiles allumées. Un monde montre ses parcours, et un
parcours sa carte, la durée et « Décoller ». Le bouton retour d'Android remonte d'un niveau.

Après une première mission, « Reprendre » ouvre depuis l'accueil la carte du dernier parcours joué.

### Une mission de 5 ou 10 minutes

À la première mission d'un parcours, un **test de départ** pose 10 calculs (les 7 de « Le 5 » ;
« 3 et 4 » en laisse un de côté ; les parcours à paliers en posent 4, un par palier), avec la réponse
« Je ne sais pas encore ». Une réponse compte, sans chronomètre à l'écran, si elle est juste en 8 secondes au
plus pour une addition qui complète à 10 ou une multiplication des tables, 10 pour × 10 et × 100, 12
pour une soustraction ou pour « Ajouter 9, 19, 29… ».

La mission enchaîne ensuite quatre étapes. Sur Mars, dans « Ajouter 9, 19, 29… » et dans
« Retirer 9, 19, 29… », il n'y en a que trois, sans « Voir » : son temps va à « S'exercer ». La question en cours se termine toujours.

| Étape             | 10 min | 5 min | Ce que fait l'enfant                                                                                                                                                                                                                                                                                                                                                                                                            |
| ----------------- | ------ | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Voir           | 2 min  | 1 min | Chasse aux dizaines : trouver les deux nombres qui font 10, puis le total                                                                                                                                                                                                                                                                                                                                                       |
| 2. Comprendre     | 4 min  | 2 min | Remplir la fusée ou retirer ses jetons, en alternance avec la « découpe maligne » ; pour trouver ce qui manque, ajouter des jetons jusqu'au nombre de départ ; pour ajouter ou retirer 9, 19 ou 38, choisir sur une ligne le grand saut puis le retour ; sur Mars, couper le rectangle puis le tourner (un carré ne se tourne pas), ou, pour × 10 et × 100, faire glisser les chiffres d'un ou deux rangs puis placer les zéros |
| 3. S'exercer      | 3 min  | 90 s  | Répondre au pavé numérique ; sans « Voir », 5 min (ou 2 min 30)                                                                                                                                                                                                                                                                                                                                                                 |
| 4. Faire le point |        |       | Voir les étoiles allumées et les calculs qui chauffent                                                                                                                                                                                                                                                                                                                                                                          |

Dans « × 10 et × 100 », « Comprendre » ne dure que 2 minutes (1 sur une mission de 5) et « S'exercer »
7 minutes (ou 3 min 30). « Faire le point » nomme les paliers. Les nombres s'affichent avec l'espace des
milliers.

Pendant l'entraînement :

- dans « Compléter à 10 », une addition se pose aussi à trou (« 8 + ? = 13 ») ;
- dans « Ajouter 9, 19, 29… » et « Retirer 9, 19, 29… », il n'y a pas de calcul à trou ni de calcul
  d'un autre parcours, et le nombre finissant par 8 ou 9 s'écrit toujours en second
  (« 47 + 38 = ? », « 63 − 29 = ? ») ;
- sur Mars, le sens du calcul est tiré au sort (7 × 8 ou 8 × 7), et une fois sur deux il se pose
  à trou (« 7 × ? = 56 ») ; aucune division n'est affichée ;
- dans « × 10 et × 100 », le trou porte toujours sur 10 ou 100, écrit en second
  (« 37 × ? = 3 700 ») ;
- dans « 6 à 9 », environ une question sur quatre reprend un calcul déjà réussi de « Le 5 » ou de
  « 3 et 4 », posé avec son résultat à trouver ;
- dans « Trouver ce qui manque », la soustraction se pose aussi « 9 + ? = 12 » ;
- dans « Redescendre à 10 » et « Trouver ce qui manque », environ une question sur quatre reprend
  une addition déjà réussie, posée avec son résultat à trouver ;
- « Je veux voir la fusée » (« la ligne » pour « Ajouter » et « Retirer 9, 19, 29… », « le rectangle » pour les
  tables, « le tableau » pour × 10 et × 100)
  affiche la stratégie avant de répondre ; après une erreur, l'enfant la regarde puis refait le
  calcul. Une réponse donnée après l'aide ne compte pas ;
- dans « Redescendre à 10 » et « Trouver ce qui manque », l'aide rappelle l'addition liée
  (5 + 8 = 13).

### Le suivi

Chaque calcul, ou chaque palier, a son étoile : **à découvrir**, **ça chauffe** (réussi au moins une
fois) ou **je le sais** (3 réussites de suite, sans aide, sur au moins deux jours). Un palier s'allume avec la même
règle, même si les nombres changent d'une question à l'autre. En multiplication, 5 × 8 et 8 × 5 partagent la même étoile,
et il n'est pas nécessaire de réussir les deux sens : les tables de 3 à 9 tiennent en 28 étoiles
(voir l'[ADR 0004](docs/adr/0004-tables-en-28-etoiles.md)). Une erreur remet la série à zéro ; une
étoile allumée le reste.

L'application propose surtout les calculs en cours d'apprentissage, revient parfois sur les autres
et évite de reposer deux fois de suite les mêmes nombres.

### L'Espace adulte

Depuis l'accueil, il permet d'exporter la progression dans un fichier, de l'importer (sur un autre
appareil, par exemple) et de la réinitialiser, avec confirmation avant tout remplacement ou
effacement. Le téléchargement du fichier reste à vérifier sur iPhone et iPad.

### Installation et mises à jour

L'application s'installe depuis le navigateur. Elle cherche une nouvelle version à l'ouverture et à
chaque retour au premier plan, puis l'applique depuis l'accueil, un monde ou une carte, sans couper
une mission.

## À venir

Ces évolutions n'ont pas de calendrier.

Envisagées, à préciser :

- une image flash de la boîte de dix à l'étape « Voir » ;
- les presque doubles : 6 + 7 = 6 + 6 + 1 ;
- le passage par la dizaine avec de plus grands nombres : 47 + 5, 52 − 7 ;
- la valeur de position (34 + 52, 64 − 28) ;
- un chronomètre contre son propre record, une fois les calculs sus ;
- un bilan pour l'adulte.

## Maquettes

Les maquettes de départ, antérieures à la soustraction et à l'Espace adulte. L'application s'en
écarte, notamment sur la carte et la navigation.

<table>
  <tr>
    <td align="center"><img src="docs/captures/maquette-1-carte.png" width="160" alt="Maquette de la carte « Cap sur la Lune »"><br>La carte</td>
    <td align="center"><img src="docs/captures/maquette-2-comprendre.png" width="160" alt="Maquette « Remplis la fusée » pour 8 + 5"><br>Comprendre</td>
    <td align="center"><img src="docs/captures/maquette-3-exercice.png" width="160" alt="Maquette de l'exercice 7 + 6 avec pavé numérique"><br>S'exercer</td>
    <td align="center"><img src="docs/captures/maquette-4-aide.png" width="160" alt="Maquette de l'aide : la fusée montre 7 + 6 = 10 + 3"><br>Après une erreur</td>
    <td align="center"><img src="docs/captures/maquette-5-fin.png" width="160" alt="Maquette de fin de mission : une étoile allumée et deux calculs qui chauffent"><br>Fin de mission</td>
  </tr>
</table>

## Méthode

L'application s'appuie principalement sur la méthode de Greg Tang (regrouper et décomposer au lieu
de compter un par un), dans le cadre du programme français du cycle 2. Aucune évaluation
indépendante de la méthode elle-même n'a été trouvée (recherche non exhaustive, décembre 2026) :
voir l'[ADR 0001](docs/adr/0001-methode-greg-tang.md). Les visuels et les noms de jeux sont propres à
l'application.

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
