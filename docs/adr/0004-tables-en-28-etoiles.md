# Les tables tiennent en 28 étoiles, réparties en trois parcours

Les tables à retenir vont de 3 à 9. 7 × 8 et 8 × 7 restent deux calculs, mais partagent une étoile : il y a 28 étoiles à allumer au lieu de 49. × 1, × 2 et × 10 sont des règles, sans étoile.

Le monde « Cap sur Mars » les répartit en trois parcours, ouverts comme les autres. Un calcul va dans le premier qui le concerne :

| Parcours | Étoiles | Découpe du rectangle                                     |
| -------- | ------- | -------------------------------------------------------- |
| Le 5     | 7       | la moitié de 10 rangées : 5 × 8 est la moitié de 80      |
| 3 et 4   | 11      | 2 rangées + 1 : 3 × 8 = 16 + 8 ; 2 + 2 : 4 × 8 = 16 + 16 |
| 6 à 9    | 10      | 5 rangées + le reste : 7 × 8 = 40 + 16                   |

Les rangées suivent le nombre qui désigne le parcours (le plus petit s'il y en a deux), quel que soit le sens posé. Les étoiles de « Le 5 » vont dans l'ordre croissant, celles des deux autres sont mélangées.

## Mission

- **Test de départ** : une réponse compte si elle est juste en 8 secondes au plus.
- **Voir** : sauté, et son temps va à « S'exercer ».
- **Comprendre** : un rectangle de jetons, qu'on coupe puis qu'on tourne (les carrés ne se tournent pas).
- **S'exercer** : « 7 × 8 = ? » et, une fois sur deux, « 7 × ? = 56 », qui compte pour la même étoile. « 6 à 9 » reprend des calculs déjà réussis des deux autres parcours, posés avec leur résultat à trouver.
- **Aide** : le rectangle coupé.
- Aucune division n'est affichée.

## Considered Options

- **Une étoile par sens (49) : écartée.** La commutativité est au [programme](https://www.education.gouv.fr/sites/default/files/document/Annexe%204%20%E2%80%93%20Programme%20de%20math%C3%A9matiques%20du%20cycle%202-403821.pdf), et le rectangle tourné la montre.
- **Un parcours unique, ou des filtres sur une carte : écartés.** Le test de départ pose les 10 premiers calculs d'un parcours : avec un parcours unique, aucun de « 6 à 9 » n'aurait été testé. Des filtres auraient ajouté une notion à la navigation.
- **Pas de calcul à trou, pour éviter la division : écarté.** Le programme attend au CE2 des égalités comme « 7 × … = 42 ».
- **Des bonds, ou les seuls doubles, pour « Comprendre » : écartés.** Les bonds reviennent à compter (voir l'[ADR 0001](0001-methode-greg-tang.md)) ; les doubles couvrent surtout × 4 et × 8.
- **Choisir la découpe parmi trois, comme pour l'addition : écarté.** Plusieurs découpes d'un rectangle sont justes.

## Consequences

La clé d'enregistrement d'une multiplication ne doit pas dépendre de l'ordre des facteurs. Aucun parcours ne posait de multiplication, il n'y a donc rien à convertir.

Le programme attend douze égalités par minute à la fin du CE2, soit 5 secondes en moyenne. Le seuil de 8 secondes est un choix à ajuster à l'usage.

« 3 et 4 » a 11 calculs : le test de départ en laisse un de côté. Les découpes de × 3 et × 4 supposent les doubles connus, ce que l'application ne vérifie pas.
