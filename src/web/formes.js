// Formes typées : nez, yeux, bouche, menton, contour du visage, oreilles, mâchoire, crâne. Une ligne par forme : la recette part du visage moyen, puis se pose comme un morceau d'un autre visage.
// Pour en ajouter une : une ligne ici, un identifiant jamais utilisé, puis outils/pack.py.
// Mesures en millimètres sur la tête de départ. Positif : vers l'avant, vers le haut, vers l'extérieur.
const recetteNez=o=>({zones:[
 ['racine',[0,-103,84],[9,14,11],v=>[0,v,0]],          // entre les yeux
 ['dos',[0,-114,66],[9,14,13],v=>[0,v,0]],             // toute l'arête : plus ou moins bombée
 ['bosse',[0,-113,69],[7,12,6.5],v=>[0,v,0]],          // une bosse courte
 ['dosLarge',[8,-108,66],[8,14,17],v=>[v,0,0]],
 ['bout',[0,-121,49],[12,14,11],v=>[0,v,0]],
 ['boutHaut',[0,-121,47],[13,15,11],v=>[0,0,v]],
 ['boutLarge',[7,-118,47],[8,11,10],v=>[v,.25*v,0]],
 ['ailes',[14,-107,41],[8,12,9],v=>[v,0,0]],
 ['ailesHaut',[14,-107,39],[7,11,7],v=>[0,0,v]],
 ['cloison',[0,-114,38],[6,9,5],v=>[0,0,v]],
 ['longueur',[0,-114,45],[19,24,15],v=>[0,0,v]]        // négatif : nez plus long
].filter(([k])=>o[k]).map(([k,c,r,d])=>({c,r,d:d(o[k])})),traits:o.traits||{}});
// Les yeux se composent surtout avec les curseurs existants ; zones complète ce qu'ils ne savent pas faire.
const recetteYeux=(traits,o={})=>({traits,zones:[
 ['etire',[45,-85,86],[11,13,10],v=>[v,-.35*v,0]],     // coin extérieur vers la tempe
 ['etireDedans',[15,-93,85],[6,10,7],v=>[-v,0,0]],
 ['plein',[31,-92,97],[17,10,5.5],v=>[0,v,-.45*v]],    // paupière du haut remplie : le pli s'efface
 ['bride',[17,-92,87.5],[5,8,5.5],v=>[.55*v,.8*v,-.75*v]], // pli qui couvre le coin intérieur
 ['creux',[30,-90,99],[17,10,6],v=>[0,-v,0]],
 ['rondHaut',[31,-93,91],[10,9,5],v=>[0,0,v]],
 ['rondBas',[31,-92,80.5],[10,9,4.5],v=>[0,0,-v]],
 ['bombe',[30,-93,87],[17,12,13],v=>[0,v,0]]
].filter(([k])=>o[k]).map(([k,c,r,d])=>({c,r,d:d(o[k])}))});
const FORMES_NEZ=[
 {id:'nez-droit',name:'Droit',...recetteNez({dos:1,racine:1,dosLarge:-1,ailes:-1})},
 {id:'nez-fin',name:'Fin',...recetteNez({dosLarge:-2.6,boutLarge:-3,ailes:-3.8,bout:1})},
 {id:'nez-large',name:'Large',...recetteNez({dosLarge:2.2,boutLarge:2.6,ailes:3.2})},
 {id:'nez-petit',name:'Petit',...recetteNez({traits:{nez_taille:-.8}})},
 {id:'nez-grand',name:'Grand',...recetteNez({traits:{nez_taille:.9}})},
 {id:'nez-court',name:'Court',...recetteNez({longueur:5.5,dos:1.4,boutLarge:1.2})},
 {id:'nez-long',name:'Long',...recetteNez({longueur:-6,bout:1})},
 {id:'nez-retrousse',name:'Retroussé',...recetteNez({dos:-2.6,boutHaut:5,bout:.8,cloison:1})},
 {id:'nez-bosse',name:'À bosse',...recetteNez({bosse:5.5,boutHaut:-1,dosLarge:.8})},
 {id:'nez-aquilin',name:'Aquilin',...recetteNez({racine:1.2,bosse:3,dos:1.6,boutHaut:-3.6,dosLarge:-2,ailes:-2.2,boutLarge:-1.2})},
 {id:'nez-busque',name:'Busqué',...recetteNez({racine:4.5,dos:7,boutHaut:-1,bout:.5,dosLarge:1.6,ailes:1})},
 {id:'nez-grec',name:'Grec',...recetteNez({racine:9.5,dos:3,boutHaut:1.8,dosLarge:1})},
 {id:'nez-epate',name:'Épaté',...recetteNez({racine:-1.5,dos:-2,bout:-3.5,boutLarge:3,ailes:5.2,dosLarge:1.6,ailesHaut:-1})},
 {id:'nez-rond',name:'Bout rond',...recetteNez({dos:-.8,boutLarge:3.6,bout:2,ailes:.8})},
 {id:'nez-pointu',name:'Pointu',...recetteNez({bout:5,boutLarge:-2.6,ailes:-1.5})},
 {id:'nez-creuse',name:'Creusé',...recetteNez({racine:-2,dos:-5.2,bout:1.4,boutHaut:1.2})},
 {id:'nez-tombant',name:'Tombant',...recetteNez({boutHaut:-5.5,cloison:-1.5,bout:1.5,boutLarge:2.2,dos:-1.5,ailesHaut:1})},
 {id:'nez-crochu',name:'Crochu',...recetteNez({bosse:4.5,dos:3.4,boutHaut:-6,cloison:-1.8,ailesHaut:2,ailes:1.6})},
 {id:'nez-plat',name:'Plat',...recetteNez({racine:-4.5,dos:-5,bout:-7,ailes:1.6,boutLarge:1})},
 {id:'nez-narines',name:'Narines larges',...recetteNez({ailes:4.6,ailesHaut:1.8,boutLarge:-.8,traits:{narines_ouverture:.7}})}
];
const FORMES_YEUX=[
 {id:'yeux-amande',name:'En amande',...recetteYeux({yeux_inclinaison:.35,yeux_ouverture:.05,coin_externe:.3,oeil_taille:.35},{etire:2,etireDedans:.8,creux:.8})},
 {id:'yeux-ronds',name:'Ronds',...recetteYeux({yeux_ouverture:.8,paupiere_pli:.2},{etire:-2.4,rondHaut:2.2,rondBas:1.5})},
 {id:'yeux-grands',name:'Grands',...recetteYeux({oeil_taille:1,yeux_ouverture:.45})},
 {id:'yeux-petits',name:'Petits',...recetteYeux({oeil_taille:-1,yeux_ouverture:-.15,paupiere_pli:.35})},
 {id:'yeux-etires',name:'Étirés',...recetteYeux({yeux_ouverture:-.45,yeux_inclinaison:.1,paupiere_pli:.35,yeux_ecart:.15},{etire:3,etireDedans:1.6})},
 {id:'yeux-chat',name:'De chat',...recetteYeux({yeux_inclinaison:1.35,coin_externe:.8,coin_interne:-.6,yeux_ouverture:-.1,sourcil_pente:.8},{etire:1.4})},
 {id:'yeux-tombants',name:'Tombants',...recetteYeux({yeux_inclinaison:-.9,coin_externe:-1,paupiere_lourde:.3})},
 {id:'yeux-sans-pli',name:'Sans pli',...recetteYeux({paupiere_pli:-.6,yeux_ouverture:-.20,yeux_inclinaison:.25},{plein:3.4,etire:1.2})},
 {id:'yeux-pli-fin',name:'Pli discret',...recetteYeux({paupiere_pli:-.3,yeux_inclinaison:.2,yeux_ouverture:.3},{plein:1.5,bombe:.8})},
 {id:'yeux-brides',name:'Coin couvert',...recetteYeux({paupiere_pli:-.5,yeux_ouverture:-.15,yeux_inclinaison:.35},{plein:2.6,bride:4.5,etire:1.5})},
 {id:'yeux-pli-marque',name:'Pli marqué',...recetteYeux({paupiere_pli:.8,yeux_ouverture:.25},{creux:1.2})},
 {id:'yeux-lourds',name:'Paupière lourde',...recetteYeux({paupiere_lourde:1,yeux_ouverture:-.3},{plein:2.6})},
 {id:'yeux-voiles',name:'Voilés',...recetteYeux({yeux_ouverture:-.2,yeux_enfonces:-.5,coin_externe:-.4,sourcil_hauteur:.5,paupiere_pli:.2},{rondHaut:-2.6})},
 {id:'yeux-enfonces',name:'Enfoncés',...recetteYeux({yeux_enfonces:1,paupiere_pli:.6},{creux:2})},
 {id:'yeux-saillants',name:'Saillants',...recetteYeux({yeux_enfonces:-.8,yeux_ouverture:.45})},
 {id:'yeux-rapproches',name:'Rapprochés',...recetteYeux({yeux_ecart:-.9})},
 {id:'yeux-ecartes',name:'Écartés',...recetteYeux({yeux_ecart:.9})},
 {id:'yeux-mi-clos',name:'Mi-clos',...recetteYeux({yeux_ouverture:-.9,paupiere_pli:.4},{rondHaut:-1.2,rondBas:-1.4})},
 {id:'yeux-cernes',name:'Poches',...recetteYeux({poches:2,paupiere_lourde:.3,yeux_enfonces:.3})},
 {id:'yeux-vifs',name:'Vifs',...recetteYeux({yeux_ouverture:.8,yeux_inclinaison:.5,coin_interne:-.8,sourcil_hauteur:.6,sourcil_arc:.8,oeil_taille:-.3},{etire:1,creux:1})}
];
// Même principe pour la bouche et le menton : une liste de zones nommées, puis une ligne par forme.
const recette=table=>o=>({traits:o.traits||{},zones:table.filter(([k])=>o[k]).flatMap(([k,...zones])=>zones.map(([c,r,d])=>({c,r,d:d(o[k])})))});
const recetteBouche=recette([
 ['large',[[21,-103,17.5],[11,14,10],v=>[v,-.25*v,0]]],
 ['haut',[[0,-112,27.5],[17,9,4.8],v=>[0,.3*v,v]]],              // bord de la lèvre du haut
 ['bas',[[0,-111,7],[16,9,5],v=>[0,.3*v,-v]]],                   // bord de la lèvre du bas
 ['volumeHaut',[[0,-113,23.5],[17,9,5],v=>[0,v,0]]],
 ['volumeBas',[[0,-113,11.5],[16,9,5],v=>[0,v,0]]],
 ['arc',[[6,-112,28],[3.6,8,4],v=>[0,0,v]],[[0,-113,27.5],[2.8,8,4],v=>[0,0,-.9*v]]],
 ['perle',[[0,-113,20.5],[5,9,4],v=>[0,.7*v,-.6*v]]],            // petite pointe au milieu de la lèvre du haut
 ['coins',[[23,-101,17.5],[8,11,6.5],v=>[0,0,v]]],
 ['cotes',[[13,-109,26],[6,9,5],v=>[0,.3*v,v]],[[12,-108,8],[6,9,5],v=>[0,.2*v,-v]]], // épaisseur près des coins
 ['avance',[[0,-108,17],[27,24,14],v=>[0,v,0]]]
]);
const FORMES_BOUCHE=[
 {id:'bouche-fine',name:'Fine',...recetteBouche({traits:{levre_haute:-.45,levre_basse:-.5},haut:-3.2,bas:-3.6,volumeHaut:-2,volumeBas:-2.2})},
 {id:'bouche-pulpeuse',name:'Pulpeuse',...recetteBouche({haut:3,bas:3.8,volumeHaut:2.6,volumeBas:2.8,cotes:1.4})},
 {id:'bouche-large',name:'Large',...recetteBouche({large:6})},
 {id:'bouche-petite',name:'Petite',...recetteBouche({traits:{bouche_taille:-1},large:-2.5})},
 {id:'bouche-coeur',name:'En cœur',...recetteBouche({large:-3.5,arc:2.6,haut:1.2,bas:1.6,volumeBas:1.6,cotes:-1.2})},
 {id:'bouche-arc',name:'Arc marqué',...recetteBouche({arc:3.4,large:1.5,haut:.5})},
 {id:'bouche-plate',name:'Arc effacé',...recetteBouche({arc:-3,haut:-1.6,cotes:.6,large:2,bas:1.2})},
 {id:'bouche-haut',name:'Haut charnu',...recetteBouche({haut:3.6,volumeHaut:3.2,bas:-2.4,volumeBas:-1.6})},
 {id:'bouche-bas',name:'Bas charnu',...recetteBouche({bas:4,volumeBas:3.2,haut:-2.6,volumeHaut:-1.6})},
 {id:'bouche-relevee',name:'Coins relevés',...recetteBouche({coins:4.2,large:2})},
 {id:'bouche-tombante',name:'Coins tombants',...recetteBouche({coins:-4.2,large:.5})},
 {id:'bouche-boudeuse',name:'Boudeuse',...recetteBouche({avance:2,volumeBas:3,bas:1.6,coins:-2.4,large:-2})},
 {id:'bouche-avancee',name:'Avancée',...recetteBouche({avance:5.5})},
 {id:'bouche-rentree',name:'Rentrée',...recetteBouche({avance:-4.5,volumeHaut:-1})},
 {id:'bouche-longue',name:'Longue et fine',...recetteBouche({traits:{levre_haute:-.35,levre_basse:-.4},large:7,haut:-3,bas:-3.4,volumeHaut:-2,volumeBas:-2})},
 {id:'bouche-perle',name:'Pointe centrale',...recetteBouche({perle:3.4,arc:1.8,haut:.4,large:-1.8,bas:.8})},
 {id:'bouche-ourlee',name:'Ourlée',...recetteBouche({cotes:2.8,haut:1.4,bas:1.6,large:2.5})},
 {id:'bouche-ronde',name:'Ronde',...recetteBouche({large:-5,haut:2,bas:2.6,volumeHaut:1.6,volumeBas:2,cotes:1})}
];
const recetteMenton=recette([
 ['avance',[[0,-106,-15],[24,24,13],v=>[0,v,0]]],
 ['long',[[0,-94,-27],[32,34,18],v=>[0,0,-v]]],                   // positif : vers le bas
 ['large',[[22,-92,-19],[24,34,20],v=>[v,.15*v,0]]],
 ['pointe',[[0,-101,-24],[8,16,10],v=>[0,.5*v,-v]]],
 ['angles',[[20,-94,-22],[15,24,15],v=>[.8*v,.5*v,-.6*v]]],
 ['boule',[[0,-107,-13],[11,12,9],v=>[0,v,0]]],
 ['fossette',[[0,-107,-13],[3.4,9,4.5],v=>[0,-v,0]]],
 ['fente',[[0,-105,-17],[2.8,12,11],v=>[0,-v,0]]],
 ['pli',[[0,-106,0],[17,9,4.5],v=>[0,-v,0]]],
 ['dessous',[[0,-72,-33],[24,24,11],v=>[0,0,-v]]],
 ['cotes',[[30,-82,-16],[20,30,17],v=>[v,.3*v,0]]]
]);
const FORMES_MENTON=[
 {id:'menton-rond',name:'Rond',...recetteMenton({boule:1.5,angles:-2,long:.5})},
 {id:'menton-pointu',name:'Pointu',...recetteMenton({pointe:3.6,large:-2.6,cotes:-2})},
 {id:'menton-carre',name:'Carré',...recetteMenton({angles:4,large:1.8,pointe:-1.6})},
 {id:'menton-large',name:'Large',...recetteMenton({large:5,cotes:2})},
 {id:'menton-fin',name:'Fin',...recetteMenton({large:-2.8,cotes:-4.5})},
 {id:'menton-long',name:'Long',...recetteMenton({long:7})},
 {id:'menton-court',name:'Court',...recetteMenton({long:-6.5})},
 {id:'menton-avance',name:'Avancé',...recetteMenton({avance:6})},
 {id:'menton-fuyant',name:'Fuyant',...recetteMenton({avance:-6.5,pli:-1})},
 {id:'menton-galoche',name:'En galoche',...recetteMenton({avance:5.5,long:4,pointe:2,pli:2.5})},
 {id:'menton-boule',name:'En boule',...recetteMenton({boule:5.5,pli:1.5,long:-1.5})},
 {id:'menton-fossette',name:'Fossette',...recetteMenton({fossette:3.8,boule:2.4,long:-1.5})},
 {id:'menton-fendu',name:'Fendu',...recetteMenton({fente:4.6,angles:3,avance:2.5})},
 {id:'menton-pli',name:'Pli marqué',...recetteMenton({pli:5,avance:2.5,long:1.5})},
 {id:'menton-plat',name:'Plat',...recetteMenton({boule:-3,pli:-2.5,angles:1.5})},
 {id:'menton-double',name:'Double menton',...recetteMenton({dessous:8,cotes:2.5,boule:1})},
 {id:'menton-lourd',name:'Lourd',...recetteMenton({large:3.5,long:5,angles:2,avance:2,cotes:2})},
 {id:'menton-petit',name:'Petit',...recetteMenton({long:-4,large:-3.5,avance:-3,cotes:-2})}
];
const recetteContour=recette([
 ['frontLarge',[[56,-52,124],[26,46,26],v=>[v,.2*v,0]]],
 ['frontHaut',[[0,-40,152],[85,95,32],v=>[0,0,v]]],
 ['tempes',[[64,-42,102],[17,34,18],v=>[v,0,0]]],
 ['pommettes',[[57,-62,60],[18,28,15],v=>[v,.5*v,0]]],
 ['joues',[[48,-68,28],[21,32,20],v=>[v,.5*v,0]]],
 ['creux',[[49,-70,33],[13,22,15],v=>[-v,-.8*v,0]]],
 ['machoire',[[51,-46,4],[24,40,22],v=>[v,0,0]]],
 ['angle',[[53,-28,6],[17,24,15],v=>[v,0,-.5*v]]],               // coin de la mâchoire, sous l'oreille
 ['menton',[[24,-90,-16],[25,34,22],v=>[v,.1*v,0]]],
 ['pointe',[[0,-98,-24],[13,22,13],v=>[0,.4*v,-v]]],
 ['bas',[[0,-70,-14],[75,75,25],v=>[0,0,-v]]]                    // positif : bas du visage plus long
]);
const FORMES_CONTOUR=[
 {id:'contour-ovale',name:'Ovale',...recetteContour({frontLarge:1.5,pommettes:1,machoire:-3,angle:-2,menton:-1.5,bas:3,frontHaut:2})},
 {id:'contour-rond',name:'Rond',...recetteContour({joues:5.5,machoire:4,pommettes:3,bas:-5,frontHaut:-3,angle:-2,menton:2.5})},
 {id:'contour-carre',name:'Carré',...recetteContour({angle:8,machoire:4.5,menton:4,frontLarge:4,bas:-2.5,tempes:2})},
 {id:'contour-rectangle',name:'Rectangle',...recetteContour({angle:6,machoire:2.5,menton:3,frontLarge:2,bas:6,frontHaut:6})},
 {id:'contour-long',name:'Long',...recetteContour({bas:8,frontHaut:9,joues:-2,pommettes:-1.5})},
 {id:'contour-coeur',name:'En cœur',...recetteContour({frontLarge:5.5,tempes:3,pommettes:3.5,machoire:-5,angle:-3.5,menton:-3,pointe:3.5})},
 {id:'contour-losange',name:'Losange',...recetteContour({pommettes:7.5,frontLarge:-5.5,tempes:-2,machoire:-3.5,angle:-3,menton:-2.5,pointe:2})},
 {id:'contour-triangle',name:'Triangle',...recetteContour({frontLarge:-6,tempes:-3,machoire:6.5,angle:6,menton:3,joues:2})},
 {id:'contour-inverse',name:'Triangle inversé',...recetteContour({frontLarge:8,tempes:5,joues:-3,machoire:-6,angle:-4,menton:1,frontHaut:3})},
 {id:'contour-poire',name:'Poire',...recetteContour({joues:7,machoire:7.5,frontLarge:-4,menton:4,bas:1})},
 {id:'contour-court',name:'Court',...recetteContour({bas:-7.5,frontHaut:-7})},
 {id:'contour-large',name:'Large',...recetteContour({pommettes:5,joues:3,machoire:4.5,frontLarge:5,tempes:3})},
 {id:'contour-etroit',name:'Étroit',...recetteContour({pommettes:-4,joues:-2.5,machoire:-4.5,frontLarge:-4,tempes:-2.5})},
 {id:'contour-creux',name:'Joues creuses',...recetteContour({creux:7.5,pommettes:1.5})},
 {id:'contour-plein',name:'Joues pleines',...recetteContour({joues:7.5,creux:-2.5,machoire:1})},
 {id:'contour-pommettes',name:'Pommettes hautes',...recetteContour({pommettes:7,creux:1,bas:1.5})},
 {id:'contour-machoire',name:'Mâchoire forte',...recetteContour({angle:9.5,machoire:3,menton:1.5,creux:1.5})},
 {id:'contour-delicat',name:'Mâchoire fine',...recetteContour({angle:-5,machoire:-6,menton:-2,joues:-1})},
 {id:'contour-front',name:'Front haut',...recetteContour({frontHaut:10,frontLarge:2.5})},
 {id:'contour-anguleux',name:'Anguleux',...recetteContour({pommettes:5,creux:4.5,angle:8,menton:3.5,machoire:-1})}
];
const recetteOreilles=recette([
 ['haut',[[77,1,80],[13,18,14],v=>[0,0,v]]],
 ['pointe',[[80,6,80],[8,7,7],v=>[.15*v,-.45*v,v]]],
 ['lobe',[[68,-2,34],[10,12,10],v=>[0,0,-v]]],
 ['lobeLarge',[[69,2,38],[9,11,10],v=>[.3*v,-v,0]]],
 ['large',[[80,11,64],[12,11,23],v=>[0,-v,0]]],                  // bord arrière
 ['ecart',[[84,8,74],[8,14,14],v=>[v,0,0]]],                    // haut écarté de la tête
 ['coin',[[81,9,78],[8,7,7],v=>[.2*v,-1.1*v,.2*v]],[[77,-7,80],[9,7,7],v=>[0,.5*v,.6*v]]],
 ['bord',[[83,9,69],[6,7,15],v=>[v,-.5*v,0]],[[79,11,52],[6,7,10],v=>[.8*v,-.6*v,0]]],
 ['incline',[[79,4,77],[13,17,15],v=>[0,-v,0]],[[69,-3,38],[11,14,13],v=>[0,.7*v,0]]]
]);
const FORMES_OREILLES=[
 {id:'oreilles-petites',name:'Petites',...recetteOreilles({traits:{oreille_taille:-1},haut:-2,lobe:-1.5})},
 {id:'oreilles-grandes',name:'Grandes',...recetteOreilles({traits:{oreille_taille:1},haut:2,large:2,lobe:1.5})},
 {id:'oreilles-rondes',name:'Rondes',...recetteOreilles({large:3.5,haut:-1,coin:2,lobe:-4})},
 {id:'oreilles-longues',name:'Longues',...recetteOreilles({haut:6.5,lobe:5,large:-1.5})},
 {id:'oreilles-courtes',name:'Courtes',...recetteOreilles({haut:-6,lobe:-3,large:1})},
 {id:'oreilles-larges',name:'Larges',...recetteOreilles({large:7})},
 {id:'oreilles-etroites',name:'Étroites',...recetteOreilles({large:-6.5})},
 {id:'oreilles-decollees',name:'Décollées',...recetteOreilles({traits:{oreilles:1},ecart:3})},
 {id:'oreilles-collees',name:'Collées',...recetteOreilles({traits:{oreilles:-.3},large:1})},
 {id:'oreilles-haut',name:'Haut écarté',...recetteOreilles({ecart:7,haut:1})},
 {id:'oreilles-lobe',name:'Grand lobe',...recetteOreilles({lobe:4.5,lobeLarge:4})},
 {id:'oreilles-attache',name:'Lobe attaché',...recetteOreilles({lobe:-4.5,lobeLarge:-4})},
 {id:'oreilles-pointues',name:'Un peu pointues',...recetteOreilles({pointe:7})},
 {id:'oreilles-lutin',name:'De lutin',...recetteOreilles({pointe:15,haut:4,ecart:2})},
 {id:'oreilles-carrees',name:'Carrées',...recetteOreilles({coin:6.5,lobe:-1})},
 {id:'oreilles-inclinees',name:'Inclinées',...recetteOreilles({incline:7})},
 {id:'oreilles-droites',name:'Droites',...recetteOreilles({incline:-6})},
 {id:'oreilles-epaisses',name:'Bord épais',...recetteOreilles({bord:4,lobeLarge:2})}
];
const recetteMachoire=recette([
 ['large',[[50,-48,4],[24,42,22],v=>[v,0,0]]],
 ['angle',[[54,-26,8],[16,22,15],v=>[v,0,-.35*v]]],              // coin sous l'oreille, vers l'extérieur
 ['bas',[[53,-26,4],[17,27,17],v=>[0,0,-v]]],                    // coin plus bas
 ['muscle',[[59,-38,25],[14,20,15],v=>[v,.1*v,0]]],
 ['ligne',[[41,-64,-11],[16,27,10],v=>[.8*v,.35*v,-.35*v]],[[34,-48,-30],[20,28,9],v=>[0,0,1.1*v]]],
 ['bajoue',[[44,-64,-5],[18,27,15],v=>[.8*v,.4*v,-.9*v]]],
 ['avance',[[0,-95,-4],[48,42,20],v=>[0,v,0]]]
]);
const FORMES_MACHOIRE=[
 {id:'machoire-carree',name:'Carrée',...recetteMachoire({angle:7,large:2.5,bas:2})},
 {id:'machoire-large',name:'Large',...recetteMachoire({large:6,angle:2})},
 {id:'machoire-etroite',name:'Étroite',...recetteMachoire({large:-5.5,angle:-3})},
 {id:'machoire-v',name:'En V',...recetteMachoire({angle:-3,bas:-3,large:-4.5,ligne:1.5})},
 {id:'machoire-u',name:'En U',...recetteMachoire({large:4,angle:-5.5,bas:-3.5,ligne:1.5,bajoue:1})},
 {id:'machoire-haute',name:'Angle haut',...recetteMachoire({bas:-7,angle:1.5})},
 {id:'machoire-basse',name:'Angle bas',...recetteMachoire({bas:7,angle:2})},
 {id:'machoire-nette',name:'Ligne nette',...recetteMachoire({ligne:4.5,angle:2.5})},
 {id:'machoire-effacee',name:'Effacée',...recetteMachoire({ligne:-3.5,angle:-4,bas:-1})},
 {id:'machoire-musclee',name:'Musclée',...recetteMachoire({muscle:6,angle:4.5})},
 {id:'machoire-anguleuse',name:'Anguleuse',...recetteMachoire({angle:9.5,muscle:-5.5,ligne:2,large:-2.5})},
 {id:'machoire-ronde',name:'Ronde',...recetteMachoire({bajoue:4,large:4.5,ligne:-3.5,muscle:2})},
 {id:'machoire-bajoues',name:'Bajoues',...recetteMachoire({bajoue:6.5,large:-1.5})},
 {id:'machoire-avancee',name:'Avancée',...recetteMachoire({avance:4.8})},
 {id:'machoire-reculee',name:'Reculée',...recetteMachoire({avance:-6})},
 {id:'machoire-massive',name:'Massive',...recetteMachoire({large:5,angle:6,muscle:4,bas:4,ligne:1.5})}
];
const recetteCrane=recette([
 ['haut',[[0,0,168],[85,95,34],v=>[0,0,v]]],
 ['pointe',[[0,28,170],[38,42,26],v=>[0,0,v]]],
 ['arriere',[[0,82,100],[85,55,62],v=>[0,-v,0]]],
 ['nuque',[[0,68,45],[55,36,28],v=>[0,-v,0]]],
 ['couronne',[[0,62,150],[55,42,32],v=>[0,-.6*v,.8*v]]],
 ['cotes',[[74,15,122],[26,62,36],v=>[v,0,0]]],
 ['coins',[[52,0,160],[24,60,22],v=>[.7*v,0,.7*v]]],              // bord du dessus : crâne carré
 ['tempes',[[66,-40,108],[16,34,18],v=>[v,0,0]]],
 ['front',[[0,-98,138],[52,30,24],v=>[0,v,0]]],
 ['pente',[[0,-78,158],[62,38,24],v=>[0,-v,-.25*v]]],             // positif : le front part vers l'arrière
 ['bosses',[[27,-95,140],[15,20,15],v=>[.2*v,v,.2*v]]],
 ['arcade',[[22,-102,107],[24,17,8],v=>[0,v,0]]]
]);
const FORMES_CRANE=[
 {id:'crane-rond',name:'Rond',...recetteCrane({haut:3,cotes:4,arriere:-5,couronne:3,pente:-1})},
 {id:'crane-long',name:'Allongé',...recetteCrane({arriere:11,cotes:-2.5})},
 {id:'crane-court',name:'Court',...recetteCrane({arriere:-10,nuque:-2,cotes:2})},
 {id:'crane-haut',name:'Haut',...recetteCrane({haut:11})},
 {id:'crane-bas',name:'Bas',...recetteCrane({haut:-9})},
 {id:'crane-plat',name:'Dessus plat',...recetteCrane({haut:-4,pointe:-5,coins:4})},
 {id:'crane-pointu',name:'Pointu',...recetteCrane({pointe:11,coins:-2.5})},
 {id:'crane-large',name:'Large',...recetteCrane({cotes:8,tempes:2.5})},
 {id:'crane-etroit',name:'Étroit',...recetteCrane({cotes:-6.5,tempes:-2.5})},
 {id:'crane-carre',name:'Carré',...recetteCrane({coins:8,cotes:3})},
 {id:'crane-oeuf',name:'En œuf',...recetteCrane({couronne:10,arriere:3,haut:2})},
 {id:'crane-nuque',name:'Nuque ronde',...recetteCrane({nuque:9,arriere:3})},
 {id:'crane-front',name:'Front bombé',...recetteCrane({front:8,pente:-3})},
 {id:'crane-fuyant',name:'Front fuyant',...recetteCrane({pente:11,front:-3.5})},
 {id:'crane-droit',name:'Front droit',...recetteCrane({pente:-8,coins:1.5})},
 {id:'crane-bosses',name:'Bosses du front',...recetteCrane({bosses:5.5})},
 {id:'crane-arcades',name:'Arcades fortes',...recetteCrane({arcade:7,front:-2.5,pente:3})},
 {id:'crane-tempes',name:'Tempes creuses',...recetteCrane({tempes:-7,arcade:2,cotes:1.5})}
];
const FORMES_TYPEES={nez:FORMES_NEZ,yeux:FORMES_YEUX,bouche:FORMES_BOUCHE,menton:FORMES_MENTON,contour:FORMES_CONTOUR,oreilles:FORMES_OREILLES,machoire:FORMES_MACHOIRE,crane:FORMES_CRANE};
const formeTypee=id=>Object.values(FORMES_TYPEES).flat().find(q=>q.id===id);
// Déplacement d'une forme typée. moyen : visage moyen. champ(id) : déplacement d'un curseur poussé à fond.
// interieur(i), pour les formes qui s'ajoutent : l'intérieur de la bouche recule, pour ne pas traverser une joue amincie.
function champForme(f,moyen,champ,repos,globe,interieur){
 const e=Float32Array.from(moyen);
 for(const [k,v] of Object.entries(f.traits)){const d=champ(k);for(let j=0;j<e.length;j++)e[j]+=v*d[j]}
 if(f.zones.length){const d=champFin(f,repos,globe,.001);for(let j=0;j<e.length;j++)e[j]+=d[j]}
 if(interieur)for(let i=0;i<repos.length/3;i++){const x=repos[3*i],w=.0015*interieur(i)*Math.max(0,Math.min(1,(Math.abs(x)-.012)/.008));if(w){e[3*i]-=Math.sign(x)*w;e[3*i+1]+=w}}
 return e;
}
