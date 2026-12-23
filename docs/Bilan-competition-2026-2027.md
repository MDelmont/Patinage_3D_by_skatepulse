# Patinage individuel · Bilan de compétition 2026-2027

**État du studio au 17 décembre 2026** · [Feuille de route](Feuille-de-route.md) · [Architecture](Architecture.md)

La **pirouette combinée avec changement de pied** apparaît dans les 24 programmes étudiés. Le studio permet maintenant de l’assembler, de choisir une entrée sautée en assise ou en allongée et de prolonger une cambrée en Biellmann. Les positions en Y et en I peuvent être enchaînées sur le même appui. La pirouette chorégraphique possède des gestes de bras réglables et un repère de temps fort. Les six types difficiles recensés dans le manuel sont visibles. Le studio propose aussi les croisés, les cross rolls et les pas sur les pointes. Les variantes du trois et du twizzle permettent maintenant de composer une séquence. Le grand aigle, l’Ina Bauer et le Besti squat sont disponibles. Le prochain chantier concerne les glisses basses. Les 108 passages de sauts restent composables en ignorant les fautes d’exécution. Voir la [feuille de route](Feuille-de-route.md) pour les essais réalisés.

## Couverture du studio au départ

| Domaine | Disponible | À compléter |
|---|---|---|
| Sauts et combos | 24 sauts, Euler, reprises directes et entrées d’Axel | Variantes de bras, sens opposé, quintuples isolés |
| Pirouettes | Assise isolée | Debout, allongée, combinaisons, entrées sautées et variantes |
| Pas et retournements | Trois et twizzle | Autres pas et construction d’une séquence |
| Chorégraphie | Arabesque, glisses sur deux pieds, glisses basses, [spirales](../programmes/Spirales.json) à durée réglable et [trois sauts chorégraphiques](../programmes/Sauts%20chor%C3%A9graphiques.json) dans les deux sens. [ChSq](../programmes/S%C3%A9quence%20chor%C3%A9graphique.json) avec pas de liaison, durée et plan | Étendre les mouvements admissibles et travailler le rapport à la musique |
| Déplacement | Changements de pied, de carre et de sens, parcours automatique | Vitesse, reprises d’élan et placement manuel |
| Programme | Cases, combos, sauvegarde et relecture | Musique et montage temporel |
| Compétition et jeu | Lecture technique pour l’étude | Règlement, notation, performances et erreurs |

## Ce que montrent les protocoles

L’échantillon couvre les épreuves individuelles seniors de la [finale du Grand Prix ISU de décembre 2026](https://www.isuresults.com/results/season2627/gpf2026/). Chaque ligne du tableau correspond à six programmes. Les liens ouvrent les feuilles détaillées des juges.

| Épreuve | Passages de sauts | Pirouettes | Séquences de pas | Séquences chorégraphiques | Total |
|---|---:|---:|---:|---:|---:|
| [Femmes · court](https://www.isuresults.com/results/season2627/gpf2026/FSKWSINGLES-----------QUAL000100--_JudgesDetailsperSkater.pdf) | 18 | 18 | 6 | 0 | 42 |
| [Femmes · libre](https://www.isuresults.com/results/season2627/gpf2026/FSKWSINGLES-----------FNL-000100--_JudgesDetailsperSkater.pdf) | 36 | 18 | 6 | 6 | 66 |
| [Hommes · court](https://www.isuresults.com/results/season2627/gpf2026/FSKMSINGLES-----------QUAL000100--_JudgesDetailsperSkater.pdf) | 18 | 18 | 6 | 0 | 42 |
| [Hommes · libre](https://www.isuresults.com/results/season2627/gpf2026/FSKMSINGLES-----------FNL-000100--_JudgesDetailsperSkater.pdf) | 36 | 18 | 6 | 6 | 66 |
| **24 programmes** | **108** | **72** | **24** | **12** | **216** |

**Méthode.** Une ligne du protocole compte pour un élément. Une combinaison entière ou une séquence de sauts occupe donc une seule case. Pour chaque passage, on compare les codes de sauts et les raccords consécutifs au [catalogue](../config/sauts.json). Les indications de carre, de rotation incomplète, de chute et de combinaison manquée sont écartées de cette comparaison. Une ligne marquée `+COMBO` sans second saut est comparée au seul saut exécuté.

Cette vérification porte sur les mouvements disponibles. Elle ne mesure ni le niveau obtenu, ni la qualité d’exécution, ni la fidélité à une chorégraphie. Les fréquences changent avec les compétitions et les saisons.

## Pirouettes

| Code sans niveau | Description | Occurrences | Travail identifié au départ |
|---|---|---:|---|
| `CCoSp` | Combinée avec changement de pied | 24 | Enchaîner les positions et transférer l’appui |
| `FCSp` | Allongée sautée | 17 | Position allongée et entrée sautée |
| `ChSp` | Chorégraphique | 12 | Positions libres et synchronisation |
| `FSSp` | Assise sautée | 7 | Entrée sautée vers l’assise |
| `LSp` | Cambrée | 4 | Extension du buste et variations |
| `CCSp` | Allongée avec changement de pied | 3 | Conserver la position pendant le passage d’un pied à l’autre |
| `CSSp` | Assise avec changement de pied | 3 | Reprendre la tenue basse sur le second pied |
| `SSp` | Assise | 2 | Geste isolé déjà disponible |
| **Total** | | **72** | |

Le moteur de pirouettes distingue trois positions de base — debout, assise et allongée. La cambrée, la Biellmann, le Y et le I relèvent de la famille debout. Une combinaison demande au moins deux positions de base différentes tenues chacune deux tours. Pour la pleine valeur de base, il faut les trois. La pirouette chorégraphique a son propre critère de trois tours consécutifs. Voir le [manuel technique ISU, pages 13 à 16](https://isu-d8g8b4b7ece7aphs.a03.azurefd.net/isudamcontainer/CMS/Corporate-Site/Sports-Rules/Figure-Skating-Rules/Handbooks-Single-%26-Pair-Skating/TP-HandbookSingles-26-27-15-July-2026-1784641784-3364.pdf#page=13).

Le [manuel technique ISU 2026-2027, p. 13](https://s3.us-east-2.amazonaws.com/sidearm.nextgen.sites/usafs.sidearmsports.com/documents/2026/7/23/TP-HandbookSingles-26-27-15-July-2026.pdf#page=13) relie la pirouette chorégraphique à la musique et à la composition du programme. Elle autorise plusieurs positions et changements de pied. Le [module du studio](../src/web/choreo.js) permet de travailler sur les positions animées du catalogue, de choisir un geste de bras et de viser un temps fort. Les tours affichés portent sur les tenues. Le lecteur ne prend pas de décision de jugement et ne lit pas encore de fichier audio.

## Séquences de pas et chorégraphie

- **Pas (`StSq`).** Le [programme de démonstration](../programmes/Pas%20et%20retournements.json) contient le twizzle, l’accolade, la boucle tracée, le contre-rocker, le rocker et le choctaw. Le trois, le mohawk, le chassé et le changement de carre sont aussi disponibles. [Croisés et pointes](../programmes/Crois%C3%A9s%20et%20pointes.json) ajoute des croisés pour la poussée et illustre les cross rolls et les pas sur les pointes. Les croisés ne sont pas comptés parmi les retournements difficiles. Voir le [manuel technique, pages 8 à 11](https://isu-d8g8b4b7ece7aphs.a03.azurefd.net/isudamcontainer/CMS/Corporate-Site/Sports-Rules/Figure-Skating-Rules/Handbooks-Single-%26-Pair-Skating/TP-HandbookSingles-26-27-15-July-2026-1784641784-3364.pdf#page=9).
- **Visibilité de la séquence.** Le [manuel ISU, page 9](https://s3.us-east-2.amazonaws.com/sidearm.nextgen.sites/usafs.sidearmsports.com/documents/2026/7/23/TP-HandbookSingles-26-27-15-July-2026.pdf#page=9) demande une utilisation de la surface sans imposer de dessin précis. Le [programme de neuf pas](../programmes/S%C3%A9quence%20de%20pas.json) fournit un exercice avec un plan, deux étendues et une distance. Ces mesures n’impliquent aucun seuil réglementaire. Le twizzle à un tour reste un exercice.
- **Suites de trois retournements.** Le choctaw compte dans la variété des pas difficiles, mais il comporte un changement de pied. Pour les combinaisons de trois retournements sur un seul pied, le [manuel du simple 2026-2027, p. 9 et 10](https://s3.us-east-2.amazonaws.com/sidearm.nextgen.sites/usafs.sidearmsports.com/documents/2026/7/23/TP-HandbookSingles-26-27-15-July-2026.pdf#page=9) exige notamment la continuité des carres. Le studio permet d’observer [deux séries sur pieds opposés](../programmes/Trois%20pas%20sur%20chaque%20pied.json). La présence de ces figures dans le catalogue ne garantit ni la validation d’une séquence ni son niveau.
- **Chorégraphie (`ChSq`).** L’arabesque, les [glisses sur deux pieds](../programmes/Glisses%20sur%20deux%20pieds.json) et les [glisses basses](../programmes/Glisses%20basses.json) sont disponibles dans les cases libres. Le manuel technique individuel admet les mouvements sur un ou deux genoux. Prévoir une case dédiée aux séquences chorégraphiques qui regroupe des mouvements différents, par exemple une arabesque et un grand aigle, avec les pas de liaison. Le studio ne décerne pas de valeur technique à ces gestes. Voir le [manuel technique, page 12](https://isu-d8g8b4b7ece7aphs.a03.azurefd.net/isudamcontainer/CMS/Corporate-Site/Sports-Rules/Figure-Skating-Rules/Handbooks-Single-%26-Pair-Skating/TP-HandbookSingles-26-27-15-July-2026-1784641784-3364.pdf#page=12).

## Sauts

Les six familles du simple au quadruple et l’Euler représentent **25 variantes**. Le [barème ISU 2026-2027, page 5](https://isu-d8g8b4b7ece7aphs.a03.azurefd.net/isudamcontainer/CMS/Corporate-Site/Governance/Transparency/ISU-Communications/2786-SinglesPairs-SOV-2026-27-updated-26-05-08-1778227839-8725.pdf#page=5) inclut aussi cinq quintuples. Pour cette saison, le [manuel technique, pages 28 et 29](https://isu-d8g8b4b7ece7aphs.a03.azurefd.net/isudamcontainer/CMS/Corporate-Site/Sports-Rules/Figure-Skating-Rules/Handbooks-Single-%26-Pair-Skating/TP-HandbookSingles-26-27-15-July-2026-1784641784-3364.pdf#page=28) les réserve aux sauts isolés du programme libre. Ils restent une extension à envisager après les besoins observés en compétition.

### Passages à conserver comme essais

| Case à composer | Ce qu’il faut observer | Protocole |
|---|---|---|
| `3Lz + 3T` | Reprise sur le pied droit avant le piqué gauche | [Libre femmes](https://www.isuresults.com/results/season2627/gpf2026/FSKWSINGLES-----------FNL-000100--_JudgesDetailsperSkater.pdf#page=1) |
| `3F + 3T + 2A + SEQ` | Reprise directe puis pas vers l’Axel | [Libre femmes](https://www.isuresults.com/results/season2627/gpf2026/FSKWSINGLES-----------FNL-000100--_JudgesDetailsperSkater.pdf#page=1) |
| `4T + Eu + 2S + 2A + SEQ` | Réception de l’Euler à gauche, Salchow puis pas vers l’Axel | [Libre hommes](https://www.isuresults.com/results/season2627/gpf2026/FSKMSINGLES-----------FNL-000100--_JudgesDetailsperSkater.pdf#page=2) |

Le suffixe `SEQ` désigne la séquence. Le studio le déduit de l’enchaînement. Il n’y a pas de figure supplémentaire à ajouter.

## À la prochaine saison

Conserver ce bilan comme point de comparaison. Pour l’actualiser, choisir de nouveaux protocoles, refaire les comptes avec la même unité et indiquer la version du règlement. Le [répertoire des manuels ISU](https://www.isu.org/en/figure-skating/rules/figure-skating-rules/figure-skating-rule/handbooks-single-and-pair-skating) permet de retrouver les publications de la saison.
