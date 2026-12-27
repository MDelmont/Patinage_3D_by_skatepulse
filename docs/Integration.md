# Ajouter un élément sans déplacer les autres

## Figure

1. Choisissez un identifiant alphanumérique stable, par exemple `fente`. Les programmes enregistrés utilisent ces identifiants. Conservez ceux qui existent.
2. Créez un module Python dans [src/figures](../src/figures/). Prenez [arabesque.py](../src/figures/arabesque.py) comme exemple pour une glisse. La fonction reçoit le temps en secondes à partir de zéro et retourne les matrices absolues 4 × 4 des 17 entrées de `rig.NAMES`. Les unités sont le mètre et la seconde. La verticale est +Z et l’avant local est −Y.
3. Copiez [la fiche de l’arabesque](../config/figures/arab.json) vers `config/figures/fente.json`. Adaptez les champs ci-dessous au geste réel. Ajoutez l’identifiant dans la liste `figures` du [catalogue](../config/catalog.json).
4. Reconstruisez le projet et lancez les tests du [README](../README.md). Essayez la nouvelle figure seule, deux fois de suite, puis entre deux figures dont les appuis sont différents.

| Champ | Sens |
|---|---|
| id, label, code, type | Identifiant stable, nom affiché, code sportif et famille |
| fn | Module et fonction, par exemple `arabesque.pose` |
| duration | Durée en secondes à 0,01 s près ou nom d’une constante du module |
| start, end | Appui initial et final. L/R désigne le pied gauche/droit, F/B la marche avant/arrière, O/I la carre extérieure/intérieure. Ainsi LBO signifie gauche arrière extérieur. |
| phases | Paires temps et libellé, en ordre croissant dès 0 |
| flight | Intervalles de vol, en secondes. Omettre pour une glisse. |
| hits | Piqués, avec instant et pied G ou D |
| still | Instant, angle horizontal en degrés, hauteur de cible, distance de caméra et éventuel décalage latéral pour la vignette |
| low, wide, center | Quatre instants facultatifs pour animer le cadrage. Début et fin de montée, puis début et fin de relâchement. |
| hold | Pour une pirouette, début et fin de la tenue en secondes, nombre de tours complets et pied d’appui (`start`, `end`, `turns`, `foot`). Voir [upright.json](../config/figures/upright.json). L’option `horizontal` de [camel.json](../config/figures/camel.json) adapte le cadrage en vue Suivi pour garder la jambe libre à l’écran. |

Si une figure reprend intégralement les appuis et les poses d’une autre, le champ `profiles` de [catalog.json](../config/catalog.json) peut indiquer les identifiants des profils d’entrée et de sortie à réutiliser. La compilation vérifie leur compatibilité. Pour une pirouette, contrôler le nombre de tours à partir des orientations réelles du bassin avec [pirouettes.py](../tests/pirouettes.py).

## Pirouettes et réglages par figure

Pour les trois positions de base et leurs variations, [pirouettes.json](../config/pirouettes.json) définit la plage de tours et les vitesses. La fenêtre `holds.sit` isole les quatre tours stables de la version historique. Les autres fenêtres viennent de `hold` dans chaque fiche. Les positions partagent une entrée et une sortie, avec la lame en appui sur un cercle centré sur l’origine pendant la tenue.

En modifiant un geste, vérifier que les deux bornes de la tenue diffèrent d’un nombre entier de tours. Inspecter le profil, la vue de dessus et les contacts dans les deux sens. La commande `node tests/enchainements.cjs` exécute aussi les [contrôles des réglages](../tests/reglages.cjs) sur toutes les combinaisons prévues. Après modification des profils ou des options dans la configuration, reconstruire avec Blender en mode `motion-only`.

## Modifier une position de pirouette

Les tables de l’[assise](../src/figures/assise.py), de la [debout](../src/figures/debout.py) et de l’[allongée](../src/figures/camel.py) sont séparées. Dans `CENTRE`, les temps de l’assise vont de 2,48 à 6,49 s. L’entrée et la sortie se règlent dans le [socle commun](../src/engine/socle_pirouette.py), pour toutes les pirouettes à la fois. Reconstruire les mouvements, puis lancer `node tests/tout.cjs`. Certains essais fixent aussi la forme d’une position. La jambe du Y doit par exemple rester entre 42 et 56° au-dessus de l’horizontale.

## Tester les changements de position

Dans [pirouettes.json](../config/pirouettes.json), chaque entrée de `positions` fournit son nom et sa contribution à la durée du passage en centièmes de seconde. La transition allongée vers assise dure ainsi 64 + 55 centièmes. Le [générateur des poses](../src/engine/positions.py) utilise les deux extrémités réelles des tenues. Relancer la construction des mouvements après modification des fiches ou des gestes.

La commande `node tests/enchainements.cjs` inclut les [essais de continuité](../tests/positions.cjs). Ils comparent le nombre de tours à la variation réelle de l’angle du patin porteur, contrôlent le contact, le centre et la hauteur du pied libre, puis vérifient les raccords avec les autres figures. Contrôler aussi les six ordres à vitesse réduite et rouvrir [l’exemple en combo](../programmes/Combo%20avec%20pirouette.json).

## Vérifier le transfert

Après une modification des [poses de transfert](../src/engine/footwork.py), reconstruire les mouvements. La commande `node tests/enchainements.cjs` lance les [tests de changement de pied](../tests/transfert.cjs) sur les résultats du lecteur. Contrôler notamment le sens de rotation du bassin pendant le pas, les appuis de chaque tenue, l’unique double appui du cas de référence et le raccord avec les figures voisines.

Ouvrir [Douze tours](../programmes/Douze%20tours.json). En vue **Patins**, cliquer sur **↔**, puis faire défiler le contact à 0,25×. Modifier les tours de la première assise, enregistrer et rouvrir le fichier. Vérifier également l’[entrée arrière côté droit](../programmes/Allong%C3%A9e%20avec%20changement%20de%20pied.json) et le [combo avec transfert](../programmes/Combo%20avec%20transfert.json).

## Contrôler les entrées sautées

Après une modification de [l’envol](../src/figures/envol.py), reconstruire les mouvements. Les [tests du lecteur](../tests/envol.cjs) mesurent la position du centre de masse entre les deux contacts, l’absence de trace en vol, la hauteur de la cuisse, le pied de réception, le sens et les tours. Ils couvrent les deux sens et les changements de pied.

Avec **Ouvrir**, sélectionner [les deux entrées](../programmes/Pirouettes%20saut%C3%A9es.json). Comparer les contacts à 0,25× sur Lagon et Grenat. Pour la figure allongée, vérifier la succession gauche, vol, droite. Changer la réception en gauche dans **Modifier**. L’appel devient droit. Vérifier ensuite [l’allongée sautée suivie de la combinée de douze tours](../programmes/Entr%C3%A9e%20saut%C3%A9e%20et%20douze%20tours.json).

## Ajouter une variation et vérifier la prise

1. Donner à la nouvelle tenue une fiche avec `hold` et lui attribuer le profil d’entrée et de sortie commun. Utiliser [la cambrée](../config/figures/layback.json) comme exemple.
2. Dans [pirouettes.json](../config/pirouettes.json), ajouter une ligne sous `variations` avec sa position de base et la liste des passages nécessaires. Fournir chaque nouveau passage local sur les deux appuis. [cambree.py](../src/figures/cambree.py) et [variations.js](../src/web/variations.js) montrent le chemin aller et son parcours inverse.
3. Vérifier la concordance des codes du lecteur et de [verifier.py](../tests/verifier.py). Le décor, le squelette et les anciens raccords restent communs.
4. Lancer `node tests/enchainements.cjs`. Les [tests de prise de lame](../tests/cambree.cjs) transforment les repères des paumes et de la lame dans le même espace. Ils contrôlent les deux sens, les vitesses, les prises et les contacts.
5. Ouvrir [Cambrée et Biellmann](../programmes/Cambr%C3%A9e%20et%20Biellmann.json). Vérifier **Prise**, **2 mains** et **Biellmann** sur les deux modèles. Tester le pied droit, l’entrée arrière, la vitesse de 120 % et cinq tours sur la seconde ligne. Vérifier les réglages après sauvegarde et réouverture.

## Tester le Y, le I et les bras

1. Ouvrir [Du Y au I](../programmes/Du%20Y%20au%20I.json). En vue Suivi, cliquer sur **Prise** puis **2 mains**. À 0,25×, suivre la première main entre 7,16 et 8,28 s. Elle accompagne le patin. Passer sur le pied droit, inverser les positions et vérifier que le patin reste en main au retour.
2. Pour une nouvelle prise, donner au générateur le repère réel de la matière saisie. Dans [postures.py](../src/engine/postures.py), `cuff` suit le tibia au-dessus de la cheville. Les [essais numériques](../tests/extensions.cjs) comparent cette cible à la paume après les transformations du lecteur. Une mesure sur ces points ne détecte pas toutes les intersections possibles entre les doigts et la chaussure. Vérifier également les deux modèles à l’écran.
3. Pour ajouter un geste, modifier [choreo.js](../src/web/choreo.js) et les contrôles correspondants dans [verifier.py](../tests/verifier.py). Respecter les mains occupées et préserver la longueur de chaque bras. Les gestes commencent et se terminent sans décalage. Contrôler les deux côtés, les tours rapides et les tenues sur un seul tour.
4. Charger [la pirouette chorégraphique](../programmes/Pirouette%20chor%C3%A9graphique.json). Placer le temps fort au troisième tour de la dernière position. Réduire cette tenue à deux tours puis la passer à 120 %. Le repère doit revenir au deuxième tour, à 13,98 s. Enregistrer et rouvrir le fichier. Ajouter un saut devant la pirouette et vérifier que le losange suit le déplacement dans le programme.

## Ajouter un pas

1. Décrire le geste dans une fiche comme [bracket.json](../config/figures/bracket.json), puis inscrire la famille dans [catalog.json](../config/catalog.json). Le bloc `step` contient son identifiant, l’entrée et la sortie par défaut, les indications de lecture et les instants des arrêts. Le champ `switch` indique l’instant d’un changement entre le pied de départ et celui d’arrivée. Pour des appuis alternés, décrire les transferts en secondes avec `step.changes` et les instants de lecture des pointes avec `step.plants`, comme dans [toesteps.json](../config/figures/toesteps.json). La flèche du schéma et les anneaux sur la glace suivent l’appui en miroir.
2. Définir les carres de sortie dans [appuis_pas.py](../outils/appuis_pas.py) et ajouter la trajectoire et les poses dans [pas.py](../src/figures/pas.py) ou [croises.py](../src/figures/croises.py). Pour utiliser un autre module, l’inscrire dans la table des fonctions de `prepare`. Une figure commence et se termine dans le repère du pied en appui. L’export compare chacune des articulations, le sens et la vitesse à la pose de référence de la carre.
3. Vérifier toutes les entrées gauches autorisées et leur reflet. Le champ `step.outer` limite le croisé et le cross roll à deux entrées par pied. Pour une figure qui impose certaines carres, restreindre le générateur, l’éditeur et les contrôles d’import aux seules entrées compatibles. Le [lecteur](../src/web/steps.js) utilise l’entrée pour déduire le pas suivant.
4. Mettre à jour [les essais de pas](../tests/pas.cjs) et les contrôles de [verifier.py](../tests/verifier.py). Reconstruire les mouvements puis exécuter les deux contrôles du [guide](../README.md#reconstruire-depuis-le-dossier-du-projet). Vérifier que les fichiers des anciennes figures restent identiques.
5. Ouvrir [Trois pas sur chaque pied](../programmes/Trois%20pas%20sur%20chaque%20pied.json). En vue **Dessus**, chaque groupe garde une seule couleur. La transition entre les deux groupes change d’appui. Dans la première case, régler le rocker sur le pied droit avant intérieur. Les trois entrées deviennent RFI, RBI et RFI. Rompre le deuxième raccord puis utiliser **Reprendre**. Enregistrer et rouvrir le programme.
6. Comparer les contacts à **0,25×** en vue **Patins** avec Lagon puis Grenat. Pour le choctaw et le mohawk, contrôler le changement d’appui à 1,94 s. Pour le chassé, cliquer sur **Levée** à 1,81 s. Pour la boucle, contrôler le seul croisement avec **Croisement** à 3,18 s.
7. Ouvrir [Croisés et pointes](../programmes/Crois%C3%A9s%20et%20pointes.json), comparer le passage devant et derrière à **1,80 s** du cross roll. Chaque chiffre de 1 à 5 doit arrêter l’image sur une seule pointe. Inverser le pied du premier croisé et vérifier le changement des couleurs. Ajouter un croisé après une sortie intérieure et vérifier la présence d’une liaison. [croises.cjs](../tests/croises.cjs) mesure la continuité, les longueurs des segments et la stabilité des pointes.

## Contrôler une séquence de pas

1. Ouvrir [Séquence de pas](../programmes/S%C3%A9quence%20de%20pas.json). Sur le plan, choisir le repère 7. Le twizzle sur pied droit tourne en glissant. Choisir **Tour 2**, puis **Patins**.
2. Ouvrir **Modifier** puis **Plan de piste**. Cliquer sur le septième repère, choisir quatre tours et inverser le pied de départ du premier pas. Vérifier la propagation et le nouveau tracé. Enregistrer et rouvrir le JSON.
3. Enlever la coche **Séquence de pas · StSq**, enregistrer la case et annuler. Dissocier ensuite la séquence. Les neuf pas gardent leur réglage. Vérifier aussi [Trois et twizzles](../programmes/Trois%20et%20twizzles.json).
4. Lancer les [essais du lecteur](../tests/enchainements.cjs). [suite.cjs](../tests/suite.cjs) contrôle la direction du pivot, la rotation continue, le contact, les longueurs des segments et les bornes du plan dans un programme mixte. Les mouvements historiques restent indépendants.

## Contrôler le placement sur la piste

À la racine du projet, exécuter `python outils/pack.py`, `python tests/verifier.py` puis `node tests/enchainements.cjs`. Le dernier lance aussi `tests/placement.cjs` pour contrôler les positions et caps demandés, les marges, la durée, la rigidité des cases et les raccords du squelette.

1. Ouvrir [Placement sur la piste](../programmes/Placement%20sur%20la%20piste.json). Cliquer sur **Piste** et déplacer la pirouette assise. Les deux raccords peuvent changer de courbure. La durée reste de 28,78 s.
2. Tester **Lire avec les liaisons** et **Voir du dessus**. Sur le plan, éloigner l’entrée au-delà des bandes, vérifier l’avertissement et annuler. Le trajet précédent doit être intact.
3. Ouvrir [Placement et combinaison directe](../programmes/Placement%20et%20combinaison%20directe.json). Déplacer la combinaison. Vérifier la reprise directe et la cohérence du plan de la ChSq avec le plan général.
4. Enregistrer et rouvrir le JSON, puis comparer les coordonnées et les courbures. Tester le retour au placement automatique et l’annulation de cette opération.

## Contrôler une séquence chorégraphique

Depuis la racine du studio, exécuter `python outils/pack.py`, `python tests/verifier.py` puis `node tests/enchainements.cjs`. Le dernier lance aussi `tests/chsq.cjs`. Il vérifie les paires de bases distinctes, les pas de liaison, les variantes de durée, les raccords os par os et la cohérence du chronométrage.

1. Ouvrir [Séquence chorégraphique](../programmes/S%C3%A9quence%20chor%C3%A9graphique.json). Les quatre lignes commencent à 0, 6,68, 10,86 et 15,26 s. Le plan de piste doit conduire au sommet du saut écart à 12,97 s. La fin est à 21,76 s.
2. Allonger le grand aigle du fichier [Arabesque et grand aigle](../programmes/Arabesque%20et%20grand%20aigle.json) de 4 à 5 s. Vérifier le gain de 1 s, les deux traces, le passage à l’Ina Bauer et la sortie vers la pirouette. Insérer un pas puis le déplacer en tête. L’éditeur signale qu’il doit revenir entre deux mouvements.
3. Dans [Du Lutz à la chorégraphie](../programmes/Du%20Lutz%20%C3%A0%20la%20chor%C3%A9graphie.json), vérifier la reprise directe 3Lz + 3T puis le changement de pied en ChSq. Le bouton **Revoir** doit s’arrêter avant le raccord vers la pirouette allongée.
4. Modifier les mouvements, enregistrer et rouvrir le JSON. Essayer **Dissocier**, puis annuler. Vérifier aussi une StSq et un combo libre.

## Contrôler les sauts chorégraphiques

À la racine du projet, lancer `node tests/aeriens.cjs` après reconstruction, puis `node tests/enchainements.cjs` et `python tests/verifier.py`. Le premier contrôle examine les six variantes, les hauteurs de lame, le vol, l’ouverture des jambes et les 36 paires de sauts chorégraphiques.

1. Ouvrir [Sauts chorégraphiques](../programmes/Sauts%20chor%C3%A9graphiques.json). Dans la vue de suivi, vérifier le grand écart à 2,11 s, le saut russe à 8,91 s puis le butterfly à 14,78 s.
2. Choisir la vue **Patins** et revoir les deux premiers sauts à ¼×. Vérifier le piqué droit, le bref contact gauche et la reprise sur la lame droite. En vue de suivi, vérifier les deux battements du butterfly et sa réception sur la droite.
3. Charger [Sauts en miroir](../programmes/Sauts%20en%20miroir.json). Les pieds doivent être inversés, les durées et les hauteurs conservées. Modifier le sens d’un seul saut, enregistrer puis rouvrir le fichier.
4. Essayer [Du butterfly au grand aigle](../programmes/Du%20butterfly%20au%20grand%20aigle.json). Contrôler les raccords et la reprise directe 3Lz + 3T dans la seconde case.

## Contrôler les spirales

1. Charger [Spirales](../programmes/Spirales.json). Dans **Modifier**, passer la Charlotte à droite, en arrière, en dedans. Les trois entrées doivent indiquer RBI. Raccourcir la tenue à 1 s puis l’allonger à 5 s et vérifier les raccords.
2. En vue **Prise**, faire défiler le Y et la Biellmann au quart de la vitesse. Contrôler le contact entre les mains et la chaussure ou la lame. Tester le lâcher en miroir et vérifier que la caméra **Suivi** revient à la patineuse entière.
3. Vérifier [Du Lutz à la Charlotte](../programmes/Du%20Lutz%20%C3%A0%20la%20Charlotte.json). La première case garde la reprise directe du 3Lz vers le 3T. Le trois transforme ensuite l’arrière extérieur de la Charlotte en avant intérieur pour le Y.
4. Lancer `python tests/verifier.py` puis `node tests/enchainements.cjs`. [surfaces.py](../tests/surfaces.py) contrôle la hauteur des doigts en Charlotte. [spirales.cjs](../tests/spirales.cjs) vérifie les contacts, les longueurs des segments, les prises, la vitesse, le sens et les raccords des 216 réglages.

## Contrôler les glisses basses

1. Lire [Glisses basses](../programmes/Glisses%20basses.json) à vitesse réduite. Dans **Modifier**, passer l’hydroblading à droite. Les quatre raccords de l’exemple doivent rester sur la même carre. Essayer aussi une fente en dedans après un trois en dehors et vérifier l’apparition d’une liaison.
2. Comparer les modes **Un** et **Deux** de la glissade en vue **Patins**. Le premier genou arrive avant que la seconde lame quitte la glace. Au retour, la lame reprend l’appui avant que le dernier genou se relève. Agrandir le tracé et contrôler les disques et le rectangle.
3. Exécuter `python tests/verifier.py`. Le test [surfaces.py](../tests/surfaces.py) reconstitue la hauteur du tissu et de la chaussure à partir des poids du maillage. Après un changement de modèle, ajuster si nécessaire les épaisseurs de [basses.py](../src/figures/basses.py) puis régénérer les données.
4. Exécuter `node tests/enchainements.cjs`. Le module [basses.cjs](../tests/basses.cjs) vérifie les 126 réglages, les appuis à 100 Hz, les longueurs des segments, le miroir et les raccords. Tester également une case libre entre un saut et une pirouette, puis enregistrer, réouvrir et dissocier la case.

## Contrôler les glisses sur deux pieds

1. Vérifier [les quatre exemples et leurs réglages](../README.md#glisser-sur-les-deux-pieds). En vue **Patins**, contrôler l’ouverture et le retour sur un pied. Avec **Dessus**, grossir le schéma et comparer la trace commune de l’aigle avec les deux courbes de l’Ina Bauer.
2. Comparer les deux Ina Bauer sur la même carre. Les lames doivent garder leurs traces pendant la cambrure. Sur le Besti squat, vérifier le niveau des genoux et des hanches pendant toute la tenue.
3. Inverser le premier pied d’un groupe, passer de l’extérieur à l’intérieur et régler une tenue à 5 s. Contrôler la conservation des choix suivants et la continuité de la caméra dans le sens du déplacement. Vérifier les deux tenues Lagon et Grenat.
4. [glisses.cjs](../tests/glisses.cjs) vérifie les contacts, l’orientation opposée des pointes, les rayons, les longueurs des segments, les hauteurs relatives et les raccords sur les 144 réglages. Le lancer via `node tests/enchainements.cjs`. Après une modification de pose, reconstruire avec Blender puis vérifier les exemples. Une modification limitée au lecteur peut utiliser `python outils/pack.py`.

## Sauts et rotations

Chaque saut est autonome. Modifier sa fiche ne change aucun autre saut, et modifier une famille ne change pas les autres familles.

| Pour modifier | Ouvrir |
|---|---|
| Un seul saut, par exemple le 3F | [config/sauts/3F.json](../config/sauts/3F.json) |
| Tous les flips | [src/figures/sauts/flip.py](../src/figures/sauts/flip.py) |
| L’appui, les reprises ou la liste des sauts d’une famille | [config/sauts.json](../config/sauts.json) |
| La physique et l’assemblage communs à tous les sauts | [moteur.py](../src/figures/sauts/moteur.py) |

Les fiches du 2Lz, du 3Lz et du 3T s’appellent `lutz.json`, `triple.json` et `toe.json`, car les programmes enregistrés utilisent ces identifiants. L’impulsion des sauts écart et russe a sa propre copie dans [elan_aerien.py](../src/figures/elan_aerien.py).

### Régler la fiche d’un saut

| Champ | Sens |
|---|---|
| tours | Nombre de tours. L’Axel ajoute son demi-tour |
| appel | Instant du décollage, en secondes |
| vol | Durée du vol. La hauteur, les repères et la réception suivent |
| sortie | Durée de la glisse après la réception |
| pique | Pied qui pique, G ou D. Omettre pour un saut de carre |
| reperes | Étapes affichées, placées par rapport à `debut`, `appel` ou `reception` |
| still | Réglage de la vignette |
| gestes | Retouches propres à ce saut, vide par défaut |
| en_vol | Retouches limitées au vol, facultatif. L’appel et la réception gardent leurs poses |

Le champ `gestes` accepte les noms présents dans `GESTES`, dans le module de la famille. Dans les tables générales, 0 est le décollage et 0,52 la réception, quelle que soit la durée réelle du vol. Cet exemple lève la main gauche au milieu du vol et réduit la vitesse horizontale. Les autres clés ne changent pas.

```json
"gestes": {
  "main_G": {"0.13": [-0.1, -0.1, 0.5, 0.1], "0.368": [-0.1, -0.1, 0.5, 0.1]},
  "vitesse": 3.4
}
```

Un objet modifie ou ajoute les temps cités, `null` retire un temps et une liste complète remplace la table. Un nom inconnu ou un nombre de valeurs incorrect arrête la compilation avec un message.

### Vol physique

[physique.py](../src/figures/sauts/physique.py) calcule le vol de tous les sauts. La forme du corps vient des tables de la famille, la rotation en découle.

- **Rotation.** L’élan reste constant en l’air. Serrer les bras et les jambes accélère, les ouvrir ralentit. L’élan est calculé pour finir exactement au bon cap. La pointe pousse encore 45 millièmes de seconde et la lame freine sur les 55 derniers.
- **Trajectoire.** Le centre de masse suit la parabole, et non plus le bassin. Les masses des segments sont des estimations.
- **Contacts.** Le poids du corps rejoint le vol pendant les 0,34 s d'appel, puis la lame pendant les 0,46 s qui suivent la réception, d'un seul mouvement. Les tables seules le faisaient avancer puis reculer de plus de 1 m/s : le corps tremblait. Voir `Appui`.
- **Poussée.** La durée du vol fixe la vitesse verticale au décollage et à la réception. Le corps l'atteint sur les 0,24 s qui précèdent le décollage et la perd sur les 0,34 s qui suivent la réception (`IMPULSION`, `AMORTI`). Un quadruple plie donc plus qu'un simple, sans réglage en plus.
- **Amorti.** Le genou plie davantage quand le saut est haut. La jambe libre et les bras s’allongent ensuite. La pose de fin ne change pas : les liaisons ordinaires restent communes. La pose à 0,08 s dépend de la hauteur : chaque durée de vol a ses propres reprises de combinaison.
- **Durées.** Repères mesurés : 0,68 à 0,76 s pour les triples Axels et quadruples boucles piqués des Jeux de 1998 ; 59 cm et 2,83 m en moyenne pour le triple Axel masculin, 40 cm et 2,24 m pour le double Axel féminin aux Mondiaux 2019. Les autres durées sont des estimations placées entre ces repères.

[independance.py](../tests/independance.py) contrôle l’élan, la parabole, l’écart des bottines et l’absence de secousse aux contacts. Il refuse aussi une vitesse verticale coupée au décollage ou à la réception, une rotation moyenne de plus de 5,8 tours par seconde et un amorti identique d’un niveau à l’autre.

### Raccords après une retouche

Les sauts dont la pose est identique partagent leurs liaisons. Quand une retouche change une pose d’entrée ou de réception, la compilation crée les liaisons et les reprises propres à ce saut et affiche **Profil propre**. Rien n’est à déclarer. Chaque nouveau profil ajoute environ 20 fichiers de liaison et 2 Mo à index.html.

L’approche arrière des pirouettes part des poses initiales du 2Lz et du 2Lo. Elle est recalculée si ces poses changent.

### Entrée d’un saut

Chaque famille a une entrée différente, décrite par `entree` dans [sauts.json](../config/sauts.json) et montée par [entrees.py](../src/figures/entrees.py).

| Saut | Entrée |
| --- | --- |
| Lutz | Longue courbe arrière extérieure gauche |
| Flip | Trois avant extérieur gauche |
| Salchow | Mohawk avant intérieur droit |
| Boucle piqué | Trois avant intérieur droit |
| Boucle | Croisé arrière, puis arrière extérieur droit |
| Axel | Pas de l’arrière extérieur droit vers l’avant extérieur gauche |

- `pas` et `depart` choisissent le pas et sa carre de départ. `courbe` tient simplement la carre.
- `duree` est le moment où le pas laisse la place à l’appel, `reprise` la durée du passage et `elan` le temps restant avant le décollage. `elan` doit dépasser tous les `lead`, car une combinaison commence après l’entrée.
- `reperes` donne les noms affichés. Les temps des fiches ne changent pas : le compilateur ajoute la durée de l’entrée.

Le choctaw, le mohawk et le pas vers l’avant de l’Axel (`avance`) partagent `open_step` dans [pas.py](../src/figures/pas.py). Leurs réglages sont dans la table `OUVERTURE` : place du second patin, flexion des genoux, vitesse d’ouverture des hanches et lever du pied. Les genoux se déplient au passage et suivent en partie le bassin, pour éviter une position en grenouille.

Le grand aigle et l’Ina Bauer s’ouvrent aussi haut que les deux jambes le permettent, sans passer par un squat. Voir `doux_min` dans [glisses.py](../src/figures/glisses.py). À la réception d’un saut, le pied libre passe près de la jambe d’appui avant de partir derrière. Son trajet est dans la table `patin_G` de chaque famille et l’ouverture de son genou dans `OUVERTURE_LIBRE` de [physique.py](../src/figures/sauts/physique.py).

L’Euler n’a pas d’entrée, car il sert de liaison entre deux sauts. Ces choix sont des entrées courantes, pas les seules possibles.

### Ajouter un niveau ou une famille

1. Pour un nouveau niveau, copier une fiche de la famille, changer `id`, `code`, `label`, `tours` et `vol`, puis ajouter l’identifiant à `ids` dans [sauts.json](../config/sauts.json).
2. Pour une famille, copier aussi un module de [src/figures/sauts](../src/figures/sauts/) et créer son entrée dans [sauts.json](../config/sauts.json). Compléter les appuis attendus dans [tests/sauts.py](../tests/sauts.py).
3. Reconstruire puis lancer `node tests/tout.cjs`. [independance.py](../tests/independance.py) retouche chaque saut et contrôle que les autres ne bougent pas.

## Combinaisons

Le champ `link.from` indique l’appui de réception accepté en amont. `lead` est le temps de préparation à garder avant le décollage et `duration` la durée du raccord, en secondes. L’Axel prévoit deux variantes de raccord. Leur calcul se trouve dans [reprises.py](../src/engine/reprises.py). Le raccord d’origine vers le boucle piqué se trouve dans [boucle_pique.py](../src/figures/sauts/boucle_pique.py). Le lecteur choisit le raccord au moment de la composition dans [combos.js](../src/web/combos.js). Pendant le raccord, les deux sauts continuent de bouger : l’amorti du premier s’achève pendant que l’appel du second commence. [sauts.py](../tests/sauts.py) refuse tout arrêt brusque et tout tremblement, sur les 324 combinaisons directes.

Lors d’un ajout, vérifiez les deux extrémités, le nombre de rotations, le pied sur la glace et la trajectoire à l’aide de [verifier.py](../tests/verifier.py) et [sauts.py](../tests/sauts.py). Pour essayer une nouvelle combinaison, créez un fichier de programme dans [programmes](../programmes/). Le format est décrit dans [Architecture](Architecture.md).

La caméra recule pendant les envols. Ce recul est calculé sur tout le parcours dans [path.js](../src/web/path.js), jamais saut par saut : le premier saut d’une combinaison est coupé avant la fin de son amorti. Le test des enchaînements refuse tout changement brusque du cadrage.

## Apparence

Le [gabarit Blender](../src/models/Gabarit.blend) montre la pose de repos. Le générateur utilise les modules Python. Modifier uniquement le gabarit ne change donc pas le lecteur.

Pour ajouter une variante, partez de [variant.py](../src/models/variant.py). Donnez au nouveau module un nom distinct et déclarez son identifiant, son nom, sa couleur et son adaptateur dans la liste `models` du catalogue. La fonction `apply(skin, extras)` reçoit les maillages et la tête. Respectez les noms d’os, les points de repos et deux influences au maximum par sommet. Un avatar externe demande une adaptation à ce squelette.

## Ajouter une coiffure ou un curseur

**Coiffure.** Copiez un fichier de [coiffures](../src/models/coiffures/), par exemple `queue.py`, et ajoutez une ligne dans [tetes.json](../config/tetes.json) avec son identifiant, son type, son nom et sa fonction. Les outils communs sont dans `chevelure.py`. Relancez la commande complète. Barbes et lunettes suivent le même principe.

**Curseur.** Ajoutez une ligne dans `FORMES` de [tete.js](../src/web/tete.js) : identifiant, nom et déplacement en millimètres. Le visage regarde vers -Y et Z monte. Les identifiants sont enregistrés dans les programmes, il ne faut donc pas les renommer. Relancez `outils/pack.py`.

Dans les deux cas, `node tests/tete.cjs` vérifie que la peau ne se replie pas et que la pièce se monte sur les deux modèles.

## Contrôle visuel

Vérifiez au ralenti le contact des lames, les genoux, la continuité des mains et la sortie. Comparez les vues Patins et Dessus. Changez de modèle pendant une pause. La pose et la position sur la glace doivent rester identiques.
