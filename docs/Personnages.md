# Personnaliser son personnage

24 décembre 2026. **La tête, les accessoires et les réglages du corps sont faits.** Un corps plus réaliste et les vêtements restent à réaliser. La première partie explique l'éditeur, la seconde est l'étude de départ.

## Essai : la tête réaliste

![En haut à gauche l’ancienne tête, puis la nouvelle avec plusieurs réglages](images/visage-realiste.jpg)

Dans **Personnage › Visage**, choisissez **Tête réaliste** ou **Ancienne tête**. La tête réaliste a 30 curseurs de forme et 53 réglages fins, les couleurs de peau, yeux, cheveux, sourcils et lèvres, et trois onglets : **Cheveux**, **Barbe**, **Peau et âge**. Elle suit le même os : les animations ne changent pas.

| Élément | Fichier |
|---|---|
| Fabrication à partir du modèle de Google | `outils/visage.py` |
| Peau, yeux, cheveux, ombres | `src/web/visage.js` |
| Données et licence | `vendor/gnm/` |
| Coiffures, barbes et sourcils | `src/models/meches/`, un fichier par coiffure, listés dans `config/meches.json` |
| Outils communs aux mèches | `src/models/meches/atelier.py`, `outils/coiffer.py` |
| Implantations des cheveux, formes de moustache et de barbe | `src/web/implantations.js` |
| Réglages fins, asymétrie, morceaux, enfance | `src/web/finesse.js` |
| Formes de cils | `src/web/cils.js` |
| Formes, matières et maquillages prêts | `src/web/maquillages.js` |
| Peinture du maquillage, atelier | `src/web/maquillage.js`, `src/web/atelierMaquillage.js` |
| Accessoires : catalogue et modèles | `src/web/accessoires.js` |
| Accessoires : pose sur la tête et les patins, effets sur la glace, onglet | `src/web/parure.js`, `src/web/effetsGlace.js`, `src/web/atelierAccessoires.js` |
| Corps : réglages, déformation, adaptation des poses | `src/web/morphologie.js` |
| Corps : silhouettes, onglet, aperçu en pied | `src/web/atelierCorps.js` |
| Formes typées : contour, nez, yeux, bouche, menton, oreilles, mâchoire, crâne | `src/web/formes.js` |
| Motifs et mélanges de l'iris | `src/web/iris.js` |
| Mouvement des cheveux : calcul, puis lien avec la lecture | `src/web/physique.js`, `src/web/cheveux.js` |
| Jupe en tissu : calcul, puis lien avec la lecture | `src/web/tissu.js`, `src/web/jupe.js` |
| Rides et effets de l'âge | `src/web/rides.js` |
| Cicatrices | `src/web/marques.js` |
| Vignettes de l'éditeur | `src/web/vignettes.js` |
| Contrôles | `tests/visage.cjs` |

### Visages de départ

![Les douze visages de départ, en forme seule](images/visages-depart.jpg)

Douze visages à choisir sur image, sans homme ni femme. Ce sont de vraies identités du modèle de Google, pas des variantes d'un même visage : 60 composantes, soit 98,7 % des différences entre têtes, rangées dans `vendor/gnm/identites.json`. Les vignettes et l'onglet **Forme** montrent la **forme seule** : tête chauve, sans poils ni couleurs. Le bouton **Forme seule** de l'aperçu remet les cheveux et les couleurs. Les curseurs s'ajoutent au visage choisi. Les yeux gardent une ouverture minimale. Pour ajouter un visage : une ligne de 60 nombres dans `config/visages.json`, puis `outils/pack.py`. Un personnage exporté contient ses 60 nombres sous le nom `melange`.

### Morceaux, réglages fins et asymétrie

![Le choix par morceaux dans l’onglet Forme](images/morceaux.jpg)

**Morceau par morceau** : la forme du visage a ses propres vignettes ; yeux, nez, bouche, mâchoire, menton, oreilles, crâne et front se prennent chacun sur un des douze visages. Un point signale un morceau changé, **Le mien** l'enlève. Le morceau est posé là où le visage en cours l'attend, avec des bords fondus. Il est enregistré sous le nom `morceaux`.

Les groupes **· détails** affinent yeux, nez, bouche, joues, menton et oreilles : pli et chute de la paupière, coins des yeux, bout du nez, narines, arc de Cupidon, coins de la bouche, fossette… **Sourcils** règle hauteur, courbe, pente et écartement. **Asymétrie** agit sur un seul sens : nez dévié, sourcil plus haut, sourire en coin, mâchoire décalée. Le mode au hasard en ajoute un peu, car aucun visage n'est parfaitement symétrique.

Pour ajouter un réglage fin : une ligne dans `finesse.js` (centre, étendue et déplacement en millimètres), puis `outils/pack.py`. Rien à refabriquer.

### Formes typées

![Les vingt formes de visage](images/contours.jpg)

![Les vingt nez](images/nez.jpg)

![Les vingt formes d'yeux](images/yeux.jpg)

![Les dix-huit bouches](images/bouches.jpg)

![Les dix-huit mentons](images/mentons.jpg)

![Les dix-huit oreilles](images/oreilles.jpg)

![Les seize mâchoires](images/machoires.jpg)

![Les dix-huit crânes](images/cranes.jpg)

Vingt formes de visage, vingt nez, vingt formes d'yeux, dix-huit bouches, dix-huit mentons, dix-huit oreilles, seize mâchoires et dix-huit crânes, en plus de ceux des douze visages. Une forme typée part du visage moyen et se pose comme un morceau : elle donne donc le même nez sur tous les visages, et tous les curseurs s'y ajoutent. Le contour, le menton, les oreilles, la mâchoire et le crâne typés, eux, modifient ceux du visage en cours (`ajoute` dans `MORCEAUX`) : ils suivent ainsi chaque tête. L'intérieur de la bouche recule alors un peu, et le test vérifie qu'il ne traverse la joue sur aucun des douze visages. **Taille** et **Épaisseur du nez**, **Taille des yeux**, **Taille de la bouche**, **Épaisseur des lèvres**, **Taille** et **Épaisseur du menton**, **Longueur** et **Largeur du visage**, **Taille des oreilles** et **Épaisseur du bord**, **Hauteur de l’angle** et **Ligne nette** de la mâchoire, **Volume du crâne** et **Front bombé** sont au-dessus des vignettes. Les paupières ne peuvent pas entrer dans le globe, et les cils ressortent devant un pli qui les couvrirait.

Pour ajouter une forme : une ligne dans `formes.js`, en millimètres, puis `outils/pack.py`. Le test refuse deux formes trop proches (moins de 0,8 mm d'écart moyen pour un nez ou des yeux, 0,8 mm pour un contour, 0,6 mm pour une bouche, un menton ou des oreilles).

### Iris à plusieurs couleurs

![Mélanges, motifs, tailles et yeux différents](images/iris.jpg)

Dans **Couleurs › Yeux** : une couleur principale, une deuxième couleur dessinée selon le motif (dégradé, couronne, rayons, taches, secteur) et un bord. Dix mélanges sont prêts. **Yeux différents** règle chaque œil à part ; gauche et droite sont ceux du personnage. Enregistré sous les noms `iris` et `irisDroit`.

Pour ajouter un mélange : une ligne dans `iris.js`. Un nouveau motif demande aussi son dessin dans `melangeIris`, dans `visage.js`.

### Au hasard

![Douze personnages tirés au hasard](images/visages-hasard.jpg)

En bas de l'éditeur : **Tout**, **Visage**, **Couleurs**, **Âge et peau**, **Cheveux et barbe** ou **Tenue**. **Précédent** revient en arrière. Forme, couleurs, coiffure, implantation, barbe et âge sont tirés séparément. Tout est dans `src/web/hasard.js`.

### Coiffures, barbes et sourcils

![Les quarante-deux coiffures](images/coiffures.jpg)

| Élément | Choix |
|---|---|
| Coiffures courtes | Courte, rasée, pixie, dégradé texturé, dégradé bouclé, banane, raie de côté, gominée, rideau, brosse, crête, mulet |
| Coiffures lâchées | Carré, longue, boucles, carré à frange, mi-long ondulé, longue ondulée, frange rideau, papillon, coupe loup, demi-queue, demi-chignon |
| Coiffures attachées | Chignon, queue de cheval, tresse, chignon bas, deux chignons, queue basse, couettes, deux nattes, natte africaine, couronne tressée |
| Coiffures texturées | Afro, tresses collées, afro court, plateau, pompon afro, nœuds bantous, vanilles, locks, tresses libres |
| Implantation des cheveux | Naturelle, droite, arrondie, en pointe, en cœur, front haut, tempes dégarnies, front dégarni, sommet clairsemé, couronne, chauve. Hauteur du front et densité réglables |
| Sourcils | Dix-sept formes, une ligne chacune dans `sourcils.py`, avec épaisseur et densité |
| Cils | Dix-sept formes, une ligne chacune dans `cils.js`, avec leur longueur. Les formes fournies ajoutent un cil entre deux |
| Moustache | Naturelle, fine, brosse, chevron, guidon, tombante, avec sa longueur |
| Barbe | Mouche, bouc étroit, bouc, en pointe, ancre, collier fin, collier, favoris, favoris larges, joues et cou, complète, ou zones cochées à la main. Longueur, hauteur sur les joues, remplissage, contour |

Chaque choix a une **vignette**, dessinée sur le personnage en cours avec ses couleurs. Elles se refont seules après un réglage.

![L’onglet Cheveux avec ses vignettes](images/vignettes.jpg)

![Moustaches et barbes](images/barbes.jpg)

![Les onze implantations de cheveux](images/implantations.jpg)

**Implantation et coiffure sont indépendantes.** Une implantation est une règle qui dit quels cheveux garder, selon l'endroit où ils sont plantés. Elle marche donc avec toutes les coiffures. Pour en ajouter une : une ligne dans `implantations.js`, avec le recul de la lisière en millimètres selon l'angle autour de la tête. Une forme de barbe s'ajoute de la même façon. Aucune fabrication n'est nécessaire, seulement `outils/pack.py`.

La barbe est une seule pièce, `barbe.py` : chaque poil connaît sa zone, son rang de remplissage et sa distance à la ligne de joue. Le lecteur montre les poils demandés et ombre la peau dessous. À longueur zéro, il ne reste que l'ombre. Seul le guidon a sa propre pièce, `guidon.py`. Une barbe très longue en demanderait une aussi.

![Les dix-sept sourcils](images/sourcils.jpg)

![Les dix-sept formes de cils](images/cils.jpg)

### Atelier maquillage

![Les huit maquillages entiers](images/maquillages.jpg)

L'onglet **Maquillage** est rangé par partie du visage. Un point marque les parties déjà maquillées.

| Partie | Formes | Looks prêts |
|---|---|---|
| Paupières | 31 | 14 |
| Traits d'œil | 17 | 10 |
| Cils | 3 formes peintes, mascara en deux couleurs, 16 faux cils | 9 |
| Sourcils | 7 formes, poils teints en deux couleurs | 8 |
| Joues | 15 | 10 |
| Teint | 19 | 10 |
| Lèvres | 16 | 12 |
| Motifs | 51 | 8 |

![Huit mélanges sur huit visages](images/maquillages-melanges.jpg)

![L'atelier : un trait au doigt, étiré vers la tempe](images/atelier-maquillage.jpg)

- **Mélanger** : un look ne change que sa partie. Chaque partie propose aussi celle des maquillages entiers : les yeux de l'un, les lèvres de l'autre. « Mélange au hasard » en tire un, « Autres couleurs » fait tourner les teintes.
- **Ajouter une forme** : couleur, dégradé sur deux ou trois couleurs et son sens, matière (mat, satiné, brillant, métallique, pailleté), côté, force, puis les réglages de la forme. Elle se déplace, s'agrandit et tourne.
- **Peindre à la main** : crayon, pinceau, pinceau à poudre, doigt, éponge, pinceau sec. Taille, douceur et dosage se règlent ; repasser en met plus. Un calque a une couleur : « Autre couleur, par-dessus » en ouvre un nouveau.
- **Retoucher** : estompe, gomme et pinceaux marchent sur tous les calques, formes comprises. « Limiter à » empêche de déborder de la paupière, du dessous de l'œil ou des lèvres.
- **Enregistrer** : dans « Tout ». Le maquillage est gardé dans ce navigateur. « Exporter » en fait un fichier, « Ouvrir un fichier » le relit.

Un maquillage a 40 calques au plus. Un geste à côté du visage tourne toujours la tête.

Chaque maquillage est une fiche : identifiant fixe, nom, prix en jetons, rareté, calques, et si besoin `cils` et `sourcils`. Le prix et la rareté attendent la boutique et ne changent rien pour l'instant. Le personnage garde une copie des calques : supprimer une fiche ne le démaquille pas.

Pour en ajouter, dans `maquillages.js`, puis lancer `outils/pack.py` :

- **un maquillage entier** : le contenu du fichier exporté, dans `MAQUILLAGES` ;
- **un look d'une partie** : une ligne dans `LOOKS` ;
- **une forme** : une ligne dans `FORMES_FARD`, tracée en millimètres sur le visage de repos, d'un seul côté. Son reflet et sa vignette se font seuls ;
- **un outil** : une ligne dans `OUTILS`.

Les calques sont réunis en une seule image, lue par la peau à l'endroit du visage de repos. Le maquillage suit donc toutes les formes de visage, et le nombre de calques ne ralentit pas le patinage. Limite : le dessin s'arrête avant les oreilles et le cou.

### Corps

Onglet **Corps**. On part d'une silhouette neutre, puis on règle. Seize morphologies numérotées, sans catégorie, issues des formes homme et femme de MakeHuman et de leurs mélanges, une hauteur de 1 m 25 à 2 m et 14 curseurs : corpulence, muscles, longueur des jambes, carrure (bassin large ↔ épaules larges), proportions (adulte → ado, un seul sens), épaules, poitrine, bras, tour de taille, ventre, hanches, fessier, cuisses, mollets. Un double clic remet un curseur au milieu.

- **Forme.** Seul le maillage au repos change. La tête, les mains et les patins gardent leur forme.
- **Poses.** Aucune animation n'est refaite. À chaque image, le corps grandit autour de la lame d'appui, les jambes et les bras sont recalculés, et les bras s'écartent de ce que le buste a pris. Une main qui tient un patin le tient toujours.
- **Autour.** Le tracé, les effets, les cheveux, les accessoires, la caméra et les vignettes des figures suivent.
- **Contrôle.** `tests/morphologie.cjs` joue toutes les figures sur neuf gabarits extrêmes, et vérifie image par image qu'aucun os du corps ne saute. `DETAIL=1` affiche les pires valeurs. `GALERIE=1` joue les seize morphologies de l'éditeur à la place, `HASARD=16` seize corps aux curseurs tirés au hasard. À 1 m 25, un corps au hasard dépasse de peu la limite de glisse dans le twizzle (65,6 pour 65 cm/s) et le butterfly (82,9 pour 80).

Limite : à 1 m 25, un pied peut se décaler de quelques centimètres pendant un changement de pied (trois, twizzle, roulé, butterfly).

### Accessoires

Ils se choisissent dans l'onglet **Tenue**.

![Casque chat, casquette, canard, bonnet grenouille, glace, bijoux, bottines en feu, flammes, pétales, trace arc-en-ciel](images/accessoires.jpg)

19 accessoires, un seul par emplacement :

- **Bijoux et piercings** : créoles, lune et étoile, bagues et chaînette, septum, chaîne nez-oreille, barre à l'arcade ;
- **Sur la tête** : casque chat, casquette à l'envers, canard, bonnet grenouille, glace renversée ;
- **Patins** : lames dorées, lames néon, guêtres en fourrure, bottines en feu ;
- **Effets sur la glace** : trace arc-en-ciel, étincelles sur les carres, pétales pendant les pirouettes, flammes à la réception des sauts.

Les bijoux et les objets de tête demandent la tête réaliste. Ils suivent la forme du visage et la hauteur de la coiffure. La casquette et le bonnet rentrent les cheveux du dessus. Les objets de tête penchent et les boucles se balancent avec le mouvement ; le même instant du programme donne toujours la même image.

Tout est ouvert à l'essai. Le prix en jetons, la rareté et le mérite (« 50 séances » pour les lames dorées) attendent la boutique et ne changent rien pour l'instant.

Pour en ajouter, dans `accessoires.js`, puis lancer `outils/pack.py` : une ligne dans `ACCESSOIRES`, et son modèle dans `MODELES`, ou sa teinte dans `TEINTES_PATIN`. Un nouvel effet s'écrit dans `effetsGlace.js`. `tests/accessoires.cjs` contrôle le tout.

### Âge et peau

![La même tête à 10, 14, 20, 35 et 50 ans](images/ages.jpg)

Le curseur **Âge** va de 10 à 50 ans. De 10 à 18 ans, il donne des proportions d'enfant qui s'effacent peu à peu : yeux plus grands, nez et menton plus courts, joues plus rondes, cou plus fin. La barbe pousse entre 14 et 17 ans. Après 18 ans, il agit ensemble sur la peau (rides, taches, grain), la forme (paupières, joues, bouche, nez, oreilles, cou) et les poils (gris cheveu par cheveu, les tempes d'abord, puis plus clairsemés). Quatre réglages corrigent chaque effet : rides et taches, cheveux gris, relâchement, cheveux clairsemés. Au milieu, le vieillissement est moyen ; à zéro, l'effet disparaît. Une tête enregistrée avec l'ancien curseur (18 à 80 ans) garde son âge, jusqu'à 50 ans.

Les rides sont tracées sur le visage de départ, dans `rides.js`, chacune avec l'âge où elle apparaît. Elles suivent toutes les formes de visage.

L'onglet règle aussi les taches de rousseur, les grains de beauté (nombre et place), le rouge à lèvres et une cicatrice parmi cinq.

Chaque mèche est accrochée à la peau et suit les curseurs du visage. La partie attachée qui pend suit son attache sans se déformer. Les cheveux lâchés suivent le visage en douceur. Ces règles sont décrites en tête de `Coupe`, dans `atelier.py`.

Pour ajouter une coiffure : écrire `src/models/meches/ma_coiffure.py` avec une fonction `build(tete, rng)`, l'ajouter à `config/meches.json` avec sa `famille`, puis lancer `outils/coiffer.py` (quelques secondes) et `outils/pack.py`. Les outils de copie, de regroupement, de plantation et de frisure viennent de Blender (bibliothèque Essentials, CC0). La tresse est calculée dans `tresse.py` : trois mèches qui se croisent, décalées d'un tiers de tour. Les cheveux lâchés partagent `lache.py` : une raie, puis des anneaux de plus en plus bas autour de la tête. Les coupes courtes et les franges partagent `courts.py`, où chaque cheveu avance pas à pas sur le crâne. Boules, queues et nattes viennent de `attaches.py`, les mèches séparées de `torsades.py`, les cheveux crépus de `crepus.py`. Le fichier de Google n'est pas nécessaire.

### Mouvement des cheveux

![Cheveux en saut, cambrée et tête en bas](images/physique.jpg)

Les cheveux ont un poids, de l'élan, et glissent sur la tête, le dos et les bras. Une soixantaine de mèches guides sont calculées 120 fois par seconde ; tous les cheveux les suivent. Une queue ou une tresse a un seul guide. Les cheveux courts ont un petit ressort. Les chignons restent fixes.

- **Régler** : onglet Cheveux, « Mouvement des cheveux ». À 0, la coiffure est figée, et l'affichage plus léger.
- **Changer le comportement** : la ligne `PHYSIQUE` en haut de `physique.js` (poids, air, frottement, tenue, forme). Puis `outils/pack.py`.
- **Retour en arrière** : un repère est gardé toutes les demi-secondes. Un passage déjà vu se rejoue à l'identique.
- **Méthode** : celle de TressFX (AMD), réécrite ici. Aucun code extérieur n'est copié.

### Tenues

![Douze tenues de départ](images/tenues.jpg)
![Une tenue ample en mouvement sur la glace](images/tenues-glace.jpg)

Onglet **Tenue**. Douze parties se combinent librement : haut, veste, manches, col, bas, collants, jambières, jupe, franges et plumes, voiles, ceinture, gants. Aucune n'est réservée à un genre.

![Vestes, tenues à thème et tenues d'entraînement](images/tenues-nouvelles.jpg)

- **Départ** : 35 tenues entières (de gala, à thème, d'entraînement) et 106 kits par partie, ou le générateur.
- **Coupe** : formes ajustées (peintes sur la peau) ou amples (vrai tissu), avec longueur, ampleur et, selon la forme, un seul côté.
- **Couleurs** : trois couleurs, quatre dégradés, seize motifs, neuf matières, galon.
- **Par-dessus** : la veste et les jambières ont une épaisseur et recouvrent le reste. Un tissu ample caché dessous devient ajusté ; une pièce qui ne tient pas avec les autres n'est pas portée, et l'onglet le dit.
- **Volume** : cols, nœuds, capuche, épaulettes, plumes et pointes sont accrochés à la peau et suivent tous les corps.
- **Collants** : la forme qui couvre la bottine teint aussi le patin.
- **Strass** : sept placements, couleur, quantité et grosseur. Au plus 3 200 pierres sur la peau.
- **Mes tenues** : enregistrer, exporter, ouvrir un fichier.

#### Générateur

![Seize tenues générées : vaporeux, puis surprise](images/tenues-generateur.jpg)

Dans **Tout**, il propose huit tenues à la fois selon l'ambiance, la coupe et la quantité de strass. **Garder** conserve les couleurs ou certaines parties. **Tirage précédent** revient en arrière. Dans chaque partie, **Au hasard** ne réinvente que celle-ci.

Tout est dans `src/web/generateur.js` : `GOUTS_TENUE` règle les tissus, motifs et chances de chaque ambiance, `paletteTenue` les couleurs. L'écharpe n'est jamais tirée, car elle traverse le corps dans les rotations rapides.

Sans tenue choisie, le personnage garde celle de son modèle (Lagon ou Grenat).

| À modifier | Où |
|---|---|
| Formes, matières, motifs | `src/web/tenue.js` (`FORMES_TENUE`, `MATIERES_TENUE`, `MOTIFS_TENUE`) |
| Tenues, kits, prix | `src/web/tenues.js` |
| Cols, plumes, épaulettes, capuche | `src/web/ornements.js` |
| Dessin des matières et motifs | `src/web/corpsRendu.js` (`habit`, `dessin`) |
| Boutons de l'onglet | `src/web/atelierTenue.js` |

- **Contrôles** : `tests/tenue.cjs` (formes, kits, sauvegardes) et `tests/tissu.cjs` (chaque pièce ample dans quatorze figures, sur cinq corps en alternance).
- **Limites** : les tissus ne se cognent pas entre eux. L'écharpe et le volant d'épaule peuvent entrer dans le corps dans les rotations rapides (jusqu'à 23 % et 13 % de leurs points). La cape, la traîne et la basque y entrent un peu en camel et en hydroblade (jusqu'à 8 %). Pour les autres pièces, la moyenne reste autour de 1 % ou moins, sauf les franges de buste (1,7 %). Les prix sont affichés, sans achat réel pour l'instant.

### Jupe en tissu

![La jupe de Grenat en pirouette assise, cambrée, Biellmann, spirale en Y et double Axel](images/jupe.jpg)

La jupe de Grenat est un vrai tissu : 880 points reliés, avec un poids, de l'air et la longueur du fil gardée. Elle est cousue à la taille, taillée sur chaque corps, et glisse sur la vraie peau du bassin et des cuisses. Elle remplace les pétales rigides d'origine.

- **Changer la coupe ou les couleurs** : `JUPES` dans `tissu.js` (longueur, ampleur, panneaux, galon, strass).
- **Changer le comportement** : la ligne `TISSU` en haut de `tissu.js` (air, pli, frottement, épaisseur). Puis `outils/pack.py`.
- **Retour en arrière** : comme les cheveux, un passage se rejoue à l'identique.
- **Contrôle** : `tests/tissu.cjs`, quatorze figures sur cinq corps de 1 m 25 à 2 m. Au plus 2,3 % des points dans le corps, sauf en spirale en Y (3,5 %). Ce sont des points pris dans le pli de la hanche, quand la cuisse est très levée.
- **Limites** : la jupe ne se cogne ni aux mains, ni aux bras, ni à elle-même.

**Pourquoi pas une IA ?** [three-drape](https://github.com/serdarozturk/three-drape) (Apache 2.0, modèle de 118 Ko) a été essayé le 24/12/2026 sur la même jupe et les mêmes mouvements, à cinq itérations. Il demandait 34 à 41 ms par image sur la carte AMD utilisée par le navigateur, contre 2,6 ms ici, pour un rendu proche. Il laissait moins de points dans le corps, mais étirait fortement le tissu en pirouette assise. Il demande aussi WebGPU. Aucun de ses fichiers n'est gardé.

Limites de l'essai : pas de lunettes ni de bijoux, pas d'expression du visage. Les cheveux ne se cognent pas entre eux, ni contre les jambes ; quelques mèches peuvent encore entrer un peu dans le dos ou l'épaule. L'âge ne change pas le corps tout seul : la taille se règle dans l'onglet Corps. Pour refabriquer `visage.json`, il faut télécharger `gnm_head.npz` (54 Mo) depuis le dépôt de Google. Le reste du studio n'en a pas besoin.

**Licence** : Apache 2.0, usage gratuit, même commercial. Il faut garder `vendor/gnm/LICENSE` et `vendor/gnm/MODIFICATIONS.txt`. Les deux textes sont aussi copiés dans `index.html`.

## Refaire sa tête (ancienne tête)

![Cinq têtes faites avec l’éditeur](images/tetes.jpg)

Cliquez sur **Personnage** en haut du studio.

| Onglet | Ce qu'on y fait |
|---|---|
| Forme | 44 curseurs : tête, front, joues et mâchoire, menton, yeux, sourcils, nez, bouche, oreilles et cou |
| Couleurs | Peau, yeux, cheveux, sourcils, lèvres, barbe et monture |
| Cheveux | Chignon d'origine, queue de cheval, tresse, court, carré ou boucles. Barbes, moustache, lunettes, bijoux et cils |
| Mes têtes | Garder plusieurs têtes, les exporter et les importer |

**Enregistrer** place le personnage dans le fichier du programme.

### Limites

- Le visage est symétrique.
- La queue de cheval et la tresse sont rigides. Elles restent dans l'axe de la tête en allongée et peuvent toucher la jambe en Biellmann.

### Où modifier

| Élément | Fichier |
|---|---|
| Curseurs, couleurs et déformation | `src/web/tete.js` |
| Éditeur, aperçu et enregistrement | `src/web/personnage.js` |
| Liste des coiffures, barbes et lunettes | `config/tetes.json` |
| Une coiffure | son fichier dans `src/models/coiffures/` |
| Barbes et lunettes | `src/models/visage/` |
| Zones nommées des modèles | `src/models/zones.py` |
| Contrôles | `tests/tete.cjs` |

# Étude de départ

## Conclusion

Oui, c'est possible sans changer le squelette ni refaire les animations. La meilleure voie est de créer les pièces dans le projet, comme Lagon et Grenat, qui sont déjà entièrement construits par le code. Chaque coiffure, tenue ou morphologie serait une pièce séparée, que l'on combine dans le studio.

![Lagon d'origine, puis deux personnages d'essai, dans cinq poses](images/essai-personnages.jpg)

En haut, Lagon. En dessous, deux essais jetables sur le même squelette et les mêmes animations : peau, yeux, cheveux, couleurs de tenue et queue de cheval pour le premier. Peau, yeux, couleurs et corps élargi de 15 % pour le second.

## Ce qui est possible

| Élément | Faisabilité | Remarque |
|---|---|---|
| Couleur des yeux, de la peau, des cheveux, des lèvres | Facile · essayé | Changement immédiat dans le lecteur |
| Couleurs de la tenue et des strass | Facile · essayé | Il faut nommer les zones de chaque tenue |
| Coiffure attachée | Facile · chignon retiré et queue de cheval essayés | Une coiffure suit l'os de la tête |
| Cheveux longs ou queue de cheval souples | Moyen | Il faut un petit calcul de ressort, sinon les cheveux restent rigides |
| Corps plus fin ou plus large | Moyen · essayé | Les os ne changent pas, les appuis non plus |
| Collants, manches, gants, col, dos nu | Moyen | Nouvelles découpes sur les surfaces existantes |
| Jupe et robe | Fait pour la jupe | Vrai tissu, voir plus haut |
| Forme du visage, nez, bouche, sourcils, maquillage | Moyen | Grenat déforme déjà le visage de Lagon |
| Lunettes, bijoux, bandeaux | Facile | Même principe qu'une coiffure |
| Taille totale | Moyen · non essayé | Agrandir tout le corps, mais aussi le tracé des lames |
| Jambes, bras ou épaules plus longs | Difficile · non essayé | Il faut recalculer chaque animation et vérifier les appuis et les prises |
| Tissu simulé en temps réel | Fait | Environ 2,6 ms par image pour une jupe |

## Contraintes mesurées

- **Longueur des os.** Cuisses, jambes, bras et avant-bras gardent la même longueur dans toutes les figures. Les animations enregistrent la position de chaque os : changer une longueur décollerait les lames de la glace.
- **Largeur du corps.** Sur 8 102 poses, j'ai cherché celles où un avant-bras ou une main entre de plus de 2 cm dans le buste ou le bassin. Le calcul est approché.

| Buste et bassin | Poses concernées |
|---|---|
| Actuel | 0 % |
| +5 % | 1,0 % |
| +10 % | 1,5 % |
| +20 % | 1,6 % |
| +30 % | 1,8 % |

Les poses les plus touchées sont surtout celles des sauts, bras serrés. Un léger écartement des bras selon la morphologie devrait suffire. À +35 %, l'essai montre aussi un décrochement à la taille : le corps et les jambes sont deux surfaces séparées, à raccorder.

- **Queue de cheval rigide.** Elle reste en l'air en allongée et touche la jambe en Biellmann. Elle a besoin du ressort ou d'une position attachée.
- **Poids.** Lagon compte 65 708 sommets et Grenat 81 005. Partager les pièces évite d'enregistrer un corps complet par personnage.

## Méthodes comparées

| Méthode | Avis |
|---|---|
| **Pièces créées dans le projet** | **Recommandé.** Même style, même squelette, hors ligne, aucun droit extérieur |
| [MPFB / MakeHuman](https://extensions.blender.org/add-ons/mpfb/) dans Blender | Bon complément pour un corps ou un visage plus réaliste. Âge, poids, muscles, cheveux et vêtements. Il faut l'adapter à nos 17 os |
| [VRoid Studio](https://vroid.com/en/studio/guidelines) | À éviter. Son règlement interdit, sans licence séparée, une application qui combine ou déforme ses éléments pour produire des personnages. L'usage strictement personnel est permis |
| Ready Player Me | Plus disponible. Le service a [fermé le 31 janvier 2026](https://avatarsdk.com/blog/2026/08/31/avatar-platforms-2026-whos-alive-whos-gone/) selon plusieurs concurrents |

Pour MakeHuman, les [éléments de base sont libres](https://static.makehumancommunity.org/about/license.html) (CC0). Certains [paquets supplémentaires](https://static.makehumancommunity.org/assets/assetpacks.html) demandent de citer l'auteur (CC-BY). MPFB n'a pas été installé ni essayé ici.

### Corps réaliste : ressources (licences lues le 24 décembre 2026)

| Ressource | Licence | Avis |
|---|---|---|
| [Anny](https://github.com/naver/anny) (NAVER) | Code Apache 2.0, données MakeHuman CC0 | **Recommandé.** De l'enfant à l'adulte, réglages continus. Ne pas utiliser l'option `smplx`, non commerciale |
| [MHR](https://github.com/facebookresearch/MHR) (Meta) | Apache 2.0 | Solution de rechange, avec corrections de forme aux articulations |

**Essai fait** sur la branche `corps-realiste`, avec les données MakeHuman livrées par Anny (commit `8f35dc2`, dossier `src/anny/data/mpfb2`, CC0). Le code d'Anny n'est pas repris.

![Corps réaliste : neutre, musclé, rond](images/corps-realiste.jpg)

- **Fabrication.** `outils/corps.py` pose le maillage sur nos 17 os et écrit `vendor/makehuman/corps.json` (environ 525 Ko). La silhouette neutre est à mi-chemin des deux formes extrêmes de MakeHuman. Les curseurs gardent leurs noms. Le corps est un mannequin sans détail anatomique, toujours habillé. Avec des proportions d'ado, poitrine, hanches et fessier marqués sont neutralisés.
- **Lecture.** `corpsReel.js` calcule la forme et reporte les tenues, `corpsRendu.js` l'affiche. La peau suit les réglages du visage. Les articulations gardent leur volume grâce aux quaternions duaux, mélangés à 45 % de déformation classique pour ne pas gonfler les plis.
- **Cou.** Le haut du corps se couche contre le cou de la tête portée et suit son os. Sous la couture, la tête ne garde rien : son ancien cou ressortait quand elle penchait. La couture est recalculée à chaque changement de visage ou de corps (`souderCou`, `recoudre`).
- **Démarrage.** Seuls les motifs de tissu de la tenue portée sont préparés au départ. Les autres le sont en arrière-plan (`allegerCorps`, `completerCorps`).
- **Bras ouverts.** Les animations plient le coude vers le bas : il pendait de 8 à 12 cm sous la ligne de l'épaule à la main. `ouvrirBras` l'allonge et l'arrondit vers l'arrière, à chaque image, pour toutes les figures et tous les corps. Un bras replié ou une main qui tient un patin ne change pas. `tests/morphologie.cjs` refuse un coude qui pend de plus de 5 cm.
- **Mains.** `mains.js` trouve les cinq doigts sur la surface du corps et leur donne trois articulations chacun. Trois gestes de base (`GESTES`) : bras ouvert, bras ramené, main sur le patin. Le bras mène, le poignet suit, puis les doigts, de l'index à l'auriculaire. Tout dépend seulement de l'instant : pause et retour en arrière donnent la même image. Gants, strass et toutes les carrures suivent. `tests/morphologie.cjs` contrôle les plis, la vitesse et les à-coups.
- **Torsion des membres.** Les animations tournent l'os du bras sur lui-même de près de 180°, ce qui cassait l'épaule. `osDuCorps` répartit cette torsion : aucune à l'épaule, le coude suit son pli, le poignet suit la main, sans saut quand la main passe le demi-tour ; un tiers à la hanche. L'axe des bras et des jambes ne change pas. Une main libre reste dans ce que peut faire un vrai bras (avant-bras tourné de 75° au plus, poignet plié de 50° au plus) ; une main sur la lame garde son orientation exacte. Au repos, les doigts sont rapprochés et souples.
- **Tenues.** Lagon et Grenat sont reportées automatiquement : couleurs déroulées en image, broderies accrochées à la surface. La jupe est un tissu à part.
- **Reste de l'ancien modèle.** Patins, tête simple et squelette. La queue de cheval et les guêtres suivent encore l'ancienne surface, élargie aux nouvelles épaisseurs.
- **Limites.** Environ 15 % d'images par seconde en moins (24 contre 29 dans le navigateur intégré) et 0,7 s de plus au démarrage. Quelques cristaux de Lagon ne trouvent pas leur place (4 %).

Pour refaire le fichier : `blender -b --factory-startup -P outils/corps.py -- <anny>/src/anny/data/mpfb2`.

Les [échanges entre développeurs three.js](https://discourse.threejs.org/t/sharing-a-skeleton-between-different-skinned-meshes/61189) décrivent la même organisation : plusieurs pièces séparées qui partagent un seul squelette. Pour les cheveux souples, [three-vrm](https://github.com/pixiv/three-vrm) emploie des os à ressort. Le principe peut être repris dans notre lecteur sans adopter son format.

## Organisation proposée au départ

| Dossier | Contenu |
|---|---|
| `config/personnages/` | Une fiche par personnage : pièces choisies, couleurs, morphologie |
| `src/models/coiffures/` | Un fichier indépendant par coiffure |
| `src/models/tenues/` | Un fichier indépendant par tenue |
| `src/models/corps/` | Corps et réglages de morphologie |
| `src/web/personnage.js` | Éditeur, aperçu et enregistrement |

Aujourd'hui, la couleur est inscrite dans chaque point du modèle. Il faudra y inscrire plutôt une zone (peau, iris, cheveux, tissu principal) et envoyer la palette au lecteur. Lagon et Grenat deviendraient les deux premiers personnages, avec un rendu inchangé.

## Ordre de réalisation

1. **Couleurs et éditeur.** Peau, yeux, cheveux, lèvres, tenue. Enregistrement dans le programme.
2. **Coiffures.** Chignon, queue de cheval, tresse, cheveux courts, puis ressort pour les cheveux souples.
3. **Tenues.** Combinaison, robe avec jupe, pantalon et haut, manches, gants, strass.
4. **Morphologie.** Finesse, hanches, taille, buste, muscles, avec raccord du corps et écartement des bras.
5. **Visage et accessoires.** Fait en premier, avec les coiffures et les couleurs de la tête.
6. **Taille totale.** Les longueurs de bras et de jambes seulement si elles sont vraiment nécessaires.

À chaque étape, un contrôle automatique vérifiera que les animations restent identiques, que les lames touchent toujours la glace et que chaque pièce se modifie seule.
