# Patinage Studio

Double-cliquez sur **index.html** pour lancer le studio hors ligne. Blender est utile uniquement pour reconstruire les animations et les modèles.

**Pour reprendre le développement**, ouvrez la [feuille de route](docs/Feuille-de-route.md). La première ligne indique la prochaine tâche. Chaque étape comporte des cases à cocher et un essai à réaliser. Le [bilan de compétition](docs/Bilan-competition-2026-2027.md) explique l’ordre des priorités à partir de 24 programmes individuels seniors.

Pour essayer les nouveaux sauts, cliquez sur **Ouvrir** et chargez [Sauts et Euler](programmes/Sauts%20et%20Euler.json). Ses trois cases montrent un boucle en reprise directe, un Euler entre flip et Salchow et un pas vers l’Axel. [Deux entrées vers Axel](programmes/Deux%20entrées%20vers%20Axel.json) compare le pas direct et le virage sur le pied gauche. Le menu **Modèle** change la tenue sans interrompre le programme.

Pour refaire votre tête, cliquez sur **Personnage**. Vous pouvez régler sa forme avec des curseurs, puis choisir les couleurs, la coiffure, la barbe et les lunettes. Voir [Personnaliser son personnage](docs/Personnages.md).

## Placer les figures sur la patinoire

Ouvrez [Placement sur la piste](programmes/Placement%20sur%20la%20piste.json), puis cliquez sur **Piste** en haut de l’écran. Sur téléphone, utilisez le bouton en forme de patinoire à côté du modèle.

1. Glissez un numéro sur le plan, choisissez une case sous le tracé ou cliquez sur sa courbe. Le numéro marque l’entrée de la case. Le carré indique la fin du programme. Les coordonnées en mètres partent du centre. Les valeurs positives vont vers la droite et vers le haut.
2. Faites tourner la flèche avec **Direction d’entrée**. Le zéro pointe à droite. Les angles augmentent dans le sens horaire. La flèche est orientée dans le sens du déplacement, y compris en marche arrière.
3. **Ajuster les liaisons voisines** cherche à limiter le déplacement des cases voisines. Les deux curseurs permettent ensuite de régler chaque raccord. Décochez cette option pour déplacer ou tourner tout le tracé d’un bloc.
4. Si le trajet déborde, utilisez **Recentrer le tracé**, ajustez les courbes ou revenez au **Placement automatique**. Le contour orange représente les deux derniers mètres. La marge estime la proximité du bassin et des patins. Le studio demande 65 cm de dégagement pour appliquer le placement. Ce seuil est un choix de visualisation.
5. **Appliquer** place le lecteur au début de la case. **Voir du dessus** valide et démarre la lecture en vue aérienne. **Lire avec les liaisons** valide puis joue le raccord d’entrée, la case et le raccord de sortie en vue de suivi. **Annuler** ferme le plan sans enregistrer le brouillon.

Les cases forment une chaîne. Déplacer une nouvelle entrée peut déplacer les autres. Le studio conserve une entrée de référence et les courbures des raccords. Si vous supprimez la case de référence ou si une modification fait déborder le tracé, le placement redevient automatique. Le bouton **Annuler** du montage permet de revenir en arrière.

[Placement et combinaison directe](programmes/Placement%20et%20combinaison%20directe.json) associe 3Lz + 3T, pirouette assise et ChSq. [Glisses au centre](programmes/Glisses%20au%20centre.json) offre plus de place pour expérimenter. Les boutons **Plan de piste** des StSq et ChSq affichent toujours le détail d’une seule case.

## Composer une séquence chorégraphique

Utilisez **+ ChSq** à côté de **+ Combo**. La proposition de départ dure 21,76 s et reste modifiable. Pour créer votre propre séquence à partir d’une glisse ou d’un saut chorégraphique, ouvrez **Modifier** sur sa case puis cochez **Séquence chorégraphique · ChSq**.

1. Choisissez un mouvement dans la liste et cliquez sur **+ Ajouter**. Les flèches déplacent chaque ligne avec ses réglages. La croix la retire. Il faut deux mouvements différents, par exemple un grand aigle et une Ina Bauer.
2. Ajustez les tenues de 1 à 5 s par demi-seconde, les carres et les pieds des glisses réglables. L’arabesque initiale conserve sa tenue de 2 s. Les trois sauts chorégraphiques proposent les deux sens.
3. Entre les lignes, **+ Pas** propose des pas qui partent sur la carre de sortie. Le signe ✓ signale ceux qui arrivent sur la carre demandée. Le moteur complète les raccords nécessaires. Un pas de liaison doit rester entre deux mouvements.
4. Cliquez dans la barre colorée pour retrouver une ligne. Le vert désigne les glisses, le bleu les pas, l’orange les sauts et le gris les raccords automatiques. La durée inclut les pas et les raccords.
5. Avec **Plan de piste**, cliquez sur un numéro pour modifier la ligne. Après validation, le même numéro affiche la pose clé dans le lecteur. **Revoir** lit la séquence seule. **Dissocier** la transforme en cases séparées.

Les trois exemples s’ouvrent avec **Ouvrir**.

- [Séquence chorégraphique](programmes/S%C3%A9quence%20chor%C3%A9graphique.json) enchaîne la spirale en Y, le trois, le saut écart et l’Ina Bauer cambrée.
- [Arabesque et grand aigle](programmes/Arabesque%20et%20grand%20aigle.json) permet d’allonger le grand aigle avant l’Ina Bauer et la pirouette assise.
- [Du Lutz à la chorégraphie](programmes/Du%20Lutz%20%C3%A0%20la%20chor%C3%A9graphie.json) place la ChSq entre une combinaison directe et une pirouette allongée.

## Étudier les sauts chorégraphiques

1. Dans **Aériens**, choisissez un saut seul ou **+ Enchaîner les trois sauts**. Validez le combo et cliquez sur sa case. **Comparer les deux écarts** permet de revoir uniquement le saut écart et le saut russe.
2. Cliquez sur **Écart** pour comparer l’ouverture avant-arrière et l’ouverture latérale. Pour le butterfly, passez du premier au deuxième temps en observant les jambes en **Ciseaux**. Les flèches permettent de passer au saut voisin.
3. **↻ ¼×** rejoue uniquement l’appel, le vol et la réception du saut courant. Sur téléphone, utilisez la liste **Revoir**. Cliquez sur la courbe pour l’agrandir. Elle montre la montée du centre de masse estimé depuis l’appel et la distance horizontale parcourue en vol.
4. Cliquez sur **Modifier** et choisissez le **Sens de rotation** de chaque saut. Le programme adapte ses liaisons au nouveau pied d’entrée et de sortie.

Trois programmes sont disponibles avec **Ouvrir**. [Sauts chorégraphiques](programmes/Sauts%20chor%C3%A9graphiques.json) dure 16,85 s. [Sauts en miroir](programmes/Sauts%20en%20miroir.json) permet de travailler l’autre sens. [Du butterfly au grand aigle](programmes/Du%20butterfly%20au%20grand%20aigle.json) associe sauts, pas et glisse avant un triple Lutz suivi d’un triple boucle piqué.

## Regarder les trois spirales

Choisissez **Glisses → + Spirales → Ajouter la case**. Vous pouvez aussi ouvrir [Spirales](programmes/Spirales.json) pour lire uniquement les trois mouvements en 21,36 s. Dans la bibliothèque, cliquez sur la vignette d’une spirale pour l’ajouter seule.

| Repère de la démo | Mouvement | Points à observer |
|---|---|---|
| 3,50 s | Charlotte | Le buste descend vers la jambe d’appui pendant que la jambe libre monte derrière. Les mains restent au-dessus de la glace. |
| 10,68 s | Spirale en Y | Le genou s’ouvre sur le côté. La main saisit la bottine du même côté avant l’extension de la jambe. |
| 17,86 s | Spirale Biellmann | Une main saisit la lame derrière le dos. La seconde la rejoint, puis le patin passe au-dessus de la tête. |

Les repères sous la scène replacent la lecture sur une phase précise. Choisissez **1 main** puis **2 mains** pour décomposer la Biellmann. Sur téléphone, ouvrez **Revoir**. Le bouton de caméra **Prise** agrandit la main et le patin libre pendant le Y et la Biellmann. Revenez à **Suivi** pour observer l’ensemble du geste ou à **Patins** pour contrôler la lame porteuse.

Dans **Modifier**, choisissez le pied d’appui, le sens, la carre et une tenue de 1 à 5 s par demi-seconde. Les mouvements déjà raccordés sur la même carre suivent la modification quand elle est compatible. Pour comparer une entrée arrière et un passage après une combinaison, ouvrez [Spirales en miroir](programmes/Spirales%20en%20miroir.json) puis [Du Lutz à la Charlotte](programmes/Du%20Lutz%20%C3%A0%20la%20Charlotte.json).

## Étudier les glisses basses

Dans **Glisses**, cliquez sur **+ Glisses basses** et sur **Ajouter la case**. Pour voir uniquement cet enchaînement, chargez [Glisses basses](programmes/Glisses%20basses.json) avec **Ouvrir**. La démonstration dure 32,72 s. Les flèches du lecteur passent d’une figure à l’autre dans la même case.

| Repère | À observer |
|---|---|
| 3,50 s · Hydroblading | Sur une carre arrière intérieure, le buste s’incline vers le centre de la courbe. La jambe libre s’étend à l’extérieur. La main reste au-dessus de la glace. |
| 9,18 s · Trois | Le patin gauche passe de l’arrière intérieur à l’avant extérieur pour préparer la fente. |
| 14,86 s · Fente profonde | La jambe avant fléchit. La jambe arrière s’allonge jusqu’à poser le côté de la bottine sur la glace. |
| 22,04 s · Un genou | La lame gauche reste en appui devant le genou droit. |
| 29,22 s · Deux genoux | Le genou droit se pose avant que le pied gauche ne se replie. Les bras montent en V. |

Pour travailler un mouvement isolé, sélectionnez sa vignette. **Modifier** permet de choisir le pied et une tenue de 1 à 5 s par demi-seconde. La fente et la glissade sur les genoux acceptent une carre avant intérieure ou extérieure. Pour la glissade, choisissez **Un** ou **Deux** dans **Genoux**. Changer le pied d’entrée inverse aussi le premier genou posé.

Cliquez sur le schéma pour distinguer les appuis proches. Une flèche indique la pointe du patin en appui, un rectangle le côté de la bottine et un disque le genou. Le vert correspond au côté gauche, l’orange au côté droit. Les tracés illustrent les contacts, y compris ceux du tissu. Dans la vue **Patins**, observez la reprise de la lame pendant la remontée.

## Glisser sur les deux pieds

Dans **Glisses**, choisissez une figure ou **+ Sur deux pieds**. Le [programme de démonstration](programmes/Glisses%20sur%20deux%20pieds.json) dure 21,36 s. Il commence par le grand aigle, passe en Ina Bauer cambrée et se termine en Besti squat.

| Geste | Ce qu’on peut observer |
|---|---|
| Grand aigle | La première lame glisse en avant, la seconde en arrière sur la même courbe. Les jambes s’allongent. |
| Ina Bauer | Les deux traces sont décalées. La jambe avant fléchit, la jambe arrière s’allonge. **Comparer les deux Ina Bauer** montre d’abord le buste redressé puis la cambrure. |
| Besti squat | Les genoux s’ouvrent vers les pointes des patins. Les cuisses arrivent à l’horizontale et le buste reste relevé. |

Cliquez sur **Modifier**. Choisissez le pied qui passe en avant, la carre et la durée de la tenue, de 1 à 5 s par demi-seconde. L’Ina Bauer possède aussi un réglage **Buste**. Si les carres suivantes correspondent, un changement de pied ou de carre se propage dans la case. Les tenues et l’option de cambrure restent inchangées.

Pour étudier le mouvement, utilisez **Entrée**, **Appuis**, le repère de la pose tenue, puis **Sortie**. Les flèches du dessin indiquent l’orientation des deux pointes. Cliquez sur le tracé pour agrandir les courbes et sur **Patins** pour voir les lames en gros plan. Sur téléphone, les mêmes repères sont dans **Revoir**.

Dans **Ouvrir**, on peut aussi charger [Deux Ina Bauer](programmes/Deux%20Ina%20Bauer.json), [Glisses en miroir](programmes/Glisses%20en%20miroir.json) et [Du grand aigle au Lutz](programmes/Du%20grand%20aigle%20au%20Lutz.json). Les glisses peuvent se combiner avec les sauts, pas et pirouettes dans une case libre. La case StSq reste réservée aux pas réglables.

## Composer une séquence de pas

Dans **Pas**, choisissez **+ StSq · 9 pas**, puis **Plan de piste** pour visualiser le trajet avant de l’ajouter. Le fichier [Séquence de pas](programmes/S%C3%A9quence%20de%20pas.json) permet de lire cet exemple de 35,86 s seul. Vous pouvez aussi cocher **Séquence de pas · StSq** dans une case contenant au moins deux pas réglables. Décochez cette option pour conserver la même liste comme passage libre.

1. Dans le plan, choisissez le **7** pour retrouver le twizzle. Réglez **Tours** de 1 à 4. Le choix reste associé au mouvement quand on modifie le pied ou le sens du pas précédent.
2. Revenez au plan pour comparer l’étendue du parcours dans les deux directions. Les pourcentages utilisent les dimensions de la glace affichée. La distance totale, mesurée le long du trajet du bassin, tient compte des détours.
3. Enregistrez la case. Sous **StSq · 9 pas**, le bouton **Plan de piste** permet de revoir chaque mouvement à partir du milieu. Le carré indique la fin. Les numéros désignent les départs et la couleur correspond au pied de départ.
4. Cliquez sur **Modifier** puis sur **Dissocier** si vous voulez transformer chaque pas en une case distincte.

**Trois réglable** et **Twizzle réglable** offrent chacun huit entrées. Le trois change de sens et de carre sur le même pied. Le twizzle avance ou recule en tournant sans s’arrêter et reprend sa carre de départ. [Trois et twizzles](programmes/Trois%20et%20twizzles.json) donne des exemples. Les cartes **Virage trois** et **Twizzle** rejouent toujours les mouvements d’origine.

Le choix d’un seul tour sert à l’entraînement. Le [manuel ISU du simple 2026-2027, page 9](https://s3.us-east-2.amazonaws.com/sidearm.nextgen.sites/usafs.sidearmsports.com/documents/2026/7/23/TP-HandbookSingles-26-27-15-July-2026.pdf#page=9) demande au moins deux tours pour compter le twizzle dans une séquence de pas. Le studio ne juge ni le niveau ni la validité d’une séquence.

## Essayer les croisés et les pointes

Dans **Pas**, cliquez sur **+ Croisés et pointes**, puis sur **Ajouter la case**. Cette suite dure 11,90 s. Pour la refaire en arrière, choisissez **Modifier** et passez le premier **Sens** à **Arrière**. Vous pouvez aussi inverser le pied de départ. Le troisième pas commence sur le pied d’arrivée du cross roll.

Ouvrez [Croisés et pointes](programmes/Crois%C3%A9s%20et%20pointes.json) pour comparer les deux sens dans un programme de 23,76 s. Le mohawk au début de la seconde case fait passer de la marche avant à la marche arrière.

- **Croisé**. Regardez la poussée sous le corps puis le retour du premier pied. En arrière, le pied qui croise glisse devant l’autre.
- **Cross roll**. Les deux appuis se font sur la carre extérieure. Le pied libre se pose devant en marche avant, derrière en marche arrière. La courbe change de côté.
- **Pas sur les pointes**. Cliquez sur les chiffres **1 à 5** ou choisissez une pointe dans **Revoir**. Le schéma agrandi numérote les contacts, en vert pour le gauche et orange pour le droit. La patineuse garde toujours au moins un patin en contact avec la glace.

## Voir les pas et les retournements

Ouvrez [Pas et retournements](programmes/Pas%20et%20retournements.json) pour lire la démonstration de 49,19 s. Dans l’onglet **Pas**, chaque carte ajoute une figure à votre programme. Pour étudier un seul geste, utilisez **Vider**, puis choisissez sa carte. Enregistrez d’abord votre programme si vous voulez le garder.

1. Cliquez sur **Entrée**, puis sur **Pivot** ou **Transfert** et enfin sur **Sortie**. Les flèches permettent de rejoindre le milieu d’un autre pas dans la même case. Sur téléphone, utilisez **Revoir**.
2. Sur le schéma, la partie pleine suit la lame et les pointillés montrent la suite. La flèche est orientée vers la pointe du patin. En marche arrière, elle regarde à l’opposé de la glisse. Cliquez sur le schéma pour examiner le détail au ralenti, puis cliquez de nouveau pour retrouver le tracé entier.
3. Essayez **Patins** à **0,25×** pour regarder la prise de carre. En vue **Dessus**, le tracé vert correspond au pied gauche et l’orange au pied droit. **Tracé** masque ou rétablit les traces et le schéma.

Les trois lettres indiquent le pied (L gauche, R droit), le sens (F avant, B arrière) et la carre (O extérieure, I intérieure). Voici les exemples sur le pied gauche, en avant sur la carre extérieure.

| Figure | Entrée → sortie | Point à observer |
|---|---|---|
| [Accolade](programmes/Accolade.json) | LFO → LBI | Le pivot se fait en sens opposé à la courbe. [Comparer avec le trois](programmes/Trois%20et%20accolade.json). |
| [Rocker et contre-rocker](programmes/Rocker%20et%20contre-rocker.json) | LFO → LBO | Les deux gardent la carre extérieure et changent de courbe. Le rocker tourne dans le sens de la première courbe, le contre-rocker dans l’autre sens. |
| [Boucle tracée](programmes/Boucle%20trac%C3%A9e.json) | LFO → LFO | La lame dessine un ovale puis recoupe sa trace à 3,18 s. Le bouton **Croisement** y arrête la lecture. |
| [Choctaw](programmes/Choctaw.json) | LFO → RBI | Le pied, le sens et la carre changent. La courbe s’inverse. |
| [Mohawk](programmes/Mohawk%20et%20choctaw.json) | LFO → RBO | Le pied et le sens changent. La courbe se poursuit sur une carre de même nature. |
| Changement de carre | LFO → LFI | La lame passe à plat, puis s’incline de l’autre côté, sans changement de pied. |
| [Pas chassé](programmes/Pas%20chass%C3%A9%20et%20changement%20de%20carre.json) | LFO → RFI | Le second pied se pose à côté du premier. **Levée** montre la première lame parallèle à la glace. |

### Créer une suite de pas

**+ Suite de pas** prépare un rocker, un contre-rocker et une boucle tracée en une seule case de 12,18 s. Changez le pied, le sens ou la carre de la première ligne. Les pas suivants se règlent automatiquement tant que leurs carres se correspondent. Pour faire un autre enchaînement, utilisez **+ Combo** et ajoutez les pas dans l’ordre souhaité. Treize familles de pas sont réglables. Les croisés et les cross rolls demandent une entrée extérieure. Si le pas précédent se termine à l’intérieur, le studio garde le pied et le sens à l’ajout et prévoit une liaison pour changer de carre. Le trois et le twizzle historiques gardent leurs réglages.

**Même carre** indique une glisse continue de 0,18 s sur le même pied. Si vous choisissez une entrée différente, **Liaison** signale un raccord ordinaire. Le bouton **Reprendre** permet de réaligner la suite lorsque la carre est disponible. Les [deux séries sur pieds opposés](programmes/Trois%20pas%20sur%20chaque%20pied.json) et le [combo de pas et de sauts](programmes/Combo%20de%20pas%20et%20de%20sauts.json) donnent deux exemples. Le studio permet d’étudier ces mouvements. Il n’attribue pas de niveau de compétition.

## Passer du Y au I

Dans **Autres**, choisissez **Pirouette en Y** ou **Pirouette en I**. Pour les enchaîner sur le même pied, ajoutez le Y, cliquez sur **Modifier**, puis sur **+ En I** sous **Même pirouette**. Sur la glace, les boutons arrêtent la lecture sur chaque geste. Sur téléphone, utilisez la liste **Revoir**.

Avec **Ouvrir**, chargez [Pirouettes Y, I et chorégraphie](programmes/Pirouettes%20Y%2C%20I%20et%20chor%C3%A9graphie.json). La première case réunit trois tours en Y, trois en I et trois debout. La deuxième change de pied. La troisième fait suivre le triple Lutz et le triple boucle piqué d’une glisse vers le Y et le I.

| Repère de la première case | À observer |
|---|---|
| Prise · 3,94 s | La main droite vient saisir la bottine droite. |
| En Y · dès 4,76 s | La jambe s’ouvre sur le côté. Le bras gauche dessine une vague. |
| ♪ · 5,96 s | Le geste du bras atteint son amplitude maximale au milieu du deuxième tour. |
| 2 mains · 8,06 s | La seconde main rejoint le patin. La première garde sa prise depuis le Y. |
| En I · dès 8,28 s | La jambe se rapproche de la verticale, devant le buste. |
| Debout · dès 13,23 s | Le patin redescend et les deux bras s’ouvrent. La sortie se termine à 17,61 s. |

Pour travailler sans geste ajouté, ouvrez [En Y](programmes/Pirouette%20en%20Y.json), [En I](programmes/Pirouette%20en%20I.json) ou [Du Y au I](programmes/Du%20Y%20au%20I.json).

## Composer une pirouette chorégraphique

1. Dans **Autres**, choisissez **♪ Chorégraphique**. Pour partir d’une pirouette existante, cliquez sur **Modifier**, puis **♪ Chorégraphier**.
2. Choisissez les positions et leurs appuis. Réglez les tours et la vitesse sur chaque ligne.
3. Choisissez **Bras d’origine**, **Ouverture**, **Vague** ou **Diagonale**. Le Y garde une main sur le patin. Le I et la Biellmann occupent les deux mains.
4. Sous **♪ Temps fort**, choisissez le tour sur lequel accentuer le mouvement. Le menu indique le temps dans la pirouette. Après validation, le losange et le bouton ♪ indiquent ce moment dans le programme entier. Le bouton met la lecture en pause. Le repère reste attaché au tour si vous déplacez la case.
5. Pour ajouter la pirouette à d’autres figures dans une case, utilisez **+ Combo** puis **+ Pirouette chorégraphique**. Vous pouvez aussi ouvrir [le combo de démonstration](programmes/Combo%20avec%20chor%C3%A9graphie.json).

Le temps fort est un repère visuel. Le chargement d’une piste audio est prévu à l’étape 8. Le studio permet d’étudier une tenue courte et rappelle l’objectif de trois tours consécutifs. Il ne valide pas les éléments en compétition.

## Voir les entrées sautées et la Biellmann

Avec **Ouvrir**, chargez [Pirouettes et variations](programmes/Pirouettes%20et%20variations.json). Les trois cases montrent l’assise sautée, l’allongée sautée et une cambrée qui se prolonge en Biellmann. Sélectionnez une case pour la lire. Pour revoir un détail, passez à **0,25×** et utilisez les boutons sur la glace, ou la liste **Revoir** sur téléphone.

### Comparer deux entrées sautées

Dans **Autres**, les cartes **Assise sautée** et **Allongée sautée** ajoutent une entrée sautée à une position existante. Dans **Modifier**, le menu **Entrée** permet aussi de passer de la glisse au saut. Le pied indiqué sous **Réception** est celui de la première position tenue. Le résumé précise le pied d’appel. Changer la réception inverse le sens de rotation et les appuis. Les six tours proposés sur les cartes sont réglables de 1 à 8.

| Figure dans le sens gauche | Appel | Vol | Réception | Premier tour tenu |
|---|---|---|---|---|
| [Assise sautée](programmes/Assise%20saut%C3%A9e.json) · FSSp | Gauche à 1,60 s | 0,46 s, cuisse gauche repliée | Gauche à 2,06 s | 2,64 s |
| [Allongée sautée](programmes/Allong%C3%A9e%20saut%C3%A9e.json) · FCSp | Gauche à 1,60 s | 0,40 s, ciseaux | Droite à 2,00 s | 2,54 s |

Ces temps sont relatifs au début de la figure. **Appel** arrête la lecture au dernier contact. **Vol** montre le milieu de l’envol et **Réception** le premier contact. Pour une figure isolée, **Tenue** cherche un profil dans le premier tour en vue Suivi. En vue Patins, vérifiez l’interruption des traces entre les deux anneaux.

[Comparer les deux entrées en 21,94 s](programmes/Pirouettes%20saut%C3%A9es.json) · [Enchaîner avec douze tours](programmes/Entr%C3%A9e%20saut%C3%A9e%20et%20douze%20tours.json) · [Tester dans un combo](programmes/Combo%20avec%20entr%C3%A9e%20saut%C3%A9e.json)

### Suivre la prise de lame

Dans **Autres**, choisissez **+ Cambrée → Biellmann** ou ouvrez [Cambrée et Biellmann](programmes/Cambr%C3%A9e%20et%20Biellmann.json). L’exemple de 19,62 s réunit deux variations de la position debout. La patineuse tient huit tours en cambrée, puis trois en Biellmann sur le même pied. Les deux lignes ont chacune leur vitesse et leur nombre de tours.

| Repère | Ce que montre le lecteur |
|---|---|
| Cambrée | Buste et tête vers l’arrière, jambe libre repliée. La tenue commence à 4,32 s. |
| Prise | À 10,73 s, la main droite vient chercher la lame droite. En vue Suivi, la caméra se place de ce côté. |
| 2 mains | À 11,27 s, la main gauche rejoint la droite. |
| Biellmann | À partir de 11,76 s, le patin est au-dessus de la tête. La tenue se termine à 14,04 s. |

Pour travailler séparément, ouvrez la [cambrée](programmes/Cambr%C3%A9e.json) ou la [Biellmann](programmes/Biellmann.json). Dans **Modifier**, ajoutez une variation dans **Même pirouette**. Le [combo avec Biellmann](programmes/Combo%20avec%20Biellmann.json) montre comment réunir sauts, entrée sautée, transfert et twizzle. Les durées et les repères illustrent le mouvement simulé. Le studio ne juge ni le niveau ni la validité d’un programme.

## Changer de pied pendant la pirouette

Dans **Autres**, cliquez sur **+ Changer de pied**, puis sur **Ajouter la pirouette**. Cliquez sur la nouvelle case pour lancer les douze tours. Vous pouvez aussi charger le fichier [Douze tours.json](programmes/Douze%20tours.json) avec **Ouvrir**.

| Temps dans cet exemple | Position ou passage | Appui |
|---|---|---|
| 2,60 à 5,30 s | Allongée, 3 tours | Gauche |
| 6,49 à 7,97 s | Assise, 3 tours | Gauche |
| 7,97 à 9,65 s | Changement de pied en rotation | Gauche puis droit |
| 9,65 à 11,13 s | Assise, 3 tours | Droit |
| 12,11 à 13,91 s | Debout, 3 tours | Droit |
| 13,91 à 16,35 s | Ouverture et sortie en arrière | Droit |

Cliquez sur **↔** entre les deux assises pour mettre en pause à **8,81 s**, pendant le double appui. Sur téléphone, choisissez **G → D** dans la liste des positions. Sélectionnez **Patins** et avancez avec les flèches du clavier pour observer le contact de chaque lame. Les boutons **Assise G** et **Assise D** permettent de comparer les positions de part et d’autre du transfert.

Dans **Modifier**, le **pied de départ** détermine le sens de rotation. Pour reprendre la dernière position sur l’autre pied, choisissez **+ Changer de pied**. La colonne **Appui** permet de choisir le pied des autres positions. Si deux positions voisines identiques sont déjà séparées par un changement de pied, retirez l’une des deux lignes pour le supprimer. Le décompte des tours porte sur les positions tenues.

Pour étudier le passage seul, ouvrez [Assise avec changement de pied](programmes/Assise%20avec%20changement%20de%20pied.json) ou [Allongée avec changement de pied](programmes/Allong%C3%A9e%20avec%20changement%20de%20pied.json). [Combo avec transfert](programmes/Combo%20avec%20transfert.json) insère la pirouette entre un 3Lz + 3T et une arabesque.

## Enchaîner des positions sur le même pied

Dans **Autres**, cliquez sur **+ Combiner des positions**. La proposition de départ contient trois tours en allongée, trois en assise et trois debout. Choisissez le pied et l’entrée pour l’ensemble, puis les tours et la vitesse sur chaque ligne. Les flèches changent l’ordre des positions. Validez avec **Ajouter la pirouette** et cliquez sur la case pour la lire.

Pour observer un passage, ouvrez [Pirouette combinée.json](programmes/Pirouette%20combin%C3%A9e.json) et sélectionnez **0,25×**. Les boutons **Allongée**, **Assise** et **Debout** sous la patineuse amènent au premier tour tenu de chaque position. Sur téléphone, utilisez la liste des positions. La vue **Dessus** montre le centre de rotation et la vue **Patins** permet de vérifier que la lame libre reste levée.

| Temps dans cet exemple | Geste |
|---|---|
| 0 à 2,60 s | Entrée et mise en extension sur le pied gauche |
| 2,60 à 5,30 s | Trois tours en allongée |
| 5,30 à 6,49 s | Balayage de la jambe droite et flexion du genou gauche |
| 6,49 à 7,97 s | Trois tours en assise |
| 7,97 à 8,95 s | Redressement et levée des bras |
| 8,95 à 10,75 s | Trois tours debout |
| 10,75 à 13,33 s | Ouverture et sortie sur le pied droit |

**Dans une case existante**, cliquez sur **Modifier**, puis ajoutez une position dans la ligne **Même pirouette**. Dans **+ Combo**, le bouton **Même pirouette** entre deux pirouettes compatibles les réunit en conservant la première entrée. Si leurs appuis diffèrent, le bouton **Changer de pied** les réunit avec un transfert. Le bouton **Séparer en figures** rétablit une glisse entre les positions.

Pour essayer une pirouette sur le pied droit entre des sauts et une arabesque, ouvrez [Combo avec pirouette.json](programmes/Combo%20avec%20pirouette.json). Les programmes enregistrés précédemment gardent leurs glisses.

## Régler les trois pirouettes

1. Dans **Autres**, ajoutez une pirouette assise, debout ou allongée. Sur sa case, cliquez sur **Modifier**. Dans **+ Combo**, les réglages apparaissent sous chaque pirouette ajoutée.
2. Choisissez le **pied d’appui**, de **1 à 8 tours**, une **vitesse** de 80 %, 100 % ou 120 % et une **entrée**. Le pied gauche entraîne une rotation vers la gauche et une sortie sur le droit. Le pied droit inverse le mouvement et les appuis.
3. Comparez la durée de la tenue et la durée totale sous les réglages. **En arrière** ajoute une approche de 1,80 s avec un demi-tour sur le pied d’appui avant la courbe avant. La vitesse de rotation agit sur les tours tenus. Le ralenti du lecteur continue de s’appliquer à tout le programme.
4. Cliquez sur **Enregistrer** dans la fenêtre, puis sur la case pour la lire. **Réinitialiser** rétablit les réglages de la figure sélectionnée. Pour exporter le programme, cliquez sur **Enregistrer** en haut de l’écran.

Pour comparer les réglages, chargez [Pirouettes réglables.json](programmes/Pirouettes%20r%C3%A9glables.json) avec **Ouvrir**. Vous verrez quatre tours en allongée sur le pied gauche à 80 %, cinq tours en assise sur le pied droit à 100 % après une approche arrière et six tours debout sur le pied droit à 120 %. Les trois cases sont reliées par des glisses.

## Voir la pirouette allongée

Dans **Autres**, cliquez sur le **+** de **Pirouette allongée** (`CSp`). Pour l’étudier seule, enregistrez le programme en cours, puis chargez [Pirouette allongée.json](programmes/Pirouette%20allong%C3%A9e.json) avec **Ouvrir**.

La patineuse entre sur le dehors avant gauche, resserre sa courbe et tend la jambe droite derrière elle. De **2,60 à 5,30 s**, les trois tours défilent un par un. En vue **Suivi** à **0,25×**, faites une pause vers **3,42 s** pour voir de profil le genou libre au-dessus de la hanche. Passez en vue **Dessus** pour observer le centrage, puis en vue **Patins** pour suivre le transfert sur le pied droit à la sortie.

Pour l’intégrer dans **+ Combo**, essayez **2Lz → Pirouette allongée → Arabesque**. Le studio insère une glisse de chaque côté de la pirouette. Pour poursuivre la rotation en position basse, ajoutez **+ Assise** dans la ligne **Même pirouette**.

## Voir la pirouette debout

Dans **Autres**, cliquez sur le **+** de **Pirouette debout** (`USp`), puis sur sa case pour la lire. Pour la regarder seule, utilisez **Ouvrir** avec [Pirouette debout.json](programmes/Pirouette%20debout.json). Enregistrez le programme en cours avant de le remplacer.

La patineuse entre sur le dehors avant gauche, resserre la courbe, se redresse et lève les bras. Les trois tours tenus sur le pied gauche sont repérés de 3,00 à 4,80 s. Ensuite, les bras s’ouvrent et la patineuse passe sur le pied droit pour sortir en arrière. Essayez **Patins** à **0,25×** pour observer la lame libre, puis **Dessus** pour le centrage.

Une case **+ Combo** peut inclure cette figure entière. La tenue par défaut est de trois tours. Pour ajouter une autre position, utilisez **Modifier** dans sa case.

## Choisir les rotations

Dans **Sauts**, cliquez sur le code souhaité puis sur le **+** de la ligne. Le bouton actif indique le saut à ajouter. On peut aussi faire glisser la vignette vers le programme. Dans une case existante, cliquez sur **Modifier**, changez le nombre de tours dans la liste et enregistrez. Les autres mouvements restent accessibles dans **Autres**.

| Saut | Variantes | Appel pour une rotation vers la gauche |
|---|---|---|
| Lutz | 1Lz à 4Lz | Arrière extérieur gauche, piqué droit |
| Boucle piqué | 1T à 4T | Arrière extérieur droit, piqué gauche |
| Salchow | 1S à 4S | Arrière intérieur gauche, balayage droit |
| Boucle | 1Lo à 4Lo | Arrière extérieur droit, jambe gauche croisée devant |
| Flip | 1F à 4F | Arrière intérieur gauche, piqué droit |
| Axel | 1A à 4A | Avant extérieur gauche, de 1,5 à 4,5 tours |
| Euler | Eu | Arrière extérieur droit, un tour et réception arrière intérieure gauche |

Les six premières familles se réceptionnent en arrière sur la carre extérieure droite. Les rotations sont comptées sur le geste complet, de l’appel à la réception. Le bassin commence déjà à tourner sur la glace.

## Composer une case

Cliquez sur **+ Combo** dans la barre du programme. Ajoutez les éléments, réglez les rotations de chaque saut, réordonnez les lignes avec les flèches et validez. Pour partir d’une case existante, utilisez **Modifier** ou **+ Combo**. **Dissocier** la transforme en figures séparées.

La ligne entre deux éléments annonce le raccord retenu. Une réception droite permet d’enchaîner directement vers le boucle piqué, le boucle ou l’Euler. Après l’Euler, le pied gauche permet un Salchow ou un flip. L’Axel se prépare par un pas depuis le pied droit ou par un trois depuis la réception de l’Euler. Les autres associations et les cases séparées conservent une liaison en glisse.

Pour étudier les appuis, passez en vue **Patins** à **0,25×** et avancez avec les flèches du clavier. La trace verte suit la lame gauche, la trace orange suit la droite. Les gestes sont des simulations pédagogiques. Le studio accepte des répétitions et des groupes libres sans attribuer de points ni valider un programme de compétition.

## Où intervenir

| Travail | Point de départ |
|---|---|
| Ajouter une figure | [Guide pratique](docs/Integration.md) et [fiches JSON](config/figures/) |
| Changer l’ordre de la bibliothèque, la démo ou les modèles | [Catalogue](config/catalog.json) |
| Modifier un seul saut | [Sa fiche](config/sauts/) et le [guide des sauts](docs/Integration.md#sauts-et-rotations) |
| Modifier une famille de sauts | [Son module](src/figures/sauts/), un fichier par famille |
| Régler l’appui et les reprises d’une famille | [Familles de sauts](config/sauts.json) |
| Régler les pirouettes | [Configuration](config/pirouettes.json), [appuis](outils/appuis_pirouettes.py) et [lecture des tours](src/web/spins.js) |
| Modifier une position de pirouette | [Assise](src/figures/assise.py), [debout](src/figures/debout.py) ou [allongée](src/figures/camel.py) |
| Modifier l’entrée ou la sortie de toutes les pirouettes | [Socle commun](src/engine/socle_pirouette.py) |
| Combiner les positions | [Articulations](src/engine/positions.py), [rotation continue](src/web/positions.js) et [éditeur](src/web/positionEditor.js) |
| Changer de pied | [Appuis et sortie](src/engine/footwork.py), [vitesses angulaires](src/web/footwork.js) et [essais](tests/transfert.cjs) |
| Adapter les entrées sautées | [Appel et vol](src/figures/envol.py), [raccord au premier tour](src/web/flying.js) et [essais](tests/envol.cjs) |
| Adapter la cambrée ou la Biellmann | [Pose et prise de lame](src/figures/cambree.py), [variations](src/web/variations.js) et [contacts](tests/cambree.cjs) |
| Adapter le Y ou le I | [Positions et bottine](src/figures/extensions.py), [passages](src/web/variations.js) et [essais](tests/extensions.cjs) |
| Modifier les mouvements de bras et le repère | [Chorégraphie](src/web/choreo.js), [éditeur](src/web/positionEditor.js) et [lecteur](src/web/interface.js) |
| Modifier la prise d’une spirale en Y ou Biellmann | [Gestes des spirales](src/figures/gestes_spirale.py), séparés de ceux des pirouettes |
| Ajouter un pas | [Animation](src/figures/pas.py), [carres et appuis](outils/appuis_pas.py), [combinaisons](src/web/steps.js) et [contrôles](tests/pas.cjs) |
| Modifier le schéma et les arrêts du pas | [Guide de lecture](src/web/stepStudy.js) |
| Modifier les gestes | [Modules Python](src/figures/) |
| Modifier le squelette, les contacts et les raccords | [Moteur](src/engine/) |
| Créer une apparence ou modifier la piste | [Modèles](src/models/) |
| Personnaliser la tête | [Mode d’emploi](docs/Personnages.md), [curseurs](src/web/tete.js), [pièces](config/tetes.json) et [contrôles](tests/tete.cjs) |
| Ajouter une coiffure | [Coiffures](src/models/coiffures/), un fichier par coiffure, et [guide](docs/Integration.md#ajouter-une-coiffure-ou-un-curseur) |
| Modifier les commandes et le rendu | [Interface web](src/web/) |
| Comprendre le moteur et les quatre types de cases prévus | [Architecture](docs/Architecture.md) |
| Suivre les étapes, les essais et la prochaine tâche | [Feuille de route](docs/Feuille-de-route.md) |
| Comparer le catalogue aux programmes réels | [Bilan de compétition 2026-2027](docs/Bilan-competition-2026-2027.md) |
| Reconstruire et contrôler | [Outils](outils/) et [tests](tests/) |

Les fichiers de **generated/** et **index.html** sont reconstruits à partir des sources. Faites vos changements dans **src/** et **config/**. Le dossier **vendor/** contient Three.js avec sa licence, et la tête réaliste tirée de GNM Head (Google, Apache 2.0) avec sa licence et la liste des modifications.

## Reconstruire depuis le dossier du projet

Depuis PowerShell avec Blender 5.1 installé à son emplacement habituel, lancez la commande suivante.

```powershell
& 'C:/Program Files/Blender Foundation/Blender 5.1/blender.exe' -b --factory-startup --python-exit-code 1 -P outils/build.py
```

La commande complète régénère les données puis index.html. Pour les seuls mouvements, ajoutez `-- motion-only`. Pour les seules géométries, ajoutez `-- models-only`. Après tout changement du squelette, du catalogue des modèles ou de la structure des données, relancez la commande complète.

Avec Python 3, la première commande ci-dessous suffit après un changement limité à l’interface. La seconde contrôle la cohérence du projet.

```powershell
python outils/pack.py
python tests/verifier.py
```

Pour lancer tous les contrôles en parallèle, y compris l’indépendance des sauts, utilisez la commande suivante. Elle emploie le Python fourni avec Blender. Si Blender est installé ailleurs, indiquez son dossier dans la variable `BLENDER_HOME`.

```powershell
node tests/tout.cjs
```

Git suit les sources. **generated/** et **index.html** n’y figurent pas, car la compilation les recrée. Après un changement de branche, relancez la commande complète.

Pour tester les raccords du lecteur avec Node.js, lancez `node tests/enchainements.cjs`. Ce test vérifie toutes les paires dans les deux modes et un échantillon de groupes de trois figures.

Actualisez le navigateur et cliquez sur **Démo** pour vérifier la version courante. Le navigateur peut avoir conservé un programme précédent.
