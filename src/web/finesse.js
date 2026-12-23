// Réglages fins, asymétrie et choix par morceaux.
// Repère : tête de départ en millimètres, visage vers -Y, Z vers le haut.
// Un réglage est une liste de zones : c = centre (écart au milieu, y, z), r = rayons, d = déplacement à fond (dehors, avant, haut).
// echelle : agrandit autour du centre. plat : effet uniforme au milieu de la zone. oeil : emmène aussi le globe.
// r[3], facultatif : étendue vers le bas quand elle diffère de celle vers le haut. galerie : curseur montré sous les vignettes de ce morceau.
// sens : 'tors' monte un côté et baisse l'autre, 'cote' pousse tout du même côté.
const OEIL=[29.8,-88,86];
const FINESSE=[
 {groupe:'Yeux · détails',reglages:[
  {id:'oeil_taille',nom:'Taille des yeux',galerie:'yeux',zones:[{c:OEIL,r:[21,24,17],echelle:.13,plat:1,oeil:1}]},
  {id:'coin_interne',nom:'Coin intérieur',zones:[{c:[15,-93,84],r:[5,9,5],d:[0,0,2]}]},
  {id:'coin_externe',nom:'Coin extérieur',zones:[{c:[46,-85,84],r:[7,10,6],d:[0,0,2.6]}]},
  {id:'paupiere_lourde',nom:'Paupière tombante',zones:[{c:[38,-91,92],r:[11,10,4.2],d:[0,1.3,-2.2]}]},
  {id:'paupiere_pli',nom:'Pli de la paupière',zones:[{c:[30,-93,94.5],r:[13,9,3.4],d:[0,-2,0]}]},
  {id:'poches',nom:'Dessous des yeux',zones:[{c:[31,-92,71],r:[12,9,5],d:[0,2,0]}]}]},
 {groupe:'Sourcils',reglages:[
  {id:'sourcil_hauteur',nom:'Hauteur',zones:[{c:[28,-97,104],r:[25,15,9],d:[0,0,4]}]},
  {id:'sourcil_arc',nom:'Courbe',zones:[{c:[37,-93,104],r:[10,12,8],d:[0,0,3]},{c:[14,-99,103],r:[8,10,7],d:[0,0,-1]}]},
  {id:'sourcil_pente',nom:'Pente',zones:[{c:[47,-87,102],r:[10,12,8],d:[0,0,3]},{c:[12,-99,103],r:[8,10,7],d:[0,0,-2]}]},
  {id:'sourcil_ecart',nom:'Écartement',zones:[{c:[13,-99,103],r:[10,10,8],d:[2.5,0,0]}]}]},
 {groupe:'Nez · détails',reglages:[
  {id:'nez_taille',nom:'Taille du nez',galerie:'nez',zones:[{c:[0,-100,41],r:[21,32,40,10],echelle:.20,plat:1}]},
  {id:'nez_epaisseur',nom:'Épaisseur du nez',galerie:'nez',zones:[{c:[8,-117,47],r:[8,12,11],d:[1.9,.7,0]},{c:[8,-109,66],r:[8,13,15],d:[1.5,.2,0]},{c:[15,-107,41],r:[7,11,9],d:[1.5,0,0]}]},
  {id:'bout_largeur',nom:'Largeur du bout',zones:[{c:[6,-120,43],r:[8,10,8],d:[2.4,0,0]}]},
  {id:'bout_releve',nom:'Bout relevé',zones:[{c:[0,-124,43],r:[12,13,10],d:[0,0,3.6]}]},
  {id:'bout_pointu',nom:'Bout pointu',zones:[{c:[0,-125,45],r:[7,9,7],d:[0,3,0]}]},
  {id:'narines_hauteur',nom:'Hauteur des narines',zones:[{c:[14,-107,38],r:[7,9,6],d:[0,0,2.3]}]},
  {id:'narines_ouverture',nom:'Ouverture des narines',zones:[{c:[9,-111,35],r:[6,8,4],d:[1.3,0,.5]}]},
  {id:'cloison',nom:'Cloison',zones:[{c:[0,-116,34],r:[5,8,5],d:[0,0,-2.3]}]},
  {id:'arete_haute',nom:'Haut de l’arête',zones:[{c:[0,-114,70],r:[7,10,9],d:[0,2.6,0]}]}]},
 {groupe:'Bouche · détails',reglages:[
  {id:'bouche_taille',nom:'Taille de la bouche',galerie:'bouche',zones:[{c:[0,-106,17],r:[29,24,14],echelle:.20,plat:1}]},
  {id:'levres_epaisseur',nom:'Épaisseur des lèvres',galerie:'bouche',zones:[{c:[0,-112,27],r:[19,9,5],d:[0,1.1,1.5]},{c:[0,-111,7.5],r:[19,9,5.5],d:[0,1.1,-1.8]}]},
  {id:'arc_cupidon',nom:'Arc de Cupidon',zones:[{c:[0,-113,28],r:[2.8,7,4],d:[0,0,-1.5]},{c:[6.5,-112,27.5],r:[3.6,7,4],d:[0,0,1.5]}]},
  {id:'coins_bouche',nom:'Coins relevés',zones:[{c:[23,-101,17],r:[8,10,6],d:[0,0,3]}]},
  {id:'philtrum',nom:'Creux sous le nez',zones:[{c:[0,-112,33],r:[3.4,7,6],d:[0,-1.5,0]}]},
  {id:'levre_pulpe_haute',nom:'Relief du haut',zones:[{c:[0,-112,23],r:[16,8,4.5],d:[0,2.2,0]}]},
  {id:'levre_pulpe_basse',nom:'Relief du bas',zones:[{c:[0,-112,12],r:[15,8,5],d:[0,2.2,0]}]},
  {id:'creux_menton',nom:'Creux sous la lèvre',zones:[{c:[0,-106,1],r:[14,9,5],d:[0,-2.4,0]}]}]},
 {groupe:'Joues et menton · détails',reglages:[
  {id:'visage_longueur',nom:'Longueur du visage',galerie:'contour',zones:[{c:[0,-70,-14],r:[75,75,26],d:[0,0,-5]},{c:[0,-40,150],r:[85,95,34],d:[0,0,5]}]},
  {id:'visage_largeur',nom:'Largeur du visage',galerie:'contour',zones:[{c:[58,-58,58],r:[22,34,24],d:[3,0,0]},{c:[50,-50,12],r:[24,40,26],d:[3.4,0,0]},{c:[58,-50,118],r:[24,42,28],d:[2.4,0,0]}]},
  {id:'menton_taille',nom:'Taille du menton',galerie:'menton',zones:[{c:[0,-90,-4],r:[32,32,9,32],echelle:.17,plat:1}]},
  {id:'menton_epaisseur',nom:'Épaisseur du menton',galerie:'menton',zones:[{c:[0,-106,-14],r:[19,15,11],d:[0,2.4,0]},{c:[17,-99,-15],r:[12,16,12],d:[2,.8,0]}]},
  {id:'pommette_hauteur',nom:'Hauteur des pommettes',zones:[{c:[46,-74,62],r:[16,18,12],d:[0,0,4]}]},
  {id:'machoire_hauteur',nom:'Hauteur de l’angle',galerie:'machoire',zones:[{c:[53,-27,5],r:[17,26,17],d:[0,0,5]}]},
  {id:'machoire_nette',nom:'Ligne nette',galerie:'machoire',zones:[{c:[41,-64,-11],r:[16,27,10],d:[1.8,.8,-.8]},{c:[34,-48,-30],r:[20,28,9],d:[0,0,2.6]}]},
  {id:'joue_creuse',nom:'Joues creusées',zones:[{c:[44,-74,34],r:[14,20,15],d:[-2.6,-3,0]}]},
  {id:'angle_machoire',nom:'Angle de la mâchoire',zones:[{c:[57,-22,6],r:[16,22,16],d:[3.5,0,-3]}]},
  {id:'fossette',nom:'Fossette du menton',zones:[{c:[0,-107,-14],r:[2.8,8,7],d:[0,-2.2,0]}]},
  {id:'double_menton',nom:'Dessous du menton',zones:[{c:[0,-72,-33],r:[22,22,10],d:[0,0,-5]}]}]},
 {groupe:'Oreilles · détails',reglages:[
  {id:'oreille_taille',nom:'Taille des oreilles',galerie:'oreilles',zones:[{c:[70,-3,55],r:[15,22,36],echelle:.20,plat:1}]},
  {id:'oreille_epaisseur',nom:'Épaisseur du bord',galerie:'oreilles',zones:[{c:[83,9,69],r:[6,7,15],d:[2.6,-1.3,0]},{c:[79,11,52],r:[6,7,10],d:[2.1,-1.4,0]}]},
  {id:'oreille_lobe',nom:'Lobe',zones:[{c:[62,-9,31],r:[9,9,8],d:[0,0,-4]}]},
  {id:'oreille_haut',nom:'Haut pointu',zones:[{c:[77,3,77],r:[9,12,9],d:[0,0,4]}]}]},
 {groupe:'Front · détails',reglages:[
  {id:'crane_taille',nom:'Volume du crâne',galerie:'crane',zones:[{c:[0,5,115],r:[95,110,62],echelle:.10,plat:1}]},
  {id:'front_pente',nom:'Front bombé',galerie:'crane',zones:[{c:[0,-88,142],r:[52,34,24],d:[0,4.5,0]}]}]},
 {groupe:'Asymétrie',reglages:[
  {id:'a_yeux',nom:'Un œil plus haut',sens:'tors',zones:[{c:OEIL,r:[21,24,16],d:[0,0,2],plat:1,oeil:1}]},
  {id:'a_paupieres',nom:'Une paupière plus basse',sens:'tors',zones:[{c:[30,-93,91],r:[13,8,3.6],d:[0,0,-1.5]}]},
  {id:'a_sourcils',nom:'Un sourcil plus haut',sens:'tors',zones:[{c:[28,-97,104],r:[25,15,9],d:[0,0,3]}]},
  {id:'a_nez',nom:'Nez dévié',sens:'cote',zones:[{c:[0,-116,46],r:[17,22,17],d:[4,0,0]}]},
  {id:'a_arete',nom:'Arête déviée',sens:'cote',zones:[{c:[0,-113,65],r:[10,13,10],d:[3,0,0]}]},
  {id:'a_bouche',nom:'Bouche décalée',sens:'cote',zones:[{c:[0,-108,17],r:[30,20,13],d:[3.5,0,0]}]},
  {id:'a_sourire',nom:'Sourire en coin',sens:'tors',zones:[{c:[23,-101,17],r:[11,13,9],d:[0,0,2.6]}]},
  {id:'a_machoire',nom:'Mâchoire décalée',sens:'cote',zones:[{c:[0,-80,-14],r:[48,48,22],d:[5,0,0]}]},
  {id:'a_oreilles',nom:'Une oreille plus haute',sens:'tors',zones:[{c:[71,-2,55],r:[14,22,36],d:[0,0,4]}]}]}
];
const REGLAGES_FINS=FINESSE.flatMap(g=>g.reglages);
// Déplacement (en mètres) d'un réglage fin poussé à fond. repos : positions, globe(i) : vrai pour un point du globe de l'œil.
function champFin(r,repos,globe,pas=.0015){
 const n=repos.length/3,e=new Float32Array(3*n);
 for(let i=0;i<n;i++){
  const x=1000*repos[3*i],y=1000*repos[3*i+1],z=1000*repos[3*i+2],a=Math.abs(x),s=x<0?-1:1,g=globe(i);
  for(const q of r.zones){
   if(g&&!q.oeil)continue;
   let d2=((a-q.c[0])/q.r[0])**2+((y-q.c[1])/q.r[1])**2+((z-q.c[2])/(z<q.c[2]&&q.r[3]||q.r[2]))**2;if(d2>9&&!g)continue;
   const w=g?1:Math.exp(q.plat?-d2*d2:-d2),d=q.echelle?[(a-q.c[0])*q.echelle,-(y-q.c[1])*q.echelle,(z-q.c[2])*q.echelle]:q.d,sens=r.sens==='tors'?s:1;
   // Un élargissement s'annule au milieu du visage, sinon la ligne centrale partirait d'un côté.
   e[3*i]+=pas*w*d[0]*(r.sens?r.sens==='cote'?1:s*sens:g?s:s*Math.min(1,a/3));e[3*i+1]-=pas*w*d[1]*sens;e[3*i+2]+=pas*w*d[2]*sens;
  }
 }
 return e;
}
// Morceaux : une partie du visage prise à un autre visage de départ.
const MORCEAUX=[
 // Le contour n'existe qu'en formes typées : sansDepart le retire des douze visages de départ.
 {id:'contour',nom:'Forme du visage',c:[0,-60,50],ajoute:1,bas:1,sansDepart:1,vue:{cible:[0,-.03,.625],de:[.10,-.86,.0],recul:.80}},
 {id:'yeux',nom:'Yeux',c:[29,-90,92],r:[27,34,22],cote:1,vue:{cible:[.029,-.095,.650],de:[.16,-.86,.02],recul:.17}},
 {id:'nez',nom:'Nez',c:[0,-112,54],r:[19,30,29],vue:{cible:[.004,-.105,.607],de:[.60,-.66,.0],recul:.29}},
 {id:'bouche',nom:'Bouche',c:[0,-104,17],r:[33,26,14],vue:{cible:[0,-.09,.576],de:[.38,-.79,.02],recul:.235}},
 {id:'machoire',nom:'Mâchoire',c:[0,-45,5],pente:[46,-10],sauf:'bouche',ajoute:1,bas:1,vue:{cible:[0,-.04,.585],de:[.24,-.84,.0],recul:.58}},
 // Après la mâchoire : le menton choisi se pose par-dessus. bas : touche au bas du visage, donc à la bouche. ajoute : une forme typée modifie le menton du visage, sans le remplacer.
 {id:'menton',nom:'Menton',c:[0,-98,-15],r:[30,38,19],sauf:'bouche',ajoute:1,bas:1,vue:{cible:[.004,-.09,.556],de:[.56,-.68,-.03],recul:.33}},
 {id:'oreilles',nom:'Oreilles',c:[71,-3,54],r:[17,24,36],cote:1,ajoute:1,vue:{cible:[.05,-.01,.615],de:[.74,-.44,.02],recul:.48}},
 {id:'crane',nom:'Crâne et front',c:[0,0,130],pente:[88,142],ajoute:1,vue:{cible:[0,.015,.652],de:[.80,-.34,.05],recul:.84}}
];
const poidsMorceau=(m,x,y,z)=>{
 let w;
 // Mâchoire et crâne : passage progressif en hauteur. Les autres : une zone ronde aux bords doux.
 if(m.pente){const f=Math.max(0,Math.min(1,(z-m.pente[0])/(m.pente[1]-m.pente[0])));w=f*f*(3-2*f)}
 else{const d=((Math.abs(x)-m.c[0])/m.r[0])**2+((y-m.c[1])/m.r[1])**2+((z-m.c[2])/m.r[2])**2;w=Math.exp(-d*d)}
 return m.sauf?w*(1-poidsMorceau(MORCEAUX.find(q=>q.id===m.sauf),x,y,z)):w;
};
// Remplace dans e la partie m par celle de autre, posée là où le visage en cours l'attend.
function poserMorceau(m,e,autre,repos,globe,typee){
 if(m.ajoute&&typee){for(let j=0;j<e.length;j++)e[j]+=autre[j];return}
 const n=repos.length/3,w=new Float32Array(n),moy=[0,0,0];let t=0;
 for(let i=0;i<n;i++){
  const x=repos[3*i];w[i]=globe(i)?m.id==='yeux'?1:0:poidsMorceau(m,1000*x,1000*repos[3*i+1],1000*repos[3*i+2]);
  const b=globe(i)?0:w[i]*(1-w[i]);if(b<.02)continue;t+=b;const s=m.cote?Math.sign(x):0;moy[0]+=b*s*(e[3*i]-autre[3*i]);for(const k of [1,2])moy[k]+=b*(e[3*i+k]-autre[3*i+k]);
 }
 for(let k=0;k<3;k++)moy[k]/=t||1;
 for(let i=0;i<n;i++)if(w[i]>.001)for(let k=0;k<3;k++)e[3*i+k]+=w[i]*(autre[3*i+k]+moy[k]*(k?1:Math.sign(repos[3*i]))-e[3*i+k]);
}
// Enfance : proportions à 10 ans, qui s'effacent jusqu'à 18 ans.
const JEUNE_TRAITS={joues:.30,machoire:-.40,menton_hauteur:-.50,menton_avance:-.25,nez_avance:-.50,nez_longueur:-.40,nez_racine:-.45,nez_ailes:-.20,arcades:-.60,front_relief:.40,cou:-.45,pommettes:-.20,oeil_taille:.55,bout_releve:.30,oreille_taille:.12};
