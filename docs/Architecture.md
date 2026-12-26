# Architecture et évolution

[Feuille de route et journal](Feuille-de-route.md) · [Guide d’intégration](Integration.md) · [Bilan de compétition](Bilan-competition-2026-2027.md)

## Organisation

Le catalogue contient six familles de sauts à quatre niveaux, l’Euler et huit autres figures. Les cartes des deux pirouettes sautées activent le réglage d’entrée des figures existantes. Le moteur travaille à 100 échantillons par seconde sur un squelette de 17 articulations partagé par les deux apparences. Les gestes sont des animations techniques originales. Les traces proviennent des contacts estimés sur les lames.

| Étape | Responsabilité |
|---|---|
| src/engine/rig.py | Repère, anatomie commune et fonctions de pose |
| src/engine/geometry.py et src/models/ | Géométries, poids de peau et patinoire |
| src/figures/ | Gestes de base |
| src/figures/sauts/ | Un module autonome par famille de sauts. moteur.py contient la mécanique commune, sans réglage de saut |
| src/figures/entrees.py | Entrée de chaque famille de sauts, montée à partir des pas du catalogue |
| config/sauts/ | Une fiche par saut, avec ses temps et ses retouches de geste |
| src/engine/membres.py | Géométrie des bras et des jambes, sans données de mouvement |
| src/engine/socle_pirouette.py | Entrée, appui et sortie communs aux pirouettes |
| src/engine/postures.py | Construction de la pose debout et des prises de patin à partir des tables de chaque figure |
| src/engine/carres.py | Appuis, bras et jambes communs aux pas et aux glisses |
| src/engine/assemblage.py | Raccord de deux poses, intégration d’une rotation et centre de masse |
| src/figures/gestes_spirale.py | Prises en Y et Biellmann propres aux spirales |
| config/sauts.json et outils/catalogue.py | Appuis, reprises et liste des sauts de chaque famille |
| config/pirouettes.json et outils/appuis_pirouettes.py | Tours tenus, vitesses, appuis symétriques et entrée depuis l’arrière |
| src/web/spins.js | Calcul des rotations et adaptation des contacts au pied choisi |
| src/engine/positions.py | Balayage de la jambe libre et flexion de la jambe d’appui dans le repère du patin |
| src/web/positions.js et positionEditor.js | Continuité de l’angle, durées des positions et édition dans une seule case |
| src/engine/footwork.py et src/web/footwork.js | Passage d’une lame à l’autre, maintien du sens de rotation et sortie sur le second pied |
| src/figures/envol.py et src/web/flying.js | Trajectoire de l’entrée sautée, appui à la réception et raccord à la première tenue |
| src/figures/cambree.py et src/web/variations.js | Cambrure, prise de lame et réutilisation des passages par la debout |
| src/engine/contacts.py | Estimation du contact de chaque lame |
| src/engine/transitions.py | Mesure des entrées et sorties puis calcul des liaisons |
| src/engine/reprises.py | Reprises courtes, pas vers l’Axel et trois après l’Euler |
| outils/build.py | Compilation Blender et vérification des raccords |
| generated/ | Données communes, modèles, figures et raccords séparés en JSON |
| src/web/path.js et pose.js | Placement du parcours puis interpolation des poses |
| src/web/placement.js et rinkEditor.js | Position de référence, courbures entre cases, plan interactif et marge aux bandes |
| src/web/scene.js, camera.js, traces.js, avatars.js | Rendu, caméras, sillons et changement de modèle |
| src/models/zones.py | Nom de chaque zone des modèles : peau, iris, cheveux, lèvres, bijoux |
| src/models/coiffures/, src/models/visage/ et config/tetes.json | Coiffures, barbes et lunettes, exportées séparément |
| src/web/tete.js | Déformation de la tête, couleurs et réunion des pièces |
| src/web/personnage.js | Éditeur, aperçu et enregistrement du personnage |
| src/web/hasard.js | Tirage au hasard d'un visage, des couleurs, des poils, de l'âge |
| src/web/implantations.js | Implantations des cheveux, formes de moustache et de barbe |
| src/web/physique.js et cheveux.js | Mouvement des cheveux : calcul seul, puis lien avec la lecture |
| src/web/tissu.js et jupe.js | Tissus : calcul seul, puis lien avec la lecture |
| src/web/tenue.js, ornements.js, tenues.js, generateur.js et atelierTenue.js | Pièces de tenue, tenues et kits de départ, générateur, onglet Tenue |
| src/web/finesse.js | Réglages fins, asymétrie, morceaux de visage, proportions d'enfant |
| src/web/cils.js | Formes de cils |
| src/web/maquillages.js | Maquillage : formes, matières, fiches prêtes et relecture des fichiers |
| src/web/maquillage.js, src/web/atelierMaquillage.js | Peinture des calques sur la peau, puis atelier |
| src/web/accessoires.js | Accessoires : catalogue, relecture des fichiers et modèles en volume |
| outils/corps.py, src/web/corpsReel.js, src/web/corpsRendu.js | Corps réaliste : fabrication, calcul de la forme et report des tenues, affichage |
| src/web/mains.js | Mains : articulations des doigts, gestes et mouvement |
| src/web/morphologie.js, src/web/atelierCorps.js | Forme du corps et adaptation des poses à chaque gabarit, puis onglet |
| src/web/parure.js, src/web/effetsGlace.js, src/web/atelierAccessoires.js | Pose et mouvement des accessoires, effets sur la glace, puis onglet |
| src/web/formes.js, src/web/iris.js | Formes typées (contour, nez, yeux, bouche, menton, oreilles, mâchoire, crâne), couleurs et motifs de l'iris |
| src/web/rides.js, src/web/marques.js | Âge, grains de beauté, cicatrices |
| src/web/vignettes.js | Images des choix dans l'éditeur |
| src/web/library.js et combos.js | Sélection des rotations et découpage des sauts dans une case |
| src/web/interface.js et startup.js | Commandes, chargement des données et programmes |
| outils/pack.py | Assemblage du lecteur autonome index.html |

## Partage des mouvements

Les 43 mouvements de base et leurs réglages utilisent 20 profils d’entrée et 17 profils de sortie. Le moteur génère donc 340 liaisons, dont huit prolongements courts sur une même carre. Les huit nouveaux profils de pas sont réutilisables en entrée et en sortie. Avant de partager un profil, la compilation compare les positions et les orientations de toutes les articulations dans le repère du patin porteur. Elle contrôle aussi le pied, la carre, le sens et la vitesse. Les anciennes fiches gardent leur identifiant, leurs données et leurs liaisons d’origine.

Les pirouettes [debout](../src/figures/debout.py) (`upright`) et [allongée](../src/figures/camel.py) (`camel`) partagent avec l’[assise](../src/figures/assise.py) (`sit`) les profils d’entrée et de sortie du [socle commun](../src/engine/socle_pirouette.py), déclarés dans la table `profiles` du [catalogue](../config/catalog.json). Chaque module calcule sa posture et sa vitesse de rotation. Un tour tenu dure 0,60 s en position debout et 0,90 s en allongée. Le décompte des trois tours exclut l’entrée et la sortie.

L’assise, la debout et l’allongée se modifient séparément. Une retouche de l’assise change aussi les passages qui y mènent et l’entrée sautée assise. Modifier le socle change toutes les pirouettes. La cambrée, la Biellmann, le Y et le I restent des variations de la debout, dont elles reprennent la pose de départ. Le I prolonge le Y et partage sa table. Le [test d’indépendance](../tests/independance.py) refuse tout autre lien entre deux figures.

Le [test des pirouettes](../tests/pirouettes.py) mesure les tours à partir de l’orientation du bassin et le centrage à partir du contact de la lame. Pour l’allongée, il compare aussi la hauteur du genou droit à celle de la hanche droite et contrôle l’alignement du buste et de la jambe en projection sur la glace.

### Réglages des pirouettes

Le [lecteur](../src/web/spins.js) prépare les deux raccourcis des pirouettes sautées puis calcule à la demande les variantes du programme. Il sépare l’approche, la tenue et la sortie. Les trois vitesses correspondent à 80 %, 100 % et 120 % de la cadence de chaque position. Pour une tenue personnalisée, le lecteur déroule l’angle du bassin, aligne deux poses consécutives avant de les interpoler et adapte la vitesse angulaire sur 0,18 s de part et d’autre de la tenue. Les durées sont arrondies au centième de seconde. La fenêtre de l’assise historique va de 3,66 à 5,63 s et contient quatre tours complets à 0,053 degré près.

Le profil `sitR` inverse les appuis, les rotations du squelette et les contacts par symétrie autour du plan YZ. La sortie se fait en arrière sur le pied gauche. Les deux approches depuis l’arrière durent 1,80 s. Leurs poses initiales correspondent à celles du Lutz à gauche et du boucle piqué à droite. Un demi-tour sur le pied porteur ramène la patineuse au début de la courbe avant. Les 20 nouvelles liaisons et les deux approches sont communes aux trois positions.

Dans une même case, `combos.js` essaie d’abord une reprise indexée par carre de réception et famille du prochain saut. Le découpage utilise la réception à 80 ms et le début de l’appel indiqué par `lead`. Les deux coupes peuvent se cumuler sur un élément intermédiaire. Les mouvements réutilisent les mêmes tableaux de poses et de contacts. Le placement dans la patinoire conserve la courbure des reprises courtes. Il peut ajuster les glisses ordinaires.

| Réception | Appel | Mouvement commun |
|---|---|---|
| RBO | T | Reprise sur le droit en 160 ms |
| RBO | Lo ou Eu | Jambe libre croisée et flexion sur le droit |
| LBI | S | Balayage de la jambe droite |
| LBI | F | Préparation du piqué droit |
| RBO | A | Pas vers le dehors avant gauche, séquence |
| LBI | A | Virage trois sur le pied gauche |

## Composition des cases

L’éditeur regroupe les figures, reconnaît les reprises entre sauts et peut réunir plusieurs positions dans une seule pirouette. Les quatre familles de cases prévues partagent le même personnage, les mêmes repères d’appui et le même moteur de déplacement.

| Case | Réglages | Continuité à préserver | État |
|---|---|---|---|
| Sauts | Famille, rotations, ordre des sauts, puis position des bras | Carre de réception et préparation de l’appel suivant | Combos disponibles, réglage des bras à ajouter |
| Pirouettes | Ordre, pied, tours et vitesse de chaque tenue, approche | Centre de rotation et orientation du corps pendant les changements | Transferts, entrées sautées, cambrée, Biellmann, Y, I et pirouette chorégraphique |
| Séquence de pas | Ordre des pas, pied, sens et carre | Vitesse et courbes d’entrée et de sortie | Dix cartes dont huit réglables. Suites libres et raccords de carre disponibles |
| Chorégraphie | Mouvements, durées des tenues et repères musicaux | Trajectoire et rythme entre les mouvements | Glisses, spirales, trois sauts chorégraphiques et repère visuel de ChSp. Case ChSq avec pas de liaison et lecture isolée |

**Principe de réutilisation.** Une case décrit une suite de gestes et leurs paramètres. Les raccords dépendent de l’appui et de la posture, ce qui évite de créer une animation par combinaison. Entre deux cases, le moteur conserve les liaisons ordinaires.

### Changement de position sur un pied

Le [générateur](../src/engine/positions.py) extrait le début et la fin de chaque tenue dans le repère du patin gauche. Une fonction commune produit les six passages orientés. Elle remonte de la cheville vers le bassin, fait passer la jambe libre par le côté et oriente les bras à partir des épaules. Les passages partagent les mêmes données quels que soient le pied, la vitesse, le nombre de tours ou l’ordre du programme.

Le [lecteur](../src/web/positions.js) garde l’entrée de la première position et la sortie de la dernière. Entre deux tenues, il mesure la vitesse angulaire de la lame aux deux extrémités, intègre sa variation et reporte l’angle obtenu sur la pose suivante, les contacts et la trajectoire de sortie. `holds` contient les intervalles comptés. `changes` couvre les changements pendant lesquels la rotation continue. La symétrie du pied de départ s’applique à toute la séquence.

### Transfert au cours de la rotation

Le [générateur des appuis](../src/engine/footwork.py) calcule la tenue sur le deuxième pied dans le même sens. Il replace le patin sur son cercle de 41 mm de rayon et corrige les orientations du tibia et de la cuisse à longueur constante. Les bras s’ouvrent et le genou se fléchit pour le passage. Dans le modèle, la nouvelle lame se pose à 0,21 s de la phase commune et la première se soulève après 0,25 s. Ces durées sont des choix d’animation.

Chaque position fournit une approche et une reprise. Un passage commun relie les deux, y compris dans le sens inverse. Le [lecteur](../src/web/footwork.js) raccorde les vitesses de rotation mesurées avant et après le transfert. Le champ `changes[].transfer` contient les pieds concernés et les bornes du double appui. Le lecteur les utilise pour la pause **↔**. Si la dernière tenue est sur le second appui, la patineuse ouvre les bras et sort sur ce pied en retrouvant le profil de sortie existant. Les 108 liaisons antérieures à l’ajout des pas restent inchangées.

Les [abréviations du système ISU 2026-2027](https://www.eislauf-union.de/files/users/997/Elemente-Liste2026_27.pdf#page=1) servent à nommer les changements de pied en assise (`CSSp`), allongée (`CCSp`), debout (`CUSp`) et en combinaison (`CCoSp`). Le studio permet de tester librement des enchaînements sans attribuer de niveau ni de note.

### Entrées sautées

Le [générateur d’envol](../src/figures/envol.py) part de l’appui du socle commun. Il déplace le centre de masse estimé des segments suivant une parabole en vol. La vitesse horizontale reste constante entre les deux contacts. Les durées, la hauteur et le partage des masses sont des paramètres pédagogiques. L’assise se reçoit sur la lame d’appel. L’allongée se reçoit sur l’autre lame et démarre sa rotation sur le deuxième appui. Les deux gestes sont reflétés pour l’autre sens.

Le [montage](../src/web/flying.js) ajoute exactement une entrée avant la première tenue. Il rejoint la cadence demandée sur les 24 derniers centièmes de la stabilisation. La position et la durée du vol restent identiques pour les huit nombres de tours et les trois vitesses. Le profil de liaison suit le pied d’appel, même si le premier appui tenu est différent. Le séparateur de changement de pied reste réservé au transfert entre deux tenues.

Le [manuel technique ISU 2026-2027, pages 15 et 19](https://s3.us-east-2.amazonaws.com/sidearm.nextgen.sites/usafs.sidearmsports.com/documents/2026/7/23/TP-HandbookSingles-26-27-15-July-2026.pdf#page=15) décrit le départ sauté et la position de réception. Le [manuel des entraîneurs de la PSA](https://pnmresources.s3.amazonaws.com/pID-677/topic-322877/CoachesManual_2018_5.20update%20%281%29.pdf#page=61) et [l’explication de Bobbe Shire](https://icoachskating.com/fixing-a-flying-sit-spin-take-off-and-tuck-bobbe-shire/) ont servi de repères pour le balayage et la flexion en vol. Le lecteur ne valide pas les critères d’une entrée difficile.

### Variations debout et prise de lame

Les chemins de [pirouettes.json](../config/pirouettes.json) partent de la pose debout. La cambrée emprunte `arch`, la Biellmann emprunte `arch` puis `lift`. Le [lecteur](../src/web/variations.js) écarte leur partie commune pour passer directement de l’une à l’autre. Vers une autre famille, il suit le chemin en sens inverse et utilise le passage déjà prévu depuis la debout. Les mêmes séquences locales existent sur le second appui. Leur assemblage conserve la vitesse angulaire à chaque extrémité.

Dans [cambree.py](../src/figures/cambree.py), les poignets sont résolus à partir de deux points de la lame. La main du côté libre prend le patin, puis celle du côté porteur la rejoint. La sortie parcourt le geste en sens inverse. [scene.js](../src/web/scene.js) courbe les doigts autour du fer pendant ces intervalles, sur le modèle et son reflet. Cette courbure visuelle utilise les deux os des mains existants. La mesure de contact porte sur les repères des paumes. Les doigts ne disposent pas de capteurs de collision individuels.

Pour l’exemple en huit tours puis trois, voir les [repères sur la cambrée et la Biellmann dans le manuel ISU](https://s3.us-east-2.amazonaws.com/sidearm.nextgen.sites/usafs.sidearmsports.com/documents/2026/7/23/TP-HandbookSingles-26-27-15-July-2026.pdf#page=15). Les deux variations restent dans la famille debout. Le nombre de tours du studio est libre.

### Prise de la bottine en Y et en I

Les positions de [extensions.py](../src/figures/extensions.py) partent du même point de la debout. Le passage `side` lève la jambe sur le côté en 176 centièmes. Le passage `vertical` l’amène en avant, près de la verticale, en 112 centièmes. Les références visuelles viennent du [guide des variations de pirouette](https://gofigureskating.com/skills/spins/figure-skating-spin-variations/). Les durées et les angles sont des choix d’animation du studio.

En Y, une paume rejoint la bottine au-dessus de la cheville. En I, la seconde rejoint le côté opposé. Les deux cibles suivent la partie souple du patin dans le repère du tibia. Le coude rejoint le poignet par cinématique inverse. Les [tests du lecteur](../tests/extensions.cjs) mesurent l’écart entre les repères pendant toute la prise, y compris au retour. Pour Y → I → Y sur le même pied, la main du côté libre ne lâche le patin qu’à la fin de la série. Un changement d’appui impose d’abord de le lâcher.

### Pirouette chorégraphique

[Choreo.js](../src/web/choreo.js) applique les gestes à une copie de la pirouette assemblée. Une rotation autour de l’épaule entraîne le coude et le poignet. Une seconde rotation autour du coude décale l’avant-bras. Les os de la main en prise et les traces des lames conservent leurs données. Le mouvement revient à sa pose d’origine avant la sortie ou le changement suivant.

Chaque pirouette porte un temps fort. Le calcul part du milieu du tour désigné et s’arrondit au centième le plus proche. La position dans le programme vient ensuite du début du mouvement, y compris dans une case de combo. Les autres gestes atteignent leur amplitude maximale au milieu de leur tenue. La vitesse de lecture ne change ni les poses ni le temps enregistré. Le repère indique un moment à synchroniser avec de la musique lors de l’étape 8.

## Pas et retournements

[Pas.py](../src/figures/pas.py) calcule la trajectoire dans le plan de la glace à 400 Hz. Les positions des articulations et les contacts des lames sont exportés à 100 Hz. Pendant un pivot sur un pied, la composante longitudinale de la vitesse s’inverse sous le patin. La trajectoire du bassin est raccordée par interpolation d’Hermite. Le sens de la première courbe dépend du pied, de la marche avant ou arrière et de la carre.

Le trois et l’accolade changent de carre sur une seule courbe. Le rocker et le contre-rocker passent sur un autre lobe en conservant la nature de la carre. Le signe du pivot distingue les deux mouvements de chaque paire. Le choctaw et le mohawk utilisent deux orientations de patins opposées au transfert. La prise de carre du second patin détermine si la courbe s’inverse. Pour les définitions et le croisement de la boucle, voir le [glossaire technique ISU, p. 87 à 89](https://isu-d8g8b4b7ece7aphs.a03.azurefd.net/isudamcontainer/uploads/images/isustatutes/documents/2024_Special_Regs_SyS_Techn_Rules_final.pdf#page=88). Les durées, angles, codes abrégés et placements proposés sont des choix d’animation du studio.

### Croisements et appuis alternés

[croises.py](../src/figures/croises.py) partage avec [pas.py](../src/figures/pas.py) la géométrie des lames, les poses de glisse et le calcul des articulations de [carres.py](../src/engine/carres.py). Les courbes circulaires sont calculées directement à l’instant demandé. Le corps reste articulé sur le squelette commun.

| Mouvement | Départ gauche avant | Mesure contrôlée |
|---|---|---|
| Croisé | LFO → RFI → LFO | Passage devant, poussée puis retour du premier pied. En marche arrière, le pied extérieur glisse en C avant le croisement. |
| Cross roll | LFO → RFO | Changement de pied et de côté de courbure. L’angle entre les patins atteint 69° au transfert. La position des chevilles est contrôlée par rapport à la ligne des hanches. |
| Pointes | LFO → D, G, D, G, D → LFO | Cinq contacts de pointe fixes, un nouvel appui toutes les 0,26 s. Chaque transfert se fait par un double appui. |

Les durées, l’angle du cross roll et le nombre de pointes sont des choix pour la visualisation. Le [glossaire ISU 2026, page 37](https://isudam.blob.core.windows.net/isudamcontainer/2026-SYS-Sports-Rules-FINAL-20260511-as-of-1-June-2026-1780065543-2454.pdf#page=37) décrit le croisement devant ou derrière et l’alternance sur les pointes. Les [explications de Go Figure Skating](https://gofigureskating.com/crossovers-figure-skating/) détaillent la poussée et le retour du pied en avant et en arrière. Le [manuel ISU du simple 2026-2027, page 9](https://s3.us-east-2.amazonaws.com/sidearm.nextgen.sites/usafs.sidearmsports.com/documents/2026/7/23/TP-HandbookSingles-26-27-15-July-2026.pdf#page=9) décrit la place des pas dans une séquence.

### Huit profils de carre

Les codes de profil suivent la forme `pasLFO` ou `pasRBI`. La pose en bout de trajectoire est commune à toutes les figures sur une même carre. [appuis_pas.py](../outils/appuis_pas.py) vérifie la vitesse et la posture normalisée. Les entrées autorisées sur pied gauche sont calculées dans Blender. Les entrées sur le pied droit viennent d’une réflexion spatiale, avec permutation des os et des deux traces, par [steps.js](../src/web/steps.js). Le même squelette sert aux deux apparences.

Les deux pas adjacents dont les carres coïncident sont reliés par un arc de 18 centièmes. Le placement automatique du programme conserve sa courbure. Les autres cas utilisent les profils ordinaires de glisse, de retournement, de changement de carre ou d’appui. L’éditeur propage la nouvelle carre jusqu’au premier raccord volontairement différent. Si une famille impose une entrée extérieure, la propagation s’arrête aussi devant une carre intérieure incompatible. Lors de l’ajout, le pied et le sens sont conservés et une liaison reprend la carre extérieure. Les changements de pied des pirouettes et les reprises de saut restent indépendants.

[stepStudy.js](../src/web/stepStudy.js) projette les contacts du lecteur dans un repère local orienté du départ vers l’arrivée. Le zoom isole la partie centrale du geste. La flèche utilise l’orientation du patin en appui et tient compte du placement de la figure dans le programme.

### Trois et twizzle réglables

[suite.py](../src/figures/suite.py) définit `threeEdge` et `twEdge`. Les programmes historiques utilisent toujours `three` et `tw`. Le nouveau trois suit une courbe dont la vitesse longitudinale s’inverse au sommet. Le bassin traverse ce sommet sur une interpolation d’Hermite. Le twizzle se déplace sur une tangente entre deux arcs. La rotation monte progressivement à 600° par seconde. Elle ralentit seulement à la sortie. À chaque tour supplémentaire, la durée augmente de 0,60 s.

Le [compilateur de pas](../outils/appuis_pas.py) ajoute les variantes à la table `library.steps`. Un miroir échange les deux jambes, les contacts de lame et les noms de carres. `twEdge` et `twEdge:RBI` demandent trois tours sur leurs entrées respectives. Les autres nombres s’écrivent par exemple `twEdge:LFO:1`, `twEdge:RBI:2` et `twEdge:LBI:4`. La carte reste unique dans le sélecteur. Le nombre de tours survit à la propagation d’une nouvelle carre.

### Séquence de pas et plan de piste

[course.js](../src/web/course.js) extrait uniquement les sous-figures d’une case et les liaisons internes. Il reprend le placement de l’intégralité du programme, y compris en aperçu. Le tracé correspond au bassin projeté sur la glace à 100 Hz. La vue locale du pas continue d’utiliser directement les lames. L’étendue longitudinale est la différence entre le maximum et le minimum de Y. La largeur utilise X. Le fond de piste mesure 54 m par 30 m avant l’éventuel agrandissement du lecteur. Les dimensions affichées tiennent compte de cet agrandissement.

Les vingt premiers départs sont numérotés sur le plan. La liste donne accès à tous les pas. Dans l’éditeur, un clic rejoint les réglages du pas. Dans le lecteur, il place le curseur au milieu du pas. Les marques servent au repérage et ne constituent pas une validation de compétition.

## Glisses sur deux pieds

[glisses.py](../src/figures/glisses.py) pose la lame avant et oriente l’autre en sens inverse. L’ouverture des hanches précède le second contact. La flexion et l’extension se règlent ensuite par la hauteur du bassin. Les deux appuis restent solidaires des articulations de la patineuse et gardent la géométrie des patins existants.

- Pour le grand aigle, le centre et le rayon sont identiques pour les deux traces. La seconde lame suit la première sur le même arc. Le Besti squat garde ces appuis avec une flexion des deux genoux vers l’extérieur.
- Pour l’Ina Bauer, les cercles sont concentriques. Leurs rayons diffèrent de 48,5 cm. La hauteur du bassin dépend de la distance à la cheville arrière pour laisser cette jambe presque tendue. La variante cambrée modifie le buste et la tête en conservant les contacts.
- Chaque patin est tangent à sa courbe. Pendant la tenue, le déplacement de toute la pose est une rotation rigide autour du centre des arcs. Le lecteur conserve l’angle parcouru, y compris au-delà de 180°.

Les [définitions de l’ISU, p. 40](https://isudam.blob.core.windows.net/isudamcontainer/2026-SYS-Sports-Rules-FINAL-20260511-as-of-1-June-2026-1780065543-2454.pdf#page=40) servent de repère pour les tracés du grand aigle et de l’Ina Bauer. La [description du Besti squat](https://en.wikipedia.org/wiki/Besti_squat) précise la flexion, les cuisses horizontales et le maintien du buste. Les angles, les durées, l’écart des rayons et les gestes de bras sont des choix d’animation.

[appuis_glisses.py](../outils/appuis_glisses.py) contrôle les entrées et sorties avec les profils de pas existants. Trois clips de base et cinq variantes servent aux deux modèles. [glides.js](../src/web/glides.js) applique le miroir et règle la durée sur demande. Le réglage conserve les deux secondes d’entrée et les deux secondes de sortie et transforme la pose, les deux marques de contact et le point de raccord final dans le même repère. Le pas suivant récupère la carre quand elle est compatible.

## Glisses basses

[basses.py](../src/figures/basses.py) utilise le même squelette et les huit profils de pas existants. L’animation de référence dure 7 s. La pose tenue entre 2 et 5 s est transportée sur un cercle de rayon constant. Le signe de la vitesse angulaire dépend du pied, du sens de déplacement et de la carre. Ce choix rend possible une entrée arrière et un miroir sans reconstruire les liaisons.

- **Hydroblading.** Le bassin descend, les épaules vont vers l’intérieur de la courbe et la jambe libre sort du cercle. Le [règlement de patinage synchronisé de l’ISU, p. 40](https://isudam.blob.core.windows.net/isudamcontainer/2026-SYS-Sports-Rules-FINAL-20260511-as-of-1-June-2026-1780065543-2454.pdf#page=40) décrit cette géométrie. Le studio présente une variante sur la carre arrière intérieure avec la main libre au-dessus de la glace.
- **Fente.** La jambe arrière s’ouvre et son patin se couche sur le flanc intérieur. La lame reste au-dessus de la glace. Voir le [guide des entraîneurs de Special Olympics, p. 85](https://media.specialolympics.org/resources/sports-essentials/coaching-guides/Sports-Essentials-Figure-Skating-Coaching-Guide-2021-v2.pdf#page=85).
- **Glissade sur les genoux.** Le [manuel technique individuel de l’ISU, p. 12](https://s3.us-east-2.amazonaws.com/sidearm.nextgen.sites/usafs.sidearmsports.com/documents/2026/7/23/TP-HandbookSingles-26-27-15-July-2026.pdf#page=12) inclut les mouvements sur un ou deux genoux dans la séquence chorégraphique. Le changement de contact, les bras en V et la durée sont des choix d’animation. Le studio ne juge pas la séquence.

Les relevés des deux lames restent disponibles dans le fichier de poses. Pour la fente et les genoux, `contactZ` transmet la hauteur du centre de la cheville ou du genou à l’instant du contact. Le seuil dépend du modèle en mètres. [path.js](../src/web/path.js) applique une tolérance de 0,7 mm aux articulations après projection. Le lecteur distingue la lame, le cuir et le genou. Les tracés de [la glace](../src/web/traces.js) et du [schéma](../src/web/stepStudy.js) interrompent la ligne entre deux surfaces différentes. Le contrôle de compilation impose en permanence au moins une lame ou un genou sur la glace pendant la glissade.

## Spirales en déplacement

[spirales.py](../src/figures/spirales.py) construit le mouvement dans le repère du patin porteur. Les trois spirales conservent leur carre de l’entrée à la sortie. Le rayon est celui des pas de base. Le lecteur transporte sur la courbe la pose entre 2 et 5 secondes, pendant la durée choisie. Les 12 références sur le pied gauche, leurs miroirs sur le droit et les neuf durées donnent 216 réglages. Aucune nouvelle liaison entre paires de figures n’est nécessaire.

- La Charlotte coordonne la bascule du bassin, l’extension arrière de la jambe libre et le rapprochement des mains vers le tibia. Les doigts gardent une marge au-dessus de la glace.
- Pour la spirale en Y, un repli latéral précède la montée du genou. La prise de la bottine a sa propre table dans [gestes_spirale.py](../src/figures/gestes_spirale.py). La main arrive à 1,03 s.
- La Biellmann a aussi sa propre table, distincte de celle de la pirouette. La première main rejoint la lame à 0,99 s et la seconde à 1,57 s. Les mains relâchent la lame dans l’ordre inverse.

Le [guide international de danse solo de l’ISU, p. 23 et 24](https://isu-d8g8b4b7ece7aphs.a03.azurefd.net/isudamcontainer/CMS/Fansite/Figure-Skating/2025-2026/Events/Solo-Ice-Dance/Documents/Updated-2025-2026-International-Solo-Ice-Dance-Levels-Final-Version-3-1-PDF-1756289545-8053.pdf#page=23) illustre la Charlotte et les spirales avec prise. Les angles, les durées et les placements des mains sont des choix d’animation pour l’étude du mouvement. Le lecteur ne valide aucun niveau de compétition.

## Sauts chorégraphiques

Le module `src/figures/aeriens.py` produit trois mouvements du squelette commun. Chaque mouvement se raccorde aux profils de pas existants. Un groupe de ces sauts reste un combo éditable avec ses liaisons de glisse. Les reprises directes telles que 3Lz + 3T gardent leur fonctionnement.

| Mouvement | Appuis pour une rotation à gauche | Vol | Repère visuel |
| --- | --- | --- | --- |
| Saut écart | LBI → piqué droit → pointe gauche → RFO | 1,84 à 2,38 s | Jambes ouvertes vers l’avant et l’arrière à 2,11 s |
| Saut russe | LBI → piqué droit → pointe gauche → RFO | 1,84 à 2,38 s | Ouverture latérale à 2,11 s |
| Butterfly | LFO → RBO | 1,84 à 2,30 s | Passage presque horizontal, ciseaux en deux temps à 1,96 et 2,18 s |

Les deux écarts reprennent l’impulsion du demi-flip et le transfert décrit par [Amy Brolsma chez iCoachSkating](https://icoachskating.com/split-jumps-basics-and-variations-amy-brolsma/). Dans le studio, la lame droite reprend la glisse vers 2,48 s. Le butterfly se termine en glisse arrière sur le pied droit. Pour le passage horizontal et l’action des jambes, voir [Charyl Brusch chez iCoachSkating](https://icoachskating.com/figure-skating-flying-spin-the-butterfly-charyl-brusch/) et la [définition du butterfly dans le règlement ISU de patinage synchronisé 2026, p. 37](https://isudam.blob.core.windows.net/isudamcontainer/2026-SYS-Sports-Rules-FINAL-20260511-as-of-1-June-2026-1780065543-2454.pdf#page=37). Les durées et les hauteurs sont des choix d’animation.

Pendant le vol, le générateur impose une trajectoire balistique au centre de masse estimé par pondération des segments, avec une accélération verticale de −9,81 m/s². Dans `src/web/aerials.js`, le lecteur recalcule ce centre depuis les poses échantillonnées toutes les 10 ms. La courbe donne la montée depuis l’appel et la portée entre le dernier et le premier appui. Ces estimations servent à examiner le mouvement. Elles ne constituent ni des mesures sur une athlète ni des critères de notation.

## Séquence chorégraphique · ChSq

La [communication ISU 2788, règle 612, p. 6](https://s3.us-east-2.amazonaws.com/sidearm.nextgen.sites/usafs.sidearmsports.com/documents/2026/5/26/ISU_2788-SP-LevelsandGOE-2026-Updated-MAY-19_with_notes.pdf#page=6) distingue les mouvements chorégraphiques des pas et retournements de liaison. Elle prévoit au moins deux mouvements différents, en relation avec la musique. Elle cite aussi les pirouettes et des sauts jusqu’à deux tours.

Cette première version propose treize bases, dont l’arabesque, les neuf glisses réglables et les trois sauts chorégraphiques. Les pirouettes et les sauts à rotations réglables restent accessibles dans des cases voisines ou dans un combo libre. La vérification utilise les identifiants des bases. Changer de pied ou de durée ne transforme donc pas deux grands aigles en deux mouvements différents. Le lecteur ne juge ni l’interprétation musicale ni la validité en compétition.

- `src/web/chSequence.js` gère les mouvements, les raccords et la barre temporelle. Chaque pas inséré part de la carre précédente. Les propositions qui rejoignent aussi l’entrée suivante sont affichées en premier. La durée inclut toutes les poses, avec une seule image partagée à chaque jonction. Le calcul du temps de liaison inclut les pas explicites et les raccords automatiques.
- `cellMoves` donne au moteur la liste ordonnée de la case. Le placement et les raccords utilisent les mêmes profils que le combo libre. L’arabesque conserve son profil propre et sa tenue d’origine. Les 340 raccords, les modèles et les gestes de base restent inchangés.
- `course.js` calcule le trajet dans le programme complet. Les temps des boutons partent du début de la case. En édition, ils renvoient à la ligne choisie. En lecture, ils placent le curseur au milieu du geste ou au sommet du saut. **Revoir** s’arrête à la dernière image précédant la liaison externe.

## Forme de la tête

La tête suit un seul os. Sa forme peut donc changer sans toucher aux animations. Chaque curseur est une fonction de déplacement continue, appliquée à tous les points de la tête. Yeux, sourcils, oreilles, cheveux, barbe et lunettes suivent donc le visage. Les curseurs s’additionnent : quand l’un bouge, seule sa part est recalculée. Sans réglage, les données de Lagon et Grenat restent identiques.

Le fichier d’un programme peut contenir un champ `personnage`, facultatif. Une valeur inconnue est écartée à la lecture. Le [test de la tête](../tests/tete.cjs) contrôle l’absence de repli de la peau et les assemblages.

## Placement du programme sur la piste

Le placement automatique de `path.js` reste la référence. Dans `placement.js`, chaque mouvement et chaque liaison interne conserve son alignement relatif dans sa case. La courbure des raccords entre cases peut varier dans les limites du calculateur d’origine. Un raccord court sur la même carre reste fixe. Le passage direct entre deux sauts reste interne au combo.

`anchoredRoute` assemble les segments dans leur ordre d’origine, puis applique la même rotation et la même translation au trajet pour faire coïncider le patin d’entrée de la case choisie avec la cible. Aucune durée ne change. `followEntry` teste indépendamment les deux raccords voisins et affine la courbure en minimisant les écarts de position et de cap des entrées voisines. Les autres cases suivent le mouvement. Il n’y a pas de verrouillage simultané de plusieurs entrées.

Le plan reprend la taille de la piste calculée pour le programme automatique, avec une base de 54 × 30 m et un rayon de 7 m dans les angles. Cette taille reste fixe pendant les réglages. La trajectoire du bassin et les positions des patins sont échantillonnées tous les 50 ms et aux extrémités. Le minimum des distances signées aux bords sert à afficher la zone de vigilance de 2 m et à bloquer les placements avec moins de 0,65 m de marge. Cette approximation ne couvre pas les mains ni le volume complet du personnage.

## Programmes enregistrés

Le format JSON version 2 encode chaque case simple par un identifiant et chaque groupe par une liste. Le programme `{"version":2,"figures":[["3F","Eu","3S"],"sit"]}` contient deux cases. Une combinaison reste une liste d’éléments de base. Les identifiants historiques `lutz`, `triple` et `toe` correspondent à 2Lz, 3Lz et 3T. Le lecteur traduit l’ancienne case `combo` en groupe 3Lz + 3T.

Le [manuel technique ISU 2026-2027, pages 28 et 29](https://isu-d8g8b4b7ece7aphs.a03.azurefd.net/isudamcontainer/CMS/Corporate-Site/Sports-Rules/Figure-Skating-Rules/Handbooks-Single-%26-Pair-Skating/TP-HandbookSingles-26-27-15-July-2026-1784641784-3364.pdf#page=28) décrit l’Euler de liaison, le trois après l’Euler et le pas direct vers un Axel. Le studio illustre ces passages et laisse libres la longueur et la composition des cases.

La combinaison de référence apparaît dans le [protocole féminin de la finale du Grand Prix 2026](https://www.isuresults.com/results/season2627/gpf2026/FSKWSINGLES-----------FNL-000100--_JudgesDetailsperSkater.pdf).

La version 3 ajoute les réglages de pirouette simple. L’identifiant `camel:D:5:120:back` représente une allongée sur le pied droit, cinq tours à 120 % avec approche arrière. Les programmes sans réglage spécial sont enregistrés en version 2.

La version 4 utilise par exemple `CoSp:G:front:camel-3-100,sit-3-100,upright-3-100` pour une pirouette combinée sur le pied gauche. Chaque position indique sa figure de base, ses tours et sa vitesse en pourcentage. Cette chaîne peut aussi être placée entre d’autres figures dans un groupe. Les tableaux historiques de plusieurs figures conservent leurs liaisons. Une position compte pour une unité dans la limite de 80 éléments.

La version 5 ajoute le séparateur `/` entre les deux appuis. L’[exemple de référence](../programmes/Douze%20tours.json) est enregistré sous la forme `CCoSp:G:front:camel-3-100,sit-3-100/sit-3-100,upright-3-100`. La virgule change la position en conservant l’appui. Le séparateur `/` change l’appui même si la position se répète. Les codes, les plages et les répétitions sont contrôlés avant la lecture. Les versions 1 à 4 restent lisibles.

La version 6 ajoute `fly`. Dans `camel:D:6:100:fly`, D désigne le pied droit à la réception. L’appel est sur le gauche. Une entrée sautée sur une combinaison ajoute F au code, comme dans `FCCoSp:D:fly:camel-3-100,sit-3-100/upright-3-100`. La première tenue doit être une assise ou une allongée.

La version 7 ajoute `layback` et `biellmann`. Dans `LSp:G:front:layback-8-100,biellmann-3-100`, la virgule préserve la lame gauche. Le mode combo accepte aussi ces codes entre deux éléments différents. Le lecteur enregistre chaque programme dans la version requise par ses figures et conserve la lecture des versions précédentes.

La version 8 ajoute `yspin`, `ispin` et le préfixe `ChSp`. Une [pirouette chorégraphique](../programmes/Pirouette%20chor%C3%A9graphique.json) peut contenir une seule tenue. La forme `ChSp:G:front:yspin-3-100-wave-2,ispin-3-100-base-0,upright-3-100-open-0` ajoute deux champs par position. Le premier choisit le geste (`base`, `open`, `wave` ou `reach`). Le second vaut zéro, sauf sur la ligne qui porte le temps fort. Il désigne alors un tour de 1 au nombre de tours de la ligne. Les prises à deux mains n’acceptent que `base`. Les autres pirouettes gardent leur format habituel.

La version 9 accepte les pas seuls ou dans un tableau de combo. Un identifiant nu comme `rocker` désigne le dehors avant gauche. Un suffixe comme `counter:LBO` précise l’entrée. La sortie se déduit de la famille. Le lecteur garde la liste ordonnée des identifiants, par exemple `["rocker", "counter:LBO", "loop"]`. Cette suite se joue sur la lame gauche pendant 12,18 s. Les versions 1 à 8 restent lisibles.

La version 10 est utilisée dès qu’une case contient un croisé, un cross roll ou des pas sur les pointes. Par exemple, `["cross:LBO", "roll:LBO", "toesteps:RBO"]` se joue en arrière. L’import refuse les entrées intérieures d’un croisé ou d’un cross roll. Le lecteur accepte toujours les fichiers de version 9. Les [tests de croisements](../tests/croises.cjs) couvrent les 16 réglages supplémentaires et les raccords avec les pas existants.

La version 11 conserve une séquence sous la forme `{"type":"StSq","steps":["threeEdge","twEdge:LBI:2"]}`. Un tableau simple conserve son statut de passage libre. Il faut au moins deux pas réglables pour créer une case StSq dans l’éditeur. Cette limite est propre au studio. Le moteur développe la liste avant le placement et compte chaque pas dans la limite de 80 figures. Le changement de format ne touche pas les projets existants. Voir les [contrôles sur la séquence](../tests/suite.cjs).

La version 12 ajoute les glisses. Les codes `eagle`, `bauer` et `besti` désignent une tenue de 3 s en dehors avant gauche. Un autre réglage s’écrit `eagle:RFI:2.5` ou `bauer:LFO:3:arch`. Les valeurs admises vont de 1 à 5 s par demi-seconde. Seule l’Ina Bauer accepte le suffixe `arch`. Une glisse peut être seule ou dans un tableau de combo. Les fichiers de versions 1 à 11 gardent leur fonctionnement.

La version 13 ajoute `hydro` (LBI), `lunge` et `slide` (LFO). La durée par défaut est de 3 s. `hydro:RBI:2.5` sélectionne le pied droit. `slide:RFI:4:double` pose les deux genoux, le gauche en premier. La variante à deux genoux est un réglage de la glissade. Le [programme d’exemple](../programmes/Glisses%20basses.json) enregistre les cinq mouvements de la case dans leur ordre de lecture. L’import conserve les formats 1 à 12.

La version 14 ajoute `charlotte`, `yspiral` et `bspiral` avec une tenue de 3 s sur une carre avant extérieure gauche. Par exemple, `bspiral:RBI:4` décrit une spirale Biellmann tenue 4 s sur la carre arrière intérieure droite. Ces figures peuvent être isolées ou réunies dans une case de combo. Les projets antérieurs conservent leur format lors de l’enregistrement si on n’y ajoute aucune spirale.

La version 15 est utilisée dès qu’un programme contient `split`, `russian` ou `butterfly`, seuls ou en combo. Les clés miroir sont `split:RBI`, `russian:RBI` et `butterfly:RFO`. Le lecteur réfléchit les poses, les contacts de lame et les profils d’entrée et de sortie avec le même squelette. Les figures aériennes restent exclues des suites de pas StSq.

La version 16 ajoute `{"type":"ChSq","moves":["yspiral:LFO:2.5","threeEdge","split","bauer:RFO:2.5:arch"]}`. La première et la dernière ligne doivent être des mouvements. Les pas réglables peuvent s’intercaler. La limite globale de 80 figures s’applique aux lignes après développement. Sans ChSq, le lecteur sélectionne encore la version la plus ancienne compatible avec les gestes présents.

La version 17 ajoute `placement` au programme lorsqu’un placement manuel est actif. Exemple pour trois cases, `{"anchor":1,"x":4,"y":-4,"angle":-162,"bends":[2.6,-38]}`. L’indice de la case de référence commence à zéro. Le moteur utilise ses coordonnées monde en mètres et un cap en degrés. Le plan affiche l’horizontale y, la verticale −x et le cap 180° − angle ramené entre −180° et 180°. La liste contient une courbure en degrés par intervalle entre cases. Le calcul limite les valeurs selon la durée des liaisons. Le mode automatique réutilise le format antérieur compatible. L’historique garde ensemble figures et placement.
