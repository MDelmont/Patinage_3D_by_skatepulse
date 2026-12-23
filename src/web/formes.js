// Nez et yeux typés. Une ligne par forme : la recette part du visage moyen, puis se pose comme un morceau d'un autre visage.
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
const FORMES_TYPEES={nez:FORMES_NEZ,yeux:FORMES_YEUX};
const formeTypee=id=>FORMES_NEZ.find(q=>q.id===id)||FORMES_YEUX.find(q=>q.id===id);
// Déplacement d'une forme typée. moyen : visage moyen. champ(id) : déplacement d'un curseur poussé à fond.
function champForme(f,moyen,champ,repos,globe){
 const e=Float32Array.from(moyen);
 for(const [k,v] of Object.entries(f.traits)){const d=champ(k);for(let j=0;j<e.length;j++)e[j]+=v*d[j]}
 if(f.zones.length){const d=champFin(f,repos,globe,.001);for(let j=0;j<e.length;j++)e[j]+=d[j]}
 return e;
}
