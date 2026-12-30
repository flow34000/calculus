# Pour 8, 9, 19 ou 38, on va trop loin puis on revient

Pour ajouter ou retirer un nombre de 8 à 39 finissant par 8 ou 9, l'application enseigne une seule stratégie, « aller trop loin puis revenir » : 47 + 38 = 47 + 40 − 2, et 63 − 29 = 63 − 30 + 1. Deux parcours l'enseignent : « Ajouter 9, 19, 29… » dans « Cap sur la Lune » et « Retirer 9, 19, 29… » dans « Retour sur Terre ».

Le [programme](https://www.education.gouv.fr/sites/default/files/document/Annexe%204%20%E2%80%93%20Programme%20de%20math%C3%A9matiques%20du%20cycle%202-403821.pdf) du CE2 cite l'ajout de 8, 9, 18, 19, 28, 29, 38 et 39, mais seulement le retrait de 9, 19, 29 et 39. Le retrait de 8, 18, 28 et 38 va plus loin, avec le même geste.

## Paliers

Chaque parcours a quatre étoiles, une par palier (voir l'[ADR 0005](0005-etoiles-par-palier.md)), dans cet ordre :

| Palier                  | Ajout   | Retrait  |
| ----------------------- | ------- | -------- |
| 8 ou 9                  | 63 + 9  | 63 − 9   |
| 18 à 39                 | 47 + 38 | 63 − 29  |
| 8 ou 9, en passant 100  | 95 + 8  | 105 − 8  |
| 18 à 39, en passant 100 | 87 + 38 | 125 − 38 |

- « 18 à 39 » ne comprend que les nombres finissant par 8 ou 9.
- Le départ d'un ajout est un nombre à deux chiffres. Celui d'un retrait va jusqu'à 138, et dépasse le nombre retiré.
- Les calculs directs sont écartés : un départ finissant par 0 ou 1 pour un ajout, par 8 ou 9 pour un retrait.
- « En passant 100 » : le départ, l'arrivée du grand saut et le résultat ne sont pas tous du même côté de 100, 100 comptant avec les nombres au-dessus. 61 + 38 = 99 en fait partie, car 61 + 40 = 101.
- Un retrait qui reste au-dessus de 100 d'un bout à l'autre (138 − 9) est écarté.

## Mission

- **Test de départ** : une question par palier, juste en 12 secondes au plus.
- **Voir** : sauté.
- **Comprendre** : une ligne à sauts. L'enfant choisit le grand saut parmi trois, puis le retour : pour + 38, entre − 2, + 2 et − 1.
- **S'exercer** : « 47 + 38 = ? » ou « 63 − 29 = ? », le nombre finissant par 8 ou 9 toujours en second. Aucun calcul à trou, aucun calcul repris d'un autre parcours.
- **Aide** : la ligne déjà tracée, avec « 47 + 38 = 47 + 40 − 2 ».

## Considered Options

- **Le passage par la dizaine suivante (47 + 8 = 47 + 3 + 5), prévu à l'origine dans ce chantier : sorti.** Il entrerait en concurrence avec « aller trop loin » sur 47 + 8.
- **Un seul parcours pour l'ajout et le retrait : écarté.** Le retour change de sens, et les mêler dès la découverte risque de les confondre (jugement de conception).
- **La seule liste du programme, sans − 8 : écartée.** Le geste est le même.
- **Des nombres ajoutés au-delà de 39, des départs jusqu'à 999, toutes les centaines : écartés.** La stratégie s'apprend sur de petits nombres, et d'autres paliers pourront venir.
- **Trois ou deux paliers : écartés.** Avec quatre, chaque cas a son étoile et se pose donc forcément, le passage de 100 compris.
- **Le matériel multibase ou la fusée pour « comprendre » : écartés** au profit de la ligne, qui montre qu'on dépasse puis qu'on revient. Le programme l'emploie pour 47 + 8 et 523 − 7.
- **Une ligne qui se trace sans choix : écartée.** Le sens du retour est le piège principal.
- **« 47 + ? = 85 » : écarté.** Le trou porterait sur 38, et l'enfant chercherait ce qui manque au lieu d'exercer la stratégie.
- **« 38 + 47 » : écarté pour l'instant,** pour que la ligne parte toujours du premier nombre.
- **« Compensation » comme nom de la stratégie : écarté** au profit d'une formule qui décrit le geste.

## Consequences

La progression s'enregistre par palier : changer la clé d'un palier ferait perdre son étoile.

La stratégie doit être déclarée par le parcours : on ne peut pas la déduire de 47 + 9, qui ressemble à une addition « compléter à 10 ».

Les deux paliers « 8 ou 9, en passant 100 » n'ont que 16 calculs chacun.

Le résultat d'un ajout atteint 138 : le pavé doit accepter trois chiffres.

Les 12 secondes correspondent à la moyenne attendue par le programme en fin de CE2 pour les procédures (15 résultats en 3 minutes), saisie comprise : un seuil à ajuster à l'usage.

La multiplication par découpe (23 × 4) passe au chantier 7 (#49).
