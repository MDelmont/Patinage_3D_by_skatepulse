// Mode aléatoire : invente un visage, des couleurs, des poils, ou tout à la fois.
// Chaque tirage est indépendant des autres : une forme de visage n'impose ni barbe, ni coiffure, ni couleur.
const auHasard=(()=>{
 const pris=l=>l[Math.floor(Math.random()*l.length)],entre=(a,b)=>Math.round(100*(a+(b-a)*Math.random()))/100;
 // Loi normale bornée : la plupart des traits restent courants, certains sont très marqués.
 const normale=()=>{let v;do v=Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(2*Math.PI*Math.random());while(Math.abs(v)>2.2);return Math.round(120*v)};
 const melange=(a,b)=>{const t=Math.random(),c=k=>[1,3,5].map(i=>parseInt(k.slice(i,i+2),16));const x=c(a),y=c(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
 // Du noir au blond dans les deux tiers des tirages, gris et blancs plus rares.
 const frequents=TEINTES.cheveux.flatMap((c,i)=>Array([4,3,5,4,3,3,2,2,1,1][i]||1).fill(c));
 function visage(p){
  if(!estReel(p)){for(const k of REGLAGES.keys()){const v=Math.round(75*(Math.random()+Math.random()-1))/100;if(v)p.forme[k]=v;else delete p.forme[k]}return}
  delete p.base;delete p.morceaux;p.traits={};
  // Un peu de détail et d'asymétrie : aucun visage n'est parfaitement symétrique.
  for(const r of REGLAGES_FINS)if(Math.random()<.5){const v=Math.round((r.sens?16:26)*normale()/120)/100;if(v)p.traits[r.id]=v}
  // Une fois sur trois, une partie bien typée.
  for(const k in FORMES_TYPEES)if(Math.random()<.33)p.morceaux={...p.morceaux,[k]:pris(FORMES_TYPEES[k]).id};
 p.melange=Array.from({length:identites.k-1},normale);
 }
 function couleurs(p){
  const i=Math.floor(Math.random()*(TEINTES.peau.length-1)),c={...p.couleurs};
  c.peau=melange(TEINTES.peau[i],TEINTES.peau[i+1]);c.iris=pris(TEINTES.iris);c.cheveux=pris(frequents);
  for(const k of ['sourcils','barbe','levres'])delete c[k];
  p.couleurs=c;
  // Iris : uni une fois sur deux, sinon un motif ou un mélange. Deux yeux différents restent rares.
  const iris=()=>Math.random()<.5?{}:Math.random()<.5?{...pris(MELANGES_IRIS)}:{motif:pris(MOTIFS_IRIS.slice(1)).id,etendue:entre(.25,.7)};
  delete p.irisDroit;p.iris=iris();if(p.iris.couleur)c.iris=p.iris.couleur;if(Math.random()<.04)p.irisDroit={couleur:pris(TEINTES.iris),...iris()};
  if(estReel(p))p.peau={...p.peau,maquillage:Math.random()<.3?entre(.2,.7):.1};
 }
 function poils(p){
  if(!estReel(p)){for(const kind of ['coiffure','barbe'])p[kind]=pris([kind==='coiffure'?'modele':'',...piecesTete.filter(q=>q.kind===kind).map(q=>q.id)]);return}
  p.meches={};for(const kind in POILS)p.meches[kind]=pris(PIECES.filter(q=>q.kind===kind)).id;
  const choix=(cle,liste,chance)=>{if(Math.random()<chance)p[cle]=pris(liste.slice(1)).id;else delete p[cle]};delete p.barbeZones;
  choix('implantation',IMPLANTATIONS,.55);choix('moustache',MOUSTACHES,.35);choix('barbeForme',BARBES,.42);choix('cilsForme',FORMES_CILS,.5);
  p.peau={...p.peau,cils:entre(.05,.8),sourcilEpaisseur:entre(.25,.9),sourcilDensite:entre(.5,1),barbeLongueur:entre(0,.8),moustacheLongueur:entre(.1,.6),barbeRemplissage:entre(.35,1),barbeJoue:entre(.35,.9),barbeContour:entre(0,1),frontHauteur:entre(.1,.6),cheveuxDensite:entre(.6,1)};
 }
 function age(p){
  if(!estReel(p))return;
  p.peau={...p.peau,ans:entre(0,1),rides:entre(.25,.75),gris:entre(.2,.8),relachement:entre(.25,.75),perte:entre(.1,.7),rousseur:Math.random()<.3?entre(.2,.9):0,grains:Math.random()<.5?entre(.1,.7):0,grainsPlace:entre(0,1)};
  if(Math.random()<.15)p.cicatrice=pris(CICATRICES.slice(1)).id;else delete p.cicatrice;
 }
 const tenue=p=>{p.tenue={pieces:genererTenue({eclat:pris(['aucun','peu','peu','beaucoup'])}).pieces}};
 const actions={tenue,tout:p=>{visage(p);couleurs(p);poils(p);age(p);tenue(p);if(p.peau?.ans<.18){delete p.moustache;delete p.barbeForme}},visage,couleurs,poils,age};
 return (quoi,p)=>{const q=JSON.parse(JSON.stringify(p));actions[quoi](q);return lirePersonnage(q,piecesTete)};
})();
// Les derniers tirages restent accessibles : « Précédent » revient au personnage d'avant.
const avantHasard=[];
document.querySelectorAll('[data-hasard]').forEach(b=>b.onclick=()=>{
 avantHasard.push(JSON.stringify(perso));if(avantHasard.length>50)avantHasard.shift();
 adopter(auHasard(b.dataset.hasard,perso));$('tetePrecedent').disabled=false;
 // Couleurs et poils ne se voient pas en forme seule.
 if(b.dataset.hasard!=='visage')montrerForme(false);
});
$('tetePrecedent').onclick=()=>{
 const p=avantHasard.pop();$('tetePrecedent').disabled=!avantHasard.length;if(p)adopter(lirePersonnage(JSON.parse(p),piecesTete));
};
