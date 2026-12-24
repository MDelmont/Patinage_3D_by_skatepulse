# Patinage Studio · Feuille de route

**Reprise du 23 décembre 2026 · Étape 7**

Poursuivre avec la **vitesse entre deux figures**. Mesurer la vitesse de glisse des appuis à la sortie et à l’entrée, puis proposer une reprise d’élan si nécessaire en préservant les combinaisons directes. Pour revoir le dernier ajout, ouvrir [Placement sur la piste](../programmes/Placement%20sur%20la%20piste.json) et cliquer sur **Piste**.

L’objectif est de composer un programme individuel de compétition, de regarder chaque geste séparément, puis de jouer l’ensemble avec le même personnage. Les pirouettes passent en premier parce que chacun des 24 programmes étudiés comporte une pirouette combinée avec changement de pied. Voir le [bilan de compétition 2026-2027](Bilan-competition-2026-2027.md).

**Pour reprendre le travail**, choisir la première case ouverte de l’étape en cours. Après vérification, la cocher, noter le résultat dans le [journal](#journal) et actualiser la ligne de reprise. Si une tâche reste partielle, préciser ce qu’il reste à tester.

| Chantier | Étapes |
|---|---|
| Fondations | [1. Squelette et transitions](#1-squelette-et-transitions) · [2. Sauts et combos](#2-sauts-et-combos) |
| Pirouettes | [3. Positions et combinaisons](#3-pirouettes-de-base) · [4. Entrées sautées et variantes](#4-pirouettes-sautées-et-positions-difficiles) |
| Séquences | [5. Pas et retournements](#5-pas-et-retournements) · [6. Chorégraphie](#6-figures-et-séquences-chorégraphiques) |
| Programme | [7. Trajectoires et vitesse](#7-trajectoires-et-vitesse) · [8. Musique et montage](#8-musique-et-programme-complet) |
| Compétition | [9. Règlement et notation](#9-règlement-et-notation) · [10. Simulation et jeu](#10-simulation-sportive-et-jeu) |

## 1. Squelette et transitions

- [x] Partager un squelette de 17 articulations entre tous les gestes et les apparences Lagon et Grenat.
- [x] Relier les figures selon le pied, le sens de glisse, la carre, la vitesse et la posture. Afficher les contacts des lames et leurs traces.
- [x] Permettre l’étude d’une figure seule, d’une liaison ou d’un programme au ralenti, avec les vues Suivi, Patins, Large et Dessus.

**À conserver pendant toute la suite.** Un changement de modèle garde la pose, le temps de lecture et les appuis. Les patins et le tissu suivent les jambes. Les animations existantes, en particulier le double Lutz, restent des références de comparaison.

## 2. Sauts et combos

- [x] Proposer les six familles du simple au quadruple — Lutz, boucle piqué, Salchow, boucle, flip et Axel. Compter le demi-tour supplémentaire de l’Axel.
- [x] Ajouter l’Euler à un tour, avec réception arrière intérieure gauche.
- [x] Composer une case à partir de sauts indépendants, modifier leurs rotations, les réordonner ou les dissocier. Réutiliser les appuis compatibles pour les reprises directes et les entrées vers l’Axel.
- [x] Enregistrer et rouvrir les programmes, y compris les anciennes combinaisons.

**Essai de référence.** Ouvrir [Sauts et Euler](../programmes/Sauts%20et%20Euler.json) et [Deux entrées vers Axel](../programmes/Deux%20entrées%20vers%20Axel.json). Comparer la réception droite avant le boucle, la reprise gauche après l’Euler et les deux chemins vers l’Axel.

### Extensions des sauts à planifier

Ces variantes peuvent avancer indépendamment du chantier des pirouettes.

- [ ] Ajouter un réglage des bras par saut, avec position classique, Tano (un bras levé) et Rippon (deux bras levés).
- [ ] Proposer plusieurs entrées et sorties, puis le sens de rotation opposé. Inverser les pieds, les carres et les raccords en cohérence avec la rotation.
- [ ] Étudier les quintuples `5T`, `5S`, `5Lo`, `5F` et `5Lz` en saut isolé. Vérifier la durée du vol et la vitesse angulaire avant de les proposer. Voir les [limites du règlement de référence](Bilan-competition-2026-2027.md#sauts).

## 3. Pirouettes de base

- [x] **Assise** (`SSp`). La figure isolée `sit` existe avec une entrée, une descente, une tenue basse et une sortie.
- [x] **3.1 · Debout** (`USp`). [Figure isolée](../programmes/Pirouette%20debout.json) sur le pied gauche. Trois tours tenus avec les bras en couronne et le pied droit levé. Le [contrôle des pirouettes](../tests/pirouettes.py) vérifie les rotations, le centrage et le transfert de sortie.
- [x] **3.2 · Allongée** (`CSp`, camel). [Figure isolée](../programmes/Pirouette%20allong%C3%A9e.json) sur le pied gauche. De 2,60 à 5,30 s, le genou droit reste au-dessus de la hanche et la jambe libre prolonge le buste. Observer le profil à 3,42 s dans la vue Suivi.
- [x] **3.3 · Réglages communs.** Choisir le pied, de 1 à 8 tours tenus, la vitesse de rotation et l’entrée avant ou arrière. Tester les [trois positions](../programmes/Pirouettes%20r%C3%A9glables.json), puis modifier une ligne dans un combo et rouvrir le fichier. L’assise historique `sit` conserve sa lecture de 8,80 s.
- [x] **3.4 · Changement de position.** [Allongée → assise → debout](../programmes/Pirouette%20combin%C3%A9e.json) en neuf tours tenus, avec un seul appui jusqu’à l’ouverture. Chaque position peut être revue séparément. Les six changements de position fonctionnent sur chaque pied et dans le [mode combo](../programmes/Combo%20avec%20pirouette.json).
- [x] **3.5 · Changement de pied.** Transfert en allongée, assise et debout ou dans une combinaison. Les [tests du transfert](../tests/transfert.cjs) vérifient la rotation, le contact des lames, les tours et le raccord de sortie.
- [x] **3.6 · Éditeur de pirouettes.** Ajout, réordonnancement, retrait et réglage du pied, des tours et de la vitesse par position. Les fichiers v5 conservent les changements de pied. Le pied de départ fixe le sens de rotation.

**Exemple validé dans une seule case · [Douze tours](../programmes/Douze%20tours.json)**

| Ordre | Position | Appui | Tours tenus |
|---|---|---|---:|
| 1 | Allongée | Gauche | 3 |
| 2 | Assise | Gauche | 3 |
| 3 | Changement de pied | Gauche → droit | — |
| 4 | Assise | Droit | 3 |
| 5 | Debout | Droit | 3 |

La figure dure 16,35 s. Les quatre tenues totalisent douze tours. Le seul double appui est mesuré de 8,79 à 8,83 s, sans nouvelle prise d’élan. La sortie reste sur le pied droit. L’essai d’enregistrement a porté la deuxième tenue à cinq tours. La réouverture a bien restitué 3, 5, 3 et 3 tours avec les mêmes appuis.

**Point de départ technique.** Consulter [la fiche de l’assise](../config/figures/sit.json), [son animation](../src/figures/assise.py), [le guide d’intégration](Integration.md) et [les principes de composition](Architecture.md#composition-des-cases). Les trois tours de la première démonstration sont un choix de test.

## 4. Pirouettes sautées et positions difficiles

- [x] **4.1 · Entrées sautées** en assise (`FSSp`) et allongée (`FCSp`). Les [deux entrées](../programmes/Pirouettes%20saut%C3%A9es.json) se lisent séparément ou à la suite. Repères Appel, Vol, Réception et Tenue, choix du pied et intégration dans les pirouettes composées.
- [x] **4.2 · Cambrée et Biellmann**. [Huit tours puis trois tours](../programmes/Cambr%C3%A9e%20et%20Biellmann.json) sur le même pied. Arrêts à la prise de lame à 10,73 s, à la seconde main à 11,27 s et en position haute. Le même mécanisme sert aux deux apparences et aux deux sens de rotation.
- [x] **4.3 · En Y et en I.** [Six tours tenus](../programmes/Du%20Y%20au%20I.json) sur le même pied, avec prise continue pendant les 1,12 s de passage du Y au I. Les [mesures](../tests/extensions.cjs) couvrent les deux appuis et les deux sens de rotation.
- [x] **4.4 · Pirouette chorégraphique** (`ChSp`). Dans [l’exemple de neuf tours](../programmes/Pirouette%20chor%C3%A9graphique.json), le bras libre marque le temps fort à 5,96 s. Un repère par pirouette, réglable au milieu d’un tour. Le fichier v8 conserve les gestes et le tour choisi. L’audio reste prévu à l’étape 8.

**Vérification.** Revoir l’entrée à 0,25×, contrôler la continuité de la prise de lame sur les deux apparences, puis tester une pirouette sautée et une combinée dans deux cases successives.

## 5. Pas et retournements

- [x] Virage trois et twizzle en figures isolées.
- [x] **5.1 · Cinq types difficiles supplémentaires.** Accolade, rocker, contre-rocker, boucle tracée sur la glace et choctaw. [Comparer le trois et l’accolade](../programmes/Trois%20et%20accolade.json). Le mini-tracé utilise les contacts de lame de la scène et permet de grossir le sommet.
- [x] **5.2 · Premières liaisons.** [Mohawk et choctaw](../programmes/Mohawk%20et%20choctaw.json) pour comparer les courbes. [Pas chassé et changement de carre](../programmes/Pas%20chass%C3%A9%20et%20changement%20de%20carre.json) pour observer le transfert et la bascule de la lame.
- [x] **5.2 · Croisés, cross rolls et pointes.** [Comparer les deux sens](../programmes/Crois%C3%A9s%20et%20pointes.json). Le croisé reprend son pied initial. Le cross roll ressort sur l’extérieur de l’autre pied. Cinq repères permettent d’étudier les pas sur les pointes.
- [x] **5.3 · Composition.** Les treize familles réglables acceptent les deux pieds et les deux sens. Onze acceptent les deux carres. Les croisés et les cross rolls partent sur la carre extérieure. Dans une case, on peut choisir et déplacer les pas, reprendre automatiquement la carre de sortie ou conserver une liaison explicite.
- [x] **5.3 · Trois et twizzle.** [Huit entrées par figure](../programmes/Trois%20et%20twizzles.json) et un à quatre tours pour le twizzle. Les originaux restent séparés.
- [x] **5.3 · Séquence de pas.** La case `StSq` conserve sa liste de pas. Le plan du programme représente la trajectoire, les deux étendues et la distance parcourue. Le lecteur ne valide pas de niveau officiel.

**Vérification.** En vue Dessus, suivre une série de trois retournements sur un pied puis sur l’autre. Vérifier la continuité de la glisse, le dessin des carres et le déplacement du twizzle. La boucle tracée reste au sol. En vue Patins, comparer le croisé arrière et le cross roll arrière. Repérer le pied qui passe devant puis celui qui passe derrière. Vérifier les cinq contacts numérotés en miroir.

## 6. Figures et séquences chorégraphiques

- [x] Arabesque isolée.
- [x] **Glisses sur deux pieds.** Grand aigle, [Ina Bauer redressée et cambrée](../programmes/Deux%20Ina%20Bauer.json), Besti squat en flexion profonde. Pied avant, carre et tenue de 1 à 5 s réglables. [Glisses en miroir](../programmes/Glisses%20en%20miroir.json) et [programme mixte](../programmes/Du%20grand%20aigle%20au%20Lutz.json).
- [x] **[Glisses basses](../programmes/Glisses%20basses.json).** Hydroblading en arrière intérieur, fente sur le flanc de la bottine, glissade sur un ou deux genoux. Appuis distincts dans le lecteur et tracé agrandi. Le miroir et les durées sont réglables dans la case.
- [x] **[Extensions](../programmes/Spirales.json).** Charlotte, spirale en Y et spirale Biellmann, sur les huit carres de départ. Le lecteur suit les prises de bottine et de lame. [Exemple en miroir](../programmes/Spirales%20en%20miroir.json) et [enchaînement avec sauts](../programmes/Du%20Lutz%20%C3%A0%20la%20Charlotte.json).
- [x] **Mouvements aériens.** Saut écart avec grand écart en suspension, saut russe avec écart latéral, butterfly avec le corps presque horizontal.
- [x] **Séquence chorégraphique** (`ChSq`). Régler la durée des tenues, l’ordre des mouvements et leurs liaisons dans une case.

**Vérification.** Composer « arabesque → grand aigle → Ina Bauer ». Allonger le grand aigle, contrôler les deux traces et vérifier que la sortie rejoint la figure suivante. Pour une glissade sur les genoux, distinguer le contact du genou de celui de la lame.

## 7. Trajectoires et vitesse

- [x] Permettre de placer et d’orienter les éléments sur un plan de la patinoire. Afficher les courbes et les zones proches des bandes.
- [ ] Relier la vitesse de sortie à la vitesse d’entrée suivante. Ajouter des poussées et des croisés quand une reprise d’élan est nécessaire.
- [ ] Distinguer le rythme physique du patineur du ralenti utilisé pour l’observation.

**Vérification.** Déplacer une case sur le plan, relire les deux raccords voisins et contrôler la trajectoire, les appuis et la vitesse. Une reprise directe doit garder son mouvement d’origine.

## 8. Musique et programme complet

- [ ] Charger une musique, placer des repères temporels et afficher la durée de chaque case.
- [ ] Caler une impulsion, une position tenue ou une sortie sur un repère. Ajuster les glisses et les tenues en respectant le temps de vol.
- [ ] Enregistrer le montage, les repères et la position des figures. Prévoir la relecture d’un programme sans sa musique.

**Vérification.** Après sauvegarde et réouverture, retrouver les mêmes repères et les mêmes appuis. Tester la pause, la reprise et la navigation dans le programme.

## 9. Règlement et notation

- [ ] Séparer le mode d’étude libre du mode compétition. Choisir la saison, la catégorie et le programme court ou libre.
- [ ] Vérifier les éléments attendus, les répétitions, les combinaisons, les séquences et la place de l’Euler. Expliquer chaque alerte sur la case concernée.
- [ ] Séparer valeur de base, niveau de difficulté, qualité d’exécution (GOE), composantes du programme (PCS) et déductions. Distinguer les notes saisies des estimations du simulateur.

**Vérification.** Reprendre un protocole publié avec les notes des juges. Comparer les calculs ligne par ligne, puis introduire une répétition interdite et vérifier que le mode libre reste utilisable.

## 10. Simulation sportive et jeu

- [ ] Relier élan, difficulté, fatigue et probabilité de réussite. Conserver une lecture technique reproductible pour l’étude.
- [ ] Illustrer les erreurs de carre, sous-rotations, axes inclinés, réceptions sur deux pieds, mains au sol et chutes. Prévoir la reprise de glisse après une erreur.
- [ ] Personnaliser les patineurs et leurs tenues avec le squelette commun.

**Vérification.** Rejouer le même passage en exécution de référence puis avec une faute choisie. Le programme doit pouvoir continuer après la réception et après un changement de modèle.

## Journal

| Date | Étape | Résultat vérifié | Prochaine action |
|---|---|---|---|
| 17/12/2026 | 1 et 2 | 29 figures et variantes, 88 liaisons ordinaires et 6 mouvements de reprise. Tests de 841 paires dans chacun des deux modes et de 900 groupes de trois. | 3.1 · Pirouette debout gauche |
| 17/12/2026 | 3.1 | Pirouette debout dans la bibliothèque et les combos. Trois tours sur un cercle de 4,1 cm de rayon, lame droite à 6,7 cm de la glace pendant la tenue. 900 paires vérifiées dans chaque mode et 900 groupes de trois. | 3.2 · Pirouette allongée |
| 17/12/2026 | 3.2 | Pirouette allongée seule et en combo. Trois tours de 0,90 s sur le pied gauche. Genou droit entre 12,1 et 14,3 cm au-dessus de la hanche. 961 paires vérifiées dans chaque mode et 900 groupes de trois. | 3.3 · Réglages des pirouettes |
| 17/12/2026 | 3.3 | Réglages par pirouette, seule et en combo. 288 variantes vérifiées sur les appuis et les tours. 108 liaisons partagées. 1 849 paires dans chaque mode et 900 groupes de trois. Lecture des programmes v1 à v3. | 3.4 · Changement de position sur un pied |
| 17/12/2026 | 3.4 et éditeur 3.6 | Six changements sur appui fixe. 144 pirouettes combinées testées avec contrôle du sens, du centrage, des tours et des contacts. Démonstration de 13,33 s. Les glisses des anciens programmes sont préservées. | 3.5 · Transfert pendant la rotation |
| 17/12/2026 | 3.5 et 3.6 | 137 essais de transfert sur les deux pieds. Exemple à douze tours, pause sur le double appui, édition par position et sauvegarde v5. | 4 · Entrées sautées |
| 17/12/2026 | 4.1 | 96 entrées sautées isolées et 64 en combinaison. Deux durées de vol contrôlées à 100 Hz, ancienne pirouette de douze tours conservée, enregistrement v6. | 4.2 · Cambrée et Biellmann |
| 17/12/2026 | 4.2 | 102 essais de variations, contact de chaque paume et centrage. 33 mouvements de base, 108 liaisons, 2 401 paires dans chaque mode et 900 groupes de trois. Enregistrement v7. | 4.3 · Y et I |
| 17/12/2026 | 4.3 | Y et I séparés ou enchaînés, prise sur la bottine, deux apparences et deux appuis. Élévations de la jambe libre de 44° et 80,4° par rapport à l’horizontale dans les poses simulées. | 4.4 · Chorégraphique |
| 17/12/2026 | 4.4 | 108 essais Y, I et ChSp dont 39 gestes de bras. 35 mouvements de base, 108 liaisons, 2 601 paires dans chaque mode, 900 groupes de trois. Sauvegarde v8 et relecture des anciennes versions. | 5.1 · Accolade puis quatre autres pas difficiles |
| 17/12/2026 | 5.1 | Cinq pas difficiles, tracé local de la lame, zoom et repères. 40 variantes et 200 paires compatibles vérifiées. | 5.2 · Liaisons |
| 17/12/2026 | 5.2 et 5.3 en cours | Mohawk, changement de carre et pas chassé. 64 variantes, 512 suites de deux pas compatibles. 43 figures, 340 liaisons, 3 481 paires par mode et 900 groupes de trois. Sauvegarde v9. | 5.2 · Croisés avant et arrière |
| 17/12/2026 | 5.2 terminée | 16 variantes supplémentaires. Sur 80 entrées de pas, 808 paires sur la même carre et 72 avec liaison. 46 figures, 340 liaisons, 3 844 paires par mode et 900 groupes de trois. Sauvegarde v10. | 5.3 · Variantes du trois et du twizzle |
| 17/12/2026 | 5.3 terminée | 40 nouveaux réglages, soit 120 variantes de pas. Plan de piste sur une séquence de 9 pas en 35,86 s. 48 figures, 340 liaisons, 4 096 paires par mode et 900 groupes de trois. Sauvegarde v11. | 6 · Grand aigle, Ina Bauer et Besti squat |
| 17/12/2026 | 6 · Glisses sur deux pieds | 144 réglages et 43 344 poses en tenue contrôlées. 51 figures de base, 340 liaisons, 4 489 paires par mode et 900 groupes de trois. Sauvegarde v12. | 6 · Glisses basses |
| 22/12/2026 | 6 · Glisses basses | 126 réglages, 37 926 poses en tenue, contacts du maillage sur les deux modèles. 54 figures de base, 340 liaisons, 4 900 paires par mode et 900 groupes de trois. Sauvegarde v13. | 6 · Extensions |
| 22/12/2026 | 6 · Extensions | 216 réglages, 65 016 poses tenues, continuité des prises et 8 carres par spirale. 57 figures de base, 340 liaisons, 5 329 paires par mode et 900 groupes de trois. Sauvegarde v14. | 6 · Mouvements aériens |
| 23/12/2026 | 6 · Mouvements aériens | Saut écart, saut russe et butterfly dans les deux sens. 2 522 poses, 36 paires aériennes et 54 programmes. 60 figures, 340 liaisons, 5 776 paires par mode et 900 groupes de trois. Sauvegarde v15. | 6 · Séquence chorégraphique |
| 23/12/2026 | 6 · Séquence chorégraphique | 13 mouvements, pas de liaison réglables, plan cliquable, lecture isolée et sauvegarde v16. 288 ChSq vérifiées, 57 programmes et 11 552 paires. | 7 · Placement sur la patinoire |
| 23/12/2026 | Fondations · Sauts indépendants | Un module par famille et une fiche par saut. Animations des 25 sauts et 340 liaisons identiques à la version précédente. Profils propres créés après une retouche. Suite de contrôles en parallèle. | 7 · Placement sur la patinoire |
| 23/12/2026 | Fondations · Pirouettes et spirales | Entrée et sortie des pirouettes dans un socle commun. Prises propres aux spirales. Outils partagés regroupés dans le moteur. Les 517 fichiers générés sont identiques à la version précédente. | 7 · Placement sur la patinoire |
| 23/12/2026 | Personnage · Tête | 44 curseurs, couleurs, 5 coiffures ajoutées, barbes et lunettes. 118 formes sans repli. 515 fichiers générés identiques, les deux modèles gardent leur géométrie. | Réalisme du visage, puis tenue et corps |
| 23/12/2026 | Personnage · Atelier maquillage | Rangé par partie du visage : 160 formes, 81 looks à mélanger, 8 maquillages entiers. Pinceaux, éponge, estompe, gomme, dégradés à trois couleurs, mascara, faux cils et sourcils teints. | Autres maquillages, puis jetons et boutique |
| 23/12/2026 | Personnage · Crâne, mâchoire, sourcils, cils | 18 crânes, 16 mâchoires, 17 sourcils et 17 formes de cils. Les trois sourcils d'origine sont identiques. | Corps réaliste et silhouettes |
| 23/12/2026 | Personnage · Contour et oreilles | 20 formes de visage et 18 oreilles typées, longueur et largeur du visage, épaisseur du bord de l'oreille. Intérieur de la bouche vérifié sur les douze visages. | Corps réaliste et silhouettes |
| 23/12/2026 | Personnage · Bouche et menton | 18 bouches et 18 mentons typés, taille et épaisseur des lèvres et du menton, menton séparé de la mâchoire. | Corps réaliste et silhouettes |
| 23/12/2026 | Personnage · Nez et yeux | 20 nez et 20 formes d'yeux typés, taille et épaisseur du nez, iris à trois couleurs, yeux différents. Au pire 0,37 % de triangles retournés. 515 fichiers générés identiques. | Corps réaliste et silhouettes |
| 23/12/2026 | 7 · Placement sur la patinoire | Piste complète, déplacement, direction d’entrée, courbure des raccords, marge aux bandes et lecture avec liaisons. 101 placements, 57 188 points et 60 programmes. Sauvegarde v17. | 7 · Vitesse et reprises d’élan |
| 24/12/2026 | Personnage · Accessoires | 19 accessoires : bijoux et piercings, objets de tête, patins, effets sur la glace. Vus sur sept coiffures et cinq visages. Un personnage qui n'a que du maquillage ou des accessoires est maintenant bien enregistré. | Autres accessoires, puis jetons et boutique |
| 24/12/2026 | Personnage · Corps réaliste (essai, branche `corps-realiste`) | Maillage MakeHuman CC0 sur nos 17 os, mêmes curseurs, Lagon et Grenat reportées. 265 752 poses contrôlées avec les nouvelles épaisseurs : bras à 6 mm dans le corps au pire, prises et mains jointes exactes. | Avis sur l'essai, puis fusion |
| 24/12/2026 | Personnage · Morphologies (branche `corps-realiste`) | 16 morphologies de départ, curseurs Carrure et Proportions. Toutes les figures contrôlées sur les 16 corps et 9 gabarits extrêmes. Bras corrigés : plus de saut, d'avant-bras vrillé ni de poignet cassé, doigts souples, paumes vers les cuisses au repos. | Avis, puis fusion |
| 24/12/2026 | Personnage · Corps | Silhouette neutre, dix départs, hauteur et 12 curseurs. 265 752 poses contrôlées sur six gabarits extrêmes : lames sur la glace, prises tenues, bras hors du corps. Accessoires rangés dans Tenue. | Corps réaliste, puis vêtements |

Pour chaque nouvelle étape, ajouter une ligne avec l’essai réalisé et la prochaine action. Les [commandes de reconstruction et de contrôle](../README.md#reconstruire-depuis-le-dossier-du-projet) et le [contrôle visuel](Integration.md#contrôle-visuel) permettent de vérifier que les anciennes figures fonctionnent toujours.
